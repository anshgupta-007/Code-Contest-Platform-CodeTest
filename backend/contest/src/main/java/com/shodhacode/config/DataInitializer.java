package com.shodhacode.config;

import com.shodhacode.entity.*;
import com.shodhacode.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDateTime;
import java.util.Arrays;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(UserRepository userRepository,
                                  ContestRepository contestRepository,
                                  ProblemRepository problemRepository,
                                  TestCaseRepository testCaseRepository,
                                  ContestParticipantRepository contestParticipantRepository,
                                  SubmissionRepository submissionRepository) {
        return args -> {
            log.info("Initializing sample data...");

            // Create sample users (updated)
            User user1 = new User();
            user1.setUsername("ansh");
            user1.setEmail("ansh@gmail.com");
            user1.setFullName("Aayush Shukla");
            user1.setScore(125); // Global score from ended contest
            user1.setProblemsSolved(2); // two problems
            userRepository.save(user1);

            User user2 = new User();
            user2.setUsername("ojasvi");
            user2.setEmail("ojasvi@gmail.com");
            user2.setFullName("Abhi Arora");
            user2.setScore(75);
            user2.setProblemsSolved(1);
            userRepository.save(user2);

            User user3 = new User();
            user3.setUsername("sagarika");
            user3.setEmail("sagarika@gmail.com");
            user3.setFullName("Tushar Agarwal");
            user3.setScore(50);
            user3.setProblemsSolved(1);
            userRepository.save(user3);

            User user4 = new User();
            user4.setUsername("jyoti");
            user4.setEmail("jyoti@gmail.com");
            user4.setFullName("Aditya Chaudhary");
            user4.setScore(0); // No successful submissions
            user4.setProblemsSolved(0);
            userRepository.save(user4);

            // ============= SECOND ACTIVE CONTEST =============
            Contest oldContest = new Contest();
            oldContest.setTitle("Algo Sprint #1");
            oldContest.setDescription("A compact sprint with core algorithmic tasks to warm up your skills.");
            oldContest.setStartTime(LocalDateTime.now().minusHours(2));
            oldContest.setEndTime(LocalDateTime.now().plusDays(1));
            oldContest.setIsActive(true);
            Contest savedOldContest = contestRepository.save(oldContest);

            // Old Contest - Problem 1: Reverse String
            Problem oldProblem1 = new Problem();
            oldProblem1.setTitle("Reverse Phrase");
            oldProblem1.setDescription("Reverse the characters of a phrase given as space-separated characters. Modify in-place ideally.");
            oldProblem1.setInputFormat("First line: n (length)\nSecond line: n space-separated characters");
            oldProblem1.setOutputFormat("Reversed characters as space-separated sequence");
            oldProblem1.setConstraints("1 <= n <= 10^5");
            oldProblem1.setPoints(100);
            oldProblem1.setTimeLimit(1000);
            oldProblem1.setMemoryLimit(128);
            oldProblem1.setContest(savedOldContest);
            Problem savedOldProblem1 = problemRepository.save(oldProblem1);

            // Test cases for Reverse Phrase (2 visible, 3 hidden)
            TestCase old1_t1 = new TestCase();
            old1_t1.setInput("5\nh e l l o");
            old1_t1.setExpectedOutput("o l l e h");
            old1_t1.setIsHidden(false);
            old1_t1.setTimeLimit(1000);
            old1_t1.setMemoryLimit(128);
            old1_t1.setProblem(savedOldProblem1);
            testCaseRepository.save(old1_t1);

            TestCase old1_t2 = new TestCase();
            old1_t2.setInput("7\nH a n n a h !");
            old1_t2.setExpectedOutput("! h a n n a H");
            old1_t2.setIsHidden(false);
            old1_t2.setTimeLimit(1000);
            old1_t2.setMemoryLimit(128);
            old1_t2.setProblem(savedOldProblem1);
            testCaseRepository.save(old1_t2);

            TestCase old1_t3 = new TestCase();
            old1_t3.setInput("1\nA");
            old1_t3.setExpectedOutput("A");
            old1_t3.setIsHidden(true);
            old1_t3.setTimeLimit(1000);
            old1_t3.setMemoryLimit(128);
            old1_t3.setProblem(savedOldProblem1);
            testCaseRepository.save(old1_t3);

            TestCase old1_t4 = new TestCase();
            old1_t4.setInput("6\na b c d e f");
            old1_t4.setExpectedOutput("f e d c b a");
            old1_t4.setIsHidden(true);
            old1_t4.setTimeLimit(1000);
            old1_t4.setMemoryLimit(128);
            old1_t4.setProblem(savedOldProblem1);
            testCaseRepository.save(old1_t4);

            TestCase old1_t5 = new TestCase();
            old1_t5.setInput("4\n! a ! b");
            old1_t5.setExpectedOutput("b ! a !");
            old1_t5.setIsHidden(true);
            old1_t5.setTimeLimit(1000);
            old1_t5.setMemoryLimit(128);
            old1_t5.setProblem(savedOldProblem1);
            testCaseRepository.save(old1_t5);

            // Old Contest - Problem 2: Balanced Brackets
            Problem oldProblem2 = new Problem();
            oldProblem2.setTitle("Balanced Brackets");
            oldProblem2.setDescription("Check whether a string of brackets is balanced. Supports (), {}, []. Return true/false.");
            oldProblem2.setInputFormat("A single line containing the bracket string");
            oldProblem2.setOutputFormat("true or false");
            oldProblem2.setConstraints("1 <= s.length <= 10^4\ns consists of '()[]{}' characters");
            oldProblem2.setPoints(150);
            oldProblem2.setTimeLimit(1000);
            oldProblem2.setMemoryLimit(128);
            oldProblem2.setContest(savedOldContest);
            Problem savedOldProblem2 = problemRepository.save(oldProblem2);

            // Test cases for Balanced Brackets (2 visible, 3 hidden)
            TestCase old2_t1 = new TestCase();
            old2_t1.setInput("()");
            old2_t1.setExpectedOutput("true");
            old2_t1.setIsHidden(false);
            old2_t1.setTimeLimit(1000);
            old2_t1.setMemoryLimit(128);
            old2_t1.setProblem(savedOldProblem2);
            testCaseRepository.save(old2_t1);

            TestCase old2_t2 = new TestCase();
            old2_t2.setInput("()[]{}");
            old2_t2.setExpectedOutput("true");
            old2_t2.setIsHidden(false);
            old2_t2.setTimeLimit(1000);
            old2_t2.setMemoryLimit(128);
            old2_t2.setProblem(savedOldProblem2);
            testCaseRepository.save(old2_t2);

            TestCase old2_t3 = new TestCase();
            old2_t3.setInput("(]");
            old2_t3.setExpectedOutput("false");
            old2_t3.setIsHidden(true);
            old2_t3.setTimeLimit(1000);
            old2_t3.setMemoryLimit(128);
            old2_t3.setProblem(savedOldProblem2);
            testCaseRepository.save(old2_t3);

            TestCase old2_t4 = new TestCase();
            old2_t4.setInput("{[()()]}");
            old2_t4.setExpectedOutput("true");
            old2_t4.setIsHidden(true);
            old2_t4.setTimeLimit(1000);
            old2_t4.setMemoryLimit(128);
            old2_t4.setProblem(savedOldProblem2);
            testCaseRepository.save(old2_t4);

            TestCase old2_t5 = new TestCase();
            old2_t5.setInput("((({)" );
            old2_t5.setExpectedOutput("false");
            old2_t5.setIsHidden(true);
            old2_t5.setTimeLimit(1000);
            old2_t5.setMemoryLimit(128);
            old2_t5.setProblem(savedOldProblem2);
            testCaseRepository.save(old2_t5);

            // Old Contest - Problem 3: Maximum Finder
            Problem oldProblem3 = new Problem();
            oldProblem3.setTitle("Maximum Finder");
            oldProblem3.setDescription("Find the maximum element in an integer array. Expect efficient handling of large inputs.");
            oldProblem3.setInputFormat("First line: n (size)\nSecond line: n space-separated integers");
            oldProblem3.setOutputFormat("Single integer: maximum element");
            oldProblem3.setConstraints("1 <= n <= 10^6\n-10^9 <= a[i] <= 10^9");
            oldProblem3.setPoints(50);
            oldProblem3.setTimeLimit(1000);
            oldProblem3.setMemoryLimit(256);
            oldProblem3.setContest(savedOldContest);
            Problem savedOldProblem3 = problemRepository.save(oldProblem3);

            // Test cases for Maximum Finder (2 visible, 3 hidden)
            TestCase old3_t1 = new TestCase();
            old3_t1.setInput("5\n3 7 2 9 1");
            old3_t1.setExpectedOutput("9");
            old3_t1.setIsHidden(false);
            old3_t1.setTimeLimit(1000);
            old3_t1.setMemoryLimit(256);
            old3_t1.setProblem(savedOldProblem3);
            testCaseRepository.save(old3_t1);

            TestCase old3_t2 = new TestCase();
            old3_t2.setInput("3\n1 1 1");
            old3_t2.setExpectedOutput("1");
            old3_t2.setIsHidden(false);
            old3_t2.setTimeLimit(1000);
            old3_t2.setMemoryLimit(256);
            old3_t2.setProblem(savedOldProblem3);
            testCaseRepository.save(old3_t2);

            TestCase old3_t3 = new TestCase();
            old3_t3.setInput("4\n-5 -2 -8 -1");
            old3_t3.setExpectedOutput("-1");
            old3_t3.setIsHidden(true);
            old3_t3.setTimeLimit(1000);
            old3_t3.setMemoryLimit(256);
            old3_t3.setProblem(savedOldProblem3);
            testCaseRepository.save(old3_t3);

            TestCase old3_t4 = new TestCase();
            old3_t4.setInput("6\n1000000000 999999999 0 -1 5 42");
            old3_t4.setExpectedOutput("1000000000");
            old3_t4.setIsHidden(true);
            old3_t4.setTimeLimit(1000);
            old3_t4.setMemoryLimit(256);
            old3_t4.setProblem(savedOldProblem3);
            testCaseRepository.save(old3_t4);

            TestCase old3_t5 = new TestCase();
            old3_t5.setInput("1\n-100");
            old3_t5.setExpectedOutput("-100");
            old3_t5.setIsHidden(true);
            old3_t5.setTimeLimit(1000);
            old3_t5.setMemoryLimit(256);
            old3_t5.setProblem(savedOldProblem3);
            testCaseRepository.save(old3_t5);

            // ============= NEW CONTEST (ACTIVE) =============
            Contest activeContest = new Contest();
            activeContest.setTitle("Weekly Marathon #2");
            activeContest.setDescription("A longer weekly marathon with mixed-difficulty algorithmic problems.");
            activeContest.setStartTime(LocalDateTime.now().minusHours(1));
            activeContest.setEndTime(LocalDateTime.now().plusDays(2));
            activeContest.setIsActive(true);
            Contest savedActiveContest = contestRepository.save(activeContest);

            // Active Contest - Problem 1: Two Sum
            Problem problem1 = new Problem();
            problem1.setTitle("Pair Sum");
            problem1.setDescription("Given an array and a target, return indices of two numbers that add up to target.");
            problem1.setInputFormat("First line: n and target\nSecond line: n space-separated integers");
            problem1.setOutputFormat("Two space-separated 0-based indices");
            problem1.setConstraints("2 <= n <= 10^4");
            problem1.setPoints(100);
            problem1.setTimeLimit(2000);
            problem1.setMemoryLimit(256);
            problem1.setContest(savedActiveContest);
            Problem savedProblem1 = problemRepository.save(problem1);

            // Test cases for Pair Sum (2 visible, 3 hidden)
            TestCase active1_t1 = new TestCase();
            active1_t1.setInput("4 9\n2 7 11 15");
            active1_t1.setExpectedOutput("0 1");
            active1_t1.setIsHidden(false);
            active1_t1.setTimeLimit(2000);
            active1_t1.setMemoryLimit(256);
            active1_t1.setProblem(savedProblem1);
            testCaseRepository.save(active1_t1);

            TestCase active1_t2 = new TestCase();
            active1_t2.setInput("3 6\n3 2 3");
            active1_t2.setExpectedOutput("0 2");
            active1_t2.setIsHidden(false);
            active1_t2.setTimeLimit(2000);
            active1_t2.setMemoryLimit(256);
            active1_t2.setProblem(savedProblem1);
            testCaseRepository.save(active1_t2);

            TestCase active1_t3 = new TestCase();
            active1_t3.setInput("2 6\n3 3");
            active1_t3.setExpectedOutput("0 1");
            active1_t3.setIsHidden(true);
            active1_t3.setTimeLimit(2000);
            active1_t3.setMemoryLimit(256);
            active1_t3.setProblem(savedProblem1);
            testCaseRepository.save(active1_t3);

            TestCase active1_t4 = new TestCase();
            active1_t4.setInput("5 0\n-2 -1 0 1 2");
            active1_t4.setExpectedOutput("0 4");
            active1_t4.setIsHidden(true);
            active1_t4.setTimeLimit(2000);
            active1_t4.setMemoryLimit(256);
            active1_t4.setProblem(savedProblem1);
            testCaseRepository.save(active1_t4);

            TestCase active1_t5 = new TestCase();
            active1_t5.setInput("4 8\n4 4 4 4");
            active1_t5.setExpectedOutput("0 1");
            active1_t5.setIsHidden(true);
            active1_t5.setTimeLimit(2000);
            active1_t5.setMemoryLimit(256);
            active1_t5.setProblem(savedProblem1);
            testCaseRepository.save(active1_t5);

            // Active Contest - Problem 2: Palindrome Check
            Problem problem2 = new Problem();
            problem2.setTitle("Palindrome Check");
            problem2.setDescription("Given an integer x, return true if x reads the same forwards and backwards.");
            problem2.setInputFormat("A single integer x");
            problem2.setOutputFormat("true or false");
            problem2.setConstraints("-2^31 <= x <= 2^31 - 1");
            problem2.setPoints(100);
            problem2.setTimeLimit(5000);
            problem2.setMemoryLimit(128);
            problem2.setContest(savedActiveContest);
            Problem savedProblem2 = problemRepository.save(problem2);

            // Test cases for Palindrome Check (2 visible, 3 hidden)
            TestCase active2_t1 = new TestCase();
            active2_t1.setInput("121");
            active2_t1.setExpectedOutput("true");
            active2_t1.setIsHidden(false);
            active2_t1.setTimeLimit(5000);
            active2_t1.setMemoryLimit(128);
            active2_t1.setProblem(savedProblem2);
            testCaseRepository.save(active2_t1);

            TestCase active2_t2 = new TestCase();
            active2_t2.setInput("-121");
            active2_t2.setExpectedOutput("false");
            active2_t2.setIsHidden(false);
            active2_t2.setTimeLimit(5000);
            active2_t2.setMemoryLimit(128);
            active2_t2.setProblem(savedProblem2);
            testCaseRepository.save(active2_t2);

            TestCase active2_t3 = new TestCase();
            active2_t3.setInput("10");
            active2_t3.setExpectedOutput("false");
            active2_t3.setIsHidden(true);
            active2_t3.setTimeLimit(5000);
            active2_t3.setMemoryLimit(128);
            active2_t3.setProblem(savedProblem2);
            testCaseRepository.save(active2_t3);

            TestCase active2_t4 = new TestCase();
            active2_t4.setInput("123454321");
            active2_t4.setExpectedOutput("true");
            active2_t4.setIsHidden(true);
            active2_t4.setTimeLimit(5000);
            active2_t4.setMemoryLimit(128);
            active2_t4.setProblem(savedProblem2);
            testCaseRepository.save(active2_t4);

            TestCase active2_t5 = new TestCase();
            active2_t5.setInput("1000001");
            active2_t5.setExpectedOutput("true");
            active2_t5.setIsHidden(true);
            active2_t5.setTimeLimit(5000);
            active2_t5.setMemoryLimit(128);
            active2_t5.setProblem(savedProblem2);
            testCaseRepository.save(active2_t5);

            // Active Contest - Problem 3: FizzBuzz Sequence
            Problem problem3 = new Problem();
            problem3.setTitle("FizzBuzz Sequence");
            problem3.setDescription("Produce FizzBuzz values from 1..n, each on a new line.");
            problem3.setInputFormat("A single integer n");
            problem3.setOutputFormat("n lines with Fizz/Buzz/FizzBuzz or number");
            problem3.setConstraints("1 <= n <= 10^4");
            problem3.setPoints(50);
            problem3.setTimeLimit(5000);
            problem3.setMemoryLimit(128);
            problem3.setContest(savedActiveContest);
            Problem savedProblem3 = problemRepository.save(problem3);

            // Test cases for FizzBuzz Sequence (2 visible, 3 hidden)
            TestCase active3_t1 = new TestCase();
            active3_t1.setInput("3");
            active3_t1.setExpectedOutput("1\n2\nFizz");
            active3_t1.setIsHidden(false);
            active3_t1.setTimeLimit(5000);
            active3_t1.setMemoryLimit(128);
            active3_t1.setProblem(savedProblem3);
            testCaseRepository.save(active3_t1);

            TestCase active3_t2 = new TestCase();
            active3_t2.setInput("5");
            active3_t2.setExpectedOutput("1\n2\nFizz\n4\nBuzz");
            active3_t2.setIsHidden(false);
            active3_t2.setTimeLimit(5000);
            active3_t2.setMemoryLimit(128);
            active3_t2.setProblem(savedProblem3);
            testCaseRepository.save(active3_t2);

            TestCase active3_t3 = new TestCase();
            active3_t3.setInput("15");
            active3_t3.setExpectedOutput("1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz");
            active3_t3.setIsHidden(true);
            active3_t3.setTimeLimit(5000);
            active3_t3.setMemoryLimit(128);
            active3_t3.setProblem(savedProblem3);
            testCaseRepository.save(active3_t3);

            TestCase active3_t4 = new TestCase();
            active3_t4.setInput("1");
            active3_t4.setExpectedOutput("1");
            active3_t4.setIsHidden(true);
            active3_t4.setTimeLimit(5000);
            active3_t4.setMemoryLimit(128);
            active3_t4.setProblem(savedProblem3);
            testCaseRepository.save(active3_t4);

            TestCase active3_t5 = new TestCase();
            active3_t5.setInput("30");
            active3_t5.setExpectedOutput("(omitted long expected output)");
            active3_t5.setIsHidden(true);
            active3_t5.setTimeLimit(5000);
            active3_t5.setMemoryLimit(128);
            active3_t5.setProblem(savedProblem3);
            testCaseRepository.save(active3_t5);

            // ============= ENDED CONTEST =============
            Contest endedContest = new Contest();
            endedContest.setTitle("Autumn Coding Cup");
            endedContest.setDescription("A past contest — view-only for practice and leaderboard reference.");
            endedContest.setStartTime(LocalDateTime.now().minusDays(7));
            endedContest.setEndTime(LocalDateTime.now().minusDays(2)); // Ended 2 days ago
            endedContest.setIsActive(false);
            Contest savedEndedContest = contestRepository.save(endedContest);

            // Ended Contest - Problem 1: Count Vowels
            Problem endedProblem1 = new Problem();
            endedProblem1.setTitle("Vowel Count");
            endedProblem1.setDescription("Count vowels (a,e,i,o,u) in a string; case-insensitive.");
            endedProblem1.setInputFormat("A single line with the string");
            endedProblem1.setOutputFormat("Single integer: vowel count");
            endedProblem1.setConstraints("1 <= length <= 1000");
            endedProblem1.setPoints(75);
            endedProblem1.setTimeLimit(1000);
            endedProblem1.setMemoryLimit(128);
            endedProblem1.setContest(savedEndedContest);
            Problem savedEndedProblem1 = problemRepository.save(endedProblem1);

            // Test cases for Vowel Count (2 visible, 3 hidden)
            TestCase end1_t1 = new TestCase();
            end1_t1.setInput("Hello World");
            end1_t1.setExpectedOutput("3");
            end1_t1.setIsHidden(false);
            end1_t1.setTimeLimit(1000);
            end1_t1.setMemoryLimit(128);
            end1_t1.setProblem(savedEndedProblem1);
            testCaseRepository.save(end1_t1);

            TestCase end1_t2 = new TestCase();
            end1_t2.setInput("Programming");
            end1_t2.setExpectedOutput("3");
            end1_t2.setIsHidden(false);
            end1_t2.setTimeLimit(1000);
            end1_t2.setMemoryLimit(128);
            end1_t2.setProblem(savedEndedProblem1);
            testCaseRepository.save(end1_t2);

            TestCase end1_t3 = new TestCase();
            end1_t3.setInput("AEIOUaeiou");
            end1_t3.setExpectedOutput("10");
            end1_t3.setIsHidden(true);
            end1_t3.setTimeLimit(1000);
            end1_t3.setMemoryLimit(128);
            end1_t3.setProblem(savedEndedProblem1);
            testCaseRepository.save(end1_t3);

            TestCase end1_t4 = new TestCase();
            end1_t4.setInput("bcdfg");
            end1_t4.setExpectedOutput("0");
            end1_t4.setIsHidden(true);
            end1_t4.setTimeLimit(1000);
            end1_t4.setMemoryLimit(128);
            end1_t4.setProblem(savedEndedProblem1);
            testCaseRepository.save(end1_t4);

            TestCase end1_t5 = new TestCase();
            end1_t5.setInput("Umbrella");
            end1_t5.setExpectedOutput("3");
            end1_t5.setIsHidden(true);
            end1_t5.setTimeLimit(1000);
            end1_t5.setMemoryLimit(128);
            end1_t5.setProblem(savedEndedProblem1);
            testCaseRepository.save(end1_t5);

            Problem endedProblem2 = new Problem();
            endedProblem2.setTitle("Sum of Digits");
            endedProblem2.setDescription("Compute the sum of digits of a positive integer.");
            endedProblem2.setInputFormat("A single positive integer");
            endedProblem2.setOutputFormat("Single integer: sum of digits");
            endedProblem2.setConstraints("1 <= n <= 10^18");
            endedProblem2.setPoints(50);
            endedProblem2.setTimeLimit(1000);
            endedProblem2.setMemoryLimit(128);
            endedProblem2.setContest(savedEndedContest);
            Problem savedEndedProblem2 = problemRepository.save(endedProblem2);

            // Test cases for Sum of Digits (2 visible, 3 hidden)
            TestCase end2_t1 = new TestCase();
            end2_t1.setInput("123");
            end2_t1.setExpectedOutput("6");
            end2_t1.setIsHidden(false);
            end2_t1.setTimeLimit(1000);
            end2_t1.setMemoryLimit(128);
            end2_t1.setProblem(savedEndedProblem2);
            testCaseRepository.save(end2_t1);

            TestCase end2_t2 = new TestCase();
            end2_t2.setInput("9999");
            end2_t2.setExpectedOutput("36");
            end2_t2.setIsHidden(false);
            end2_t2.setTimeLimit(1000);
            end2_t2.setMemoryLimit(128);
            end2_t2.setProblem(savedEndedProblem2);
            testCaseRepository.save(end2_t2);

            TestCase end2_t3 = new TestCase();
            end2_t3.setInput("1000000");
            end2_t3.setExpectedOutput("1");
            end2_t3.setIsHidden(true);
            end2_t3.setTimeLimit(1000);
            end2_t3.setMemoryLimit(128);
            end2_t3.setProblem(savedEndedProblem2);
            testCaseRepository.save(end2_t3);

            TestCase end2_t4 = new TestCase();
            end2_t4.setInput("9876543210");
            end2_t4.setExpectedOutput("45");
            end2_t4.setIsHidden(true);
            end2_t4.setTimeLimit(1000);
            end2_t4.setMemoryLimit(128);
            end2_t4.setProblem(savedEndedProblem2);
            testCaseRepository.save(end2_t4);

            TestCase end2_t5 = new TestCase();
            end2_t5.setInput("5");
            end2_t5.setExpectedOutput("5");
            end2_t5.setIsHidden(true);
            end2_t5.setTimeLimit(1000);
            end2_t5.setMemoryLimit(128);
            end2_t5.setProblem(savedEndedProblem2);
            testCaseRepository.save(end2_t5);

            // ============= CREATE CONTEST PARTICIPANTS AND SUBMISSIONS FOR ENDED CONTEST =============
            // Alice - rank 1 with 125 points (both problems solved)
            ContestParticipant aliceParticipant = new ContestParticipant();
            aliceParticipant.setUser(user1);
            aliceParticipant.setContest(savedEndedContest);
            aliceParticipant.setScore(125); // 75 + 50
            aliceParticipant.setProblemsSolved(2);
            contestParticipantRepository.save(aliceParticipant);

            // Alice's submissions
            Submission aliceSubmission1 = new Submission();
            aliceSubmission1.setUser(user1);
            aliceSubmission1.setProblem(savedEndedProblem1);
            aliceSubmission1.setCode("# Count vowels solution\nvowels = 'aeiouAEIOU'\ncount = sum(1 for char in input() if char in vowels)\nprint(count)");
            aliceSubmission1.setLanguage(ProgrammingLanguage.PYTHON3);
            aliceSubmission1.setStatus(SubmissionStatus.ACCEPTED);
            aliceSubmission1.setScore(75);
            aliceSubmission1.setTestCasesPassed(3);
            aliceSubmission1.setTotalTestCases(3);
            aliceSubmission1.setExecutionTime(45L);
            aliceSubmission1.setSubmittedAt(LocalDateTime.now().minusDays(3).minusHours(2));
            submissionRepository.save(aliceSubmission1);

            Submission aliceSubmission2 = new Submission();
            aliceSubmission2.setUser(user1);
            aliceSubmission2.setProblem(savedEndedProblem2);
            aliceSubmission2.setCode("# Sum of digits\nn = int(input())\ndigit_sum = sum(int(digit) for digit in str(n))\nprint(digit_sum)");
            aliceSubmission2.setLanguage(ProgrammingLanguage.PYTHON3);
            aliceSubmission2.setStatus(SubmissionStatus.ACCEPTED);
            aliceSubmission2.setScore(50);
            aliceSubmission2.setTestCasesPassed(3);
            aliceSubmission2.setTotalTestCases(3);
            aliceSubmission2.setExecutionTime(32L);
            aliceSubmission2.setSubmittedAt(LocalDateTime.now().minusDays(3));
            submissionRepository.save(aliceSubmission2);

            // Bob - rank 2 with 75 points (only first problem solved)
            ContestParticipant bobParticipant = new ContestParticipant();
            bobParticipant.setUser(user2);
            bobParticipant.setContest(savedEndedContest);
            bobParticipant.setScore(75); // Only solved Count Vowels
            bobParticipant.setProblemsSolved(1);
            contestParticipantRepository.save(bobParticipant);

            // Bob's submission
            Submission bobSubmission = new Submission();
            bobSubmission.setUser(user2);
            bobSubmission.setProblem(savedEndedProblem1);
            bobSubmission.setCode("import java.util.Scanner;\npublic class Solution {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine();\n        int count = 0;\n        for(char c : s.toCharArray()) {\n            if(\"aeiouAEIOU\".indexOf(c) != -1) count++;\n        }\n        System.out.println(count);\n    }\n}");
            bobSubmission.setLanguage(ProgrammingLanguage.JAVA);
            bobSubmission.setStatus(SubmissionStatus.ACCEPTED);
            bobSubmission.setScore(75);
            bobSubmission.setTestCasesPassed(3);
            bobSubmission.setTotalTestCases(3);
            bobSubmission.setExecutionTime(124L);
            bobSubmission.setSubmittedAt(LocalDateTime.now().minusDays(3).minusHours(1));
            submissionRepository.save(bobSubmission);

            // Charlie - rank 3 with 50 points (only second problem solved)
            ContestParticipant charlieParticipant = new ContestParticipant();
            charlieParticipant.setUser(user3);
            charlieParticipant.setContest(savedEndedContest);
            charlieParticipant.setScore(50); // Only solved Sum of Digits
            charlieParticipant.setProblemsSolved(1);
            contestParticipantRepository.save(charlieParticipant);

            // Charlie's submission
            Submission charlieSubmission = new Submission();
            charlieSubmission.setUser(user3);
            charlieSubmission.setProblem(savedEndedProblem2);
            charlieSubmission.setCode("#include <iostream>\nusing namespace std;\nint main() {\n    long long n;\n    cin >> n;\n    int sum = 0;\n    while(n > 0) {\n        sum += n % 10;\n        n /= 10;\n    }\n    cout << sum << endl;\n    return 0;\n}");
            charlieSubmission.setLanguage(ProgrammingLanguage.CPP);
            charlieSubmission.setStatus(SubmissionStatus.ACCEPTED);
            charlieSubmission.setScore(50);
            charlieSubmission.setTestCasesPassed(3);
            charlieSubmission.setTotalTestCases(3);
            charlieSubmission.setExecutionTime(15L);
            charlieSubmission.setSubmittedAt(LocalDateTime.now().minusDays(2).minusHours(5));
            submissionRepository.save(charlieSubmission);

            // Dylan - rank 4 with 0 points (attempted but failed)
            ContestParticipant dylanParticipant = new ContestParticipant();
            dylanParticipant.setUser(user4);
            dylanParticipant.setContest(savedEndedContest);
            dylanParticipant.setScore(0); // Failed attempts
            dylanParticipant.setProblemsSolved(0);
            contestParticipantRepository.save(dylanParticipant);

            // Dylan's failed submission
            Submission dylanSubmission = new Submission();
            dylanSubmission.setUser(user4);
            dylanSubmission.setProblem(savedEndedProblem1);
            dylanSubmission.setCode("// Incorrect vowel counting\nconst input = prompt();\nlet count = 0;\nfor(let char of input) {\n    if('aeiou'.includes(char)) count++; // Missing uppercase vowels\n}\nconsole.log(count);");
            dylanSubmission.setLanguage(ProgrammingLanguage.JAVASCRIPT);
            dylanSubmission.setStatus(SubmissionStatus.WRONG_ANSWER);
            dylanSubmission.setScore(0);
            dylanSubmission.setTestCasesPassed(0);
            dylanSubmission.setTotalTestCases(3);
            dylanSubmission.setExecutionTime(28L);
            dylanSubmission.setErrorMessage("All test cases failed: Missing uppercase vowel handling");
            dylanSubmission.setSubmittedAt(LocalDateTime.now().minusDays(2));
            submissionRepository.save(dylanSubmission);

            log.info("Sample data initialization completed!");
            log.info("Created 3 contests:");
            log.info("  - Active contest 1: {} with 3 problems", savedOldContest.getTitle());
            log.info("  - Active contest 2: {} with 3 problems", savedActiveContest.getTitle());
            log.info("  - Ended contest: {} with 2 problems and 4 participants", savedEndedContest.getTitle());
            log.info("Created {} users with global scores:", 4);
            log.info("  - ansh (Aayush Shukla): 125 points, 2 problems solved");
            log.info("  - ojasvi (Abhi Arora): 75 points, 1 problem solved");
            log.info("  - sagarika (Tushar Agarwal): 50 points, 1 problem solved");
            log.info("  - jyoti (Aditya Chaudhary): 0 points, 0 problems solved");
            log.info("Created {} problems total", 8);
            log.info("Created {} test cases total", 40);
            log.info("Created leaderboard for ended contest:");
            log.info("  1. ansh - 125 points (2 problems)");
            log.info("  2. ojasvi - 75 points (1 problem)");
            log.info("  3. sagarika - 50 points (1 problem)");
            log.info("  4. jyoti - 0 points (0 problems)");
        };
    }
}