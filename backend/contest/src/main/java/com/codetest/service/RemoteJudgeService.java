package com.codetest.service;

import com.codetest.entity.ProgrammingLanguage;
import com.codetest.entity.Submission;
import com.codetest.entity.TestCase;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class RemoteJudgeService {
    private final ObjectMapper mapper;
    private final URI endpoint;
    private final String secret;
    private final HttpClient client = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    public RemoteJudgeService(
            ObjectMapper mapper,
            @Value("${codetest.judge.url:}") String endpoint,
            @Value("${codetest.judge.secret:}") String secret) {
        this.mapper = mapper;
        this.endpoint = endpoint.isBlank() ? null : URI.create(endpoint);
        this.secret = secret;
        if (this.endpoint != null && (!"https".equals(this.endpoint.getScheme()) || secret.isBlank())) {
            throw new IllegalArgumentException("The remote judge requires an HTTPS URL and a shared secret");
        }
    }

    public boolean isConfigured() {
        return endpoint != null;
    }

    public List<CaseResult> evaluate(Submission submission, List<TestCase> tests)
            throws IOException, InterruptedException {
        List<TestInput> inputs = tests.stream()
                .map(test -> new TestInput(test.getInput(), test.getTimeLimit()))
                .toList();
        JudgeJob job = new JudgeJob(submission.getLanguage(), submission.getCode(), inputs);
        HttpRequest request = HttpRequest.newBuilder(endpoint)
                .timeout(Duration.ofSeconds(125))
                .header("Authorization", "Bearer " + secret)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(job)))
                .build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            throw new IOException("The remote judge returned HTTP " + response.statusCode());
        }
        JudgeResponse results = mapper.readValue(response.body(), JudgeResponse.class);
        if (results.cases() == null || results.cases().size() != tests.size()) {
            throw new IOException("The remote judge returned an incorrect number of results");
        }
        return results.cases();
    }

    record TestInput(String input, int timeLimitMs) {}
    record JudgeJob(ProgrammingLanguage language, String code, List<TestInput> tests) {}
    record JudgeResponse(List<CaseResult> cases) {}

    public record CaseResult(Status status, String stdout, String stderr, long elapsedMs) {
        public enum Status { OK, TIMEOUT, RUNTIME_ERROR, COMPILATION_ERROR }
    }
}
