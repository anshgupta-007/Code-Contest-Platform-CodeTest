package com.codetest.service;

import com.codetest.constants.ApplicationConstants;
import com.codetest.entity.*;
import com.codetest.repository.SubmissionRepository;
import com.codetest.repository.ProblemRepository;
import com.codetest.repository.ContestParticipantRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.beans.factory.annotation.Value;
import jakarta.annotation.PostConstruct;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.concurrent.TimeUnit;
import java.util.UUID;
import java.util.List;
import java.util.ArrayList;
import java.util.Map;
import java.util.HashMap;
import java.util.Set;
import java.util.HashSet;
import java.util.Comparator;
import com.codetest.service.RemoteJudgeService.CaseResult;

@Service
@Slf4j
@RequiredArgsConstructor
public class CodeExecutorService {

    private final SubmissionRepository submissionRepository;
    private final RemoteJudgeService remoteJudge;
    private final ProblemRepository problemRepository;
    private final ContestParticipantRepository contestParticipantRepository;
    private final TransactionTemplate transactions;

    @Value("${docker.execution.enabled:false}")
    private boolean dockerEnabled;

    @Value("${docker.image.name:" + ApplicationConstants.DEFAULT_DOCKER_IMAGE + "}")
    private String dockerImageName = ApplicationConstants.DEFAULT_DOCKER_IMAGE;

    @Value("${execution.temp.dir:}")
    private String tempDir;

    @Value("${docker.debug.mode:false}")
    private boolean dockerDebugMode;

    @PostConstruct
    public void init() {
        // Use system temp directory if not configured
        if (tempDir == null || tempDir.isEmpty()) {
            tempDir = Path.of(System.getProperty("java.io.tmpdir"), "codetest").toString();
        }

        // Ensure directory exists
        try {
            Files.createDirectories(Paths.get(tempDir));
        } catch (IOException e) {
            log.error("Failed to create temp directory: {}", e.getMessage());
        }

        log.info("=================================================");
        log.info("CodeExecutorService initialization:");
        log.info("Docker execution enabled: {}", dockerEnabled);
        log.info("Docker image name: {}", dockerImageName);
        log.info("Temp directory: {}", tempDir);
        log.info("Docker debug mode: {}", dockerDebugMode);

        if (dockerEnabled) {
            checkDockerAvailability();
        } else {
            log.info("Docker execution is disabled. Remote execution configured: {}", remoteJudge.isConfigured());
        }
        log.info("=================================================");
    }

    private void checkDockerAvailability() {
        try {
            // Check if Docker is running
            ProcessBuilder dockerCheckBuilder = new ProcessBuilder("docker", "version");
            // Redirect error stream to output stream to capture all output
            dockerCheckBuilder.redirectErrorStream(true);
            Process dockerCheck = dockerCheckBuilder.start();
            boolean dockerRunning = dockerCheck.waitFor(5, TimeUnit.SECONDS);

            if (dockerRunning && dockerCheck.exitValue() == 0) {
                log.info("✓ Docker is available and running");

                // Check if the required image exists
                ProcessBuilder imageCheckBuilder = new ProcessBuilder("docker", "images", "-q", dockerImageName);
                imageCheckBuilder.redirectErrorStream(true);
                Process imageCheck = imageCheckBuilder.start();
                imageCheck.waitFor(5, TimeUnit.SECONDS);

                String imageId = new String(imageCheck.getInputStream().readNBytes(64), StandardCharsets.UTF_8).trim();

                if (imageId != null && !imageId.trim().isEmpty()) {
                    log.info("✓ Docker executor image '{}' found (ID: {})", dockerImageName, imageId.substring(0, Math.min(12, imageId.length())));
                } else {
                    log.error("✗ Docker executor image '{}' NOT FOUND! Please build it using:", dockerImageName);
                    log.error("  cd backend/docker/executor && docker build -t {} .", dockerImageName);
                    dockerEnabled = false;
                }
            } else {
                log.error("✗ Docker is NOT running or not installed!");
                dockerEnabled = false;
            }
        } catch (Exception e) {
            log.error("✗ Failed to check Docker availability: {}", e.getMessage());
            dockerEnabled = false;
        }
    }

    public boolean isAvailable() {
        return dockerEnabled || remoteJudge.isConfigured();
    }

    public void executeCode(Submission submission) {
        try {
            List<TestCase> tests = submission.getProblem().getTestCases().stream()
                    .filter(test -> !submission.getIsTestRun() || !test.getIsHidden())
                    .sorted(Comparator.comparing(TestCase::getIsHidden))
                    .toList();
            submission.setTotalTestCases(tests.size());
            if (tests.isEmpty()) {
                throw new IllegalStateException("No test cases are available");
            }

            List<CaseResult> results = remoteJudge.isConfigured()
                    ? remoteJudge.evaluate(submission, tests)
                    : runLocally(submission, tests);
            score(submission, tests, results);
            transactions.executeWithoutResult(transaction -> {
                Submission managed = submissionRepository.save(submission);
                if (!managed.getIsTestRun()) {
                    updateContestParticipantScore(managed);
                }
            });
        } catch (Exception error) {
            if (error instanceof InterruptedException) Thread.currentThread().interrupt();
            log.warn("Evaluation failed for submission {}", submission.getId(), error);
            submission.setStatus(SubmissionStatus.RUNTIME_ERROR);
            submission.setErrorMessage("The judge could not run this submission. Please try again.");
            submissionRepository.save(submission);
        }
    }

