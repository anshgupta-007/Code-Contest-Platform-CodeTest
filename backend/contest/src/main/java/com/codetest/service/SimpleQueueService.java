package com.codetest.service;

import com.codetest.entity.Submission;
import com.codetest.entity.SubmissionStatus;
import com.codetest.repository.SubmissionRepository;
import jakarta.annotation.PreDestroy;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SimpleQueueService {
    private final SubmissionRepository submissions;
    private final CodeExecutorService judge;
    private final int hourlyLimit;
    private final Deque<Instant> recentJobs = new ArrayDeque<>();
    private final ThreadPoolExecutor executor = new ThreadPoolExecutor(
            1, 1, 0, TimeUnit.SECONDS, new ArrayBlockingQueue<>(4));

    public SimpleQueueService(SubmissionRepository submissions, CodeExecutorService judge,
            @Value("${codetest.judge.hourly-limit:0}") int hourlyLimit) {
        this.submissions = submissions;
        this.judge = judge;
        this.hourlyLimit = hourlyLimit;
    }

    public synchronized Submission enqueue(Submission submission) {
        if (!judge.isAvailable()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "The code judge is unavailable");
        }
        if (executor.getQueue().remainingCapacity() == 0) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "The judge queue is full");
        }

        Instant now = Instant.now();
        Instant cutoff = now.minusSeconds(3600);
        while (!recentJobs.isEmpty() && !recentJobs.peekFirst().isAfter(cutoff)) recentJobs.removeFirst();
        if (hourlyLimit > 0 && recentJobs.size() >= hourlyLimit) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "The demo judging limit has been reached");
        }

        Submission saved = submissions.save(submission);
        try {
            executor.execute(() -> {
                submissions.findById(saved.getId()).ifPresent(job -> {
                    job.setStatus(SubmissionStatus.RUNNING);
                    judge.executeCode(submissions.save(job));
                });
            });
        } catch (RejectedExecutionException error) {
            submissions.deleteById(saved.getId());
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "The code judge is unavailable", error);
        }

        if (hourlyLimit > 0) recentJobs.addLast(now);
        return saved;
    }

    @PreDestroy
    public void stop() {
        executor.shutdownNow();
    }
}
