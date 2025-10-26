package com.codetest.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.when;

import com.codetest.entity.ContestParticipant;
import com.codetest.entity.Problem;
import com.codetest.entity.Submission;
import com.codetest.entity.TestCase;
import com.codetest.entity.User;
import com.codetest.repository.ContestParticipantRepository;
import com.codetest.repository.ProblemRepository;
import com.codetest.repository.SubmissionRepository;
import com.codetest.repository.UserRepository;
import com.codetest.service.RemoteJudgeService.CaseResult;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest(properties = "docker.execution.enabled=false")
class ContestScoringTests {
    @Autowired private CodeExecutorService executor;
    @Autowired private UserRepository users;
    @Autowired private ProblemRepository problems;
    @Autowired private ContestParticipantRepository participants;
    @Autowired private SubmissionRepository submissions;
    @MockitoBean private RemoteJudgeService remoteJudge;

    @Test
    void aSampleRunDoesNotEraseAnAcceptedSubmissionFromTheLeaderboard() throws Exception {
        when(remoteJudge.isConfigured()).thenReturn(true);
        when(remoteJudge.evaluate(any(), anyList())).thenAnswer(call -> {
            List<TestCase> tests = call.getArgument(1);
            return tests.stream()
                    .map(test -> new CaseResult(CaseResult.Status.OK, test.getExpectedOutput(), "", 1))
                    .toList();
        });

        Problem problem = problems.findAll().stream()
                .filter(candidate -> candidate.getTitle().equals("Reverse Phrase"))
                .findFirst().orElseThrow();
        User user = new User();
        user.setUsername("scoring-test");
        user = users.save(user);
        ContestParticipant participant = new ContestParticipant();
        participant.setUser(user);
        participant.setContest(problem.getContest());
        participants.save(participant);

        runSubmission(user, problem, false);
        runSubmission(user, problem, true);

        assertThat(participants.findByUserIdAndContestId(user.getId(), problem.getContest().getId()))
                .get().extracting(ContestParticipant::getScore).isEqualTo(problem.getPoints());
        assertThat(users.findById(user.getId())).get().extracting(User::getScore).isEqualTo(problem.getPoints());
    }

    private void runSubmission(User user, Problem problem, boolean sample) {
        Submission submission = new Submission();
        submission.setUser(user);
        submission.setProblem(problem);
        submission.setCode("test fixture");
        submission.setIsTestRun(sample);
        String id = submissions.save(submission).getId();
        executor.executeCode(submissions.findById(id).orElseThrow());
    }
}