    private void score(Submission submission, List<TestCase> tests, List<CaseResult> results) {
        int passed = 0;
        boolean timedOut = false;
        boolean runtimeError = false;
        long totalElapsed = 0;
        StringBuilder feedback = new StringBuilder();

        for (int i = 0; i < tests.size(); i++) {
            TestCase test = tests.get(i);
            CaseResult result = results.get(i);
            totalElapsed += result.elapsedMs();
            if (result.status() == CaseResult.Status.COMPILATION_ERROR) {
                submission.setStatus(SubmissionStatus.COMPILATION_ERROR);
                submission.setErrorMessage(result.stderr().isBlank() ? "Compilation failed." : result.stderr());
                return;
            }
            feedback.append(test.getIsHidden() ? "Hidden test " : "Sample test ").append(i + 1).append(": ");
            switch (result.status()) {
                case TIMEOUT -> {
                    timedOut = true;
                    feedback.append("Time limit exceeded");
                }
                case RUNTIME_ERROR -> {
                    runtimeError = true;
                    feedback.append("Runtime error");
                    if (!test.getIsHidden() && !result.stderr().isBlank()) {
                        feedback.append(" — ").append(result.stderr().strip());
                    }
                }
                case OK -> {
                    if (test.getExpectedOutput().strip().equals(result.stdout().strip())) {
                        passed++;
                        feedback.append("Passed");
                    } else {
                        feedback.append("Wrong answer");
                        if (!test.getIsHidden()) {
                            feedback.append("\n  Expected: ").append(test.getExpectedOutput().strip())
                                    .append("\n  Got: ").append(result.stdout().strip());
                        }
                    }
                }
                default -> throw new IllegalStateException("Unexpected judge result");
            }
            feedback.append('\n');
        }

        SubmissionStatus status;
        if (passed == tests.size()) status = SubmissionStatus.ACCEPTED;
        else if (passed > 0) status = SubmissionStatus.PARTIALLY_ACCEPTED;
        else if (timedOut) status = SubmissionStatus.TIME_LIMIT_EXCEEDED;
        else if (runtimeError) status = SubmissionStatus.RUNTIME_ERROR;
        else status = SubmissionStatus.WRONG_ANSWER;

        feedback.append("Tests passed: ").append(passed).append('/').append(tests.size());
        submission.setStatus(status);
        submission.setOutput(feedback.substring(0, Math.min(feedback.length(), 4900)));
        submission.setScore(submission.getIsTestRun() ? 0 : submission.getProblem().getPoints() * passed / tests.size());
        submission.setTestCasesPassed(passed);
        submission.setExecutionTime(totalElapsed);
    }

    private List<CaseResult> runLocally(Submission submission, List<TestCase> tests)
            throws IOException, InterruptedException {
        if (!dockerEnabled) throw new IllegalStateException("Docker executor is unavailable");
        Path workDir = Files.createTempDirectory(Path.of(tempDir), "submission-");
        try {
            String fileName = getFileName(submission.getLanguage());
            Path sourceDir = Files.createDirectory(workDir.resolve("code"));
            Files.writeString(sourceDir.resolve(fileName), submission.getCode());
            List<CaseResult> results = new ArrayList<>();
            for (TestCase test : tests) {
                results.add(runDockerTest(submission.getLanguage(), fileName, workDir, test));
            }
            return results;
        } finally {
            cleanupWorkDir(workDir);
        }
    }

    private CaseResult runDockerTest(ProgrammingLanguage language, String fileName, Path workDir, TestCase test)
            throws IOException, InterruptedException {
        String name = "codetest-" + UUID.randomUUID();
        String memory = test.getMemoryLimit() + "m";
        List<String> command = new ArrayList<>(List.of("docker", "run", "-i", "--name", name,
                "--cpus=1", "--memory=" + memory, "--memory-swap=" + memory,
                "--network=none", "--cap-drop=ALL", "--security-opt=no-new-privileges",
                "--pids-limit=128", "-v", workDir.resolve("code") + ":/code", "-w", "/code"));
        if (Files.getFileStore(workDir).supportsFileAttributeView("posix")) {
            Object uid = Files.getAttribute(workDir, "unix:uid");
            Object gid = Files.getAttribute(workDir, "unix:gid");
            command.addAll(List.of("--user", uid + ":" + gid));
        }
        if (!dockerDebugMode) command.add("--rm");
        command.addAll(List.of(dockerImageName, "/bin/bash", "-c",
                "ulimit -f 8192; timeout -k 1s " + test.getTimeLimit() / 1000.0 + "s " + getRunCommand(language, fileName)));

        Path input = workDir.resolve("stdin.txt");
        Path output = workDir.resolve("stdout.txt");
        Path error = workDir.resolve("stderr.txt");
        Files.writeString(input, test.getInput());
        long start = System.nanoTime();
        Process process = new ProcessBuilder(command).redirectInput(input.toFile())
                .redirectOutput(output.toFile()).redirectError(error.toFile()).start();
        boolean finished;
        try {
            finished = process.waitFor(test.getTimeLimit() + 4000L, TimeUnit.MILLISECONDS);
        } finally {
            if (process.isAlive()) {
                process.destroyForcibly();
                new ProcessBuilder("docker", "kill", name).start().waitFor(2, TimeUnit.SECONDS);
            }
        }
        long elapsed = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start);
        int exit = finished ? process.exitValue() : 124;
        CaseResult.Status status = switch (exit) {
            case 0 -> CaseResult.Status.OK;
            case 100 -> CaseResult.Status.COMPILATION_ERROR;
            case 124, 137 -> CaseResult.Status.TIMEOUT;
            default -> CaseResult.Status.RUNTIME_ERROR;
        };
        return new CaseResult(status, readLimited(output, 1800), readLimited(error, 200), elapsed);
    }

    private String readLimited(Path file, int limit) throws IOException {
        try (var input = Files.newInputStream(file)) {
            return new String(input.readNBytes(limit), StandardCharsets.UTF_8);
        }
    }

    private void updateUserGlobalScore(User user) {
        List<ContestParticipant> participations = contestParticipantRepository.findByUserId(user.getId());
        int totalScore = 0;
        Set<Long> solvedProblems = new HashSet<>();

        for (ContestParticipant participation : participations) {
            totalScore += participation.getScore() == null ? 0 : participation.getScore();
            submissionRepository.findByUserIdAndContestId(user.getId(), participation.getContest().getId())
                    .stream()
                    .filter(this::isScoredSubmission)
                    .map(submission -> submission.getProblem().getId())
                    .forEach(solvedProblems::add);
        }

        user.setScore(totalScore);
        user.setProblemsSolved(solvedProblems.size());
    }

    private boolean isScoredSubmission(Submission submission) {
        return !submission.getIsTestRun() && submission.getScore() != null && submission.getScore() > 0
                && (submission.getStatus() == SubmissionStatus.ACCEPTED
                    || submission.getStatus() == SubmissionStatus.PARTIALLY_ACCEPTED);
    }

    private void updateContestParticipantScore(Submission submission) {
        if (!isScoredSubmission(submission) || submission.getProblem().getContest() == null) {
            return;
        }

        User user = submission.getUser();
        Long contestId = submission.getProblem().getContest().getId();
        contestParticipantRepository.findByUserIdAndContestId(user.getId(), contestId).ifPresent(participant -> {
            Map<Long, Integer> bestScores = new HashMap<>();
            submissionRepository.findByUserIdAndContestId(user.getId(), contestId)
                    .stream()
                    .filter(this::isScoredSubmission)
                    .forEach(candidate -> bestScores.merge(candidate.getProblem().getId(), candidate.getScore(), Math::max));

            participant.setScore(bestScores.values().stream().mapToInt(Integer::intValue).sum());
            participant.setProblemsSolved(bestScores.size());
            updateUserGlobalScore(participant.getUser());
        });
    }

    private String getFileName(ProgrammingLanguage language) {
        switch (language) {
            case JAVA: return "Solution.java";
            case PYTHON3: return "solution.py";
            case CPP: return "solution.cpp";
            case JAVASCRIPT: return "solution.js";
            default: return "solution.txt";
        }
    }

    private String getRunCommand(ProgrammingLanguage language, String fileName) {
        switch (language) {
            case JAVA:
                return "bash -c 'javac -proc:none " + fileName + " || exit 100; exec java -XX:ActiveProcessorCount=1 Solution'";
            case PYTHON3:
                return "python3 " + fileName;
            case CPP:
                return "sh -c 'g++ -o solution " + fileName + " || exit 100; exec ./solution'";
            case JAVASCRIPT:
                return "node " + fileName;
            default:
                throw new UnsupportedOperationException("Language not supported: " + language);
        }
    }

    private void cleanupWorkDir(Path workDir) {
        try (var files = Files.walk(workDir)) {
            files.sorted(Comparator.reverseOrder())
                .forEach(path -> {
                    try {
                        Files.delete(path);
                    } catch (IOException e) {
                        log.warn("Failed to delete {}: {}", path, e.getMessage());
                    }
                });
        } catch (IOException e) {
            log.error("Failed to cleanup work directory: {}", e.getMessage());
        }
    }
}
