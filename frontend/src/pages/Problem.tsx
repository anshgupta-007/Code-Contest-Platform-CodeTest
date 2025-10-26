import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, Database, ChevronRight, Play, Send, CheckCircle, XCircle, AlertCircle, Loader, Trophy, ArrowLeft, FileText } from 'lucide-react';
import { apiFetch, contestApi, submissionApi } from '../services/api';
import { useStore } from '../store/useStore';
import Leaderboard from '../components/Leaderboard';
import type { Problem as ProblemType, ProgrammingLanguage, Contest } from '../types';

export default function Problem({ user }: { user: any }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [problem, setProblem] = useState<ProblemType | null>(null);
  const [contest, setContest] = useState<Contest | null>(null);
  const [code, setCode] = useState('');
  const [codeInitialized, setCodeInitialized] = useState(false);
  const [languages, setLanguages] = useState<ProgrammingLanguage[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'problem' | 'leaderboard'>('problem');
  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { selectedLanguage, setSelectedLanguage } = useStore();

  // Reset code when language changes
  const handleLanguageChange = (language: ProgrammingLanguage) => {
    setSelectedLanguage(language);
    setCodeInitialized(false);
    setCode(''); // Clear current code to trigger template
  };
  
  useEffect(() => {
    if (id) {
      loadProblem(parseInt(id));
      loadLanguages();
    }
    
    // Cleanup polling on component unmount
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [id]);

  // Set default template based on selected language
  useEffect(() => {
    if (!codeInitialized) {
      if (selectedLanguage === 'JAVA') {
      setCode(`import java.util.Scanner;

// Class name must be 'Solution'
public class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        // Example: Read input
        // int n = scanner.nextInt();
        // String s = scanner.next();

        // Your code here

        // Example: Print output
        // System.out.println(result);

        scanner.close();
    }
}`);
        setCodeInitialized(true);
      } else if (selectedLanguage === 'PYTHON3') {
        setCode(`# Example: Read input
# n = int(input())  # Read integer
# s = input()       # Read string
# arr = list(map(int, input().split()))  # Read array

# Your code here

# Example: Print output
# print(result)
`);
        setCodeInitialized(true);
      } else if (selectedLanguage === 'CPP') {
        setCode(`#include <iostream>
using namespace std;

int main() {
    // Example: Read input
    // int n;
    // cin >> n;
    // string s;
    // cin >> s;

    // Your code here

    // Example: Print output
    // cout << result << endl;

    return 0;
}`);
        setCodeInitialized(true);
      } else if (selectedLanguage === 'JAVASCRIPT') {
        setCode(`const readline = require('readline');
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.on('line', (line) => {
    // Example: Read input
    // const n = parseInt(line);
    // const arr = line.split(' ').map(Number);

    // Your code here

    // Example: Print output
    // console.log(result);

    rl.close();
});`);
        setCodeInitialized(true);
      }
    }
  }, [selectedLanguage, codeInitialized]);

  const loadProblem = async (problemId: number) => {
    try {
      // First find which contest contains this problem
      const contests = await contestApi.getAll();
      let contestFound = false;
      
      for (const contestItem of contests) {
        if (contestItem.problems) {
          const problemExists = contestItem.problems.find((p: any) => p.id === problemId);
          if (problemExists) {
            contestFound = true;
            setContest(contestItem);
            break;
          }
        }
      }
      
      if (contestFound) {
        // Now fetch the full problem details from the problems endpoint
        const response = await apiFetch(`/problems/${problemId}`);
        if (response.ok) {
          const problemData = await response.json();
          // Map sampleTestCases to testCases for compatibility
          if (problemData.sampleTestCases) {
            problemData.testCases = problemData.sampleTestCases;
          }
          setProblem(problemData);
        } else {
          setError('Problem not found');
        }
      } else {
        setError('Problem not found in any contest');
      }
    } catch (err) {
      setError('Failed to load problem');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  const loadLanguages = async () => {
    try {
      const langs = await submissionApi.getSupportedLanguages();
      setLanguages(langs);
    } catch (err) {
      console.error('Failed to load languages:', err);
    }
  };
  
  const handleRunCode = async () => {
    if (!user || !problem) {
      setError('Please login to run code');
      return;
    }

    setSubmitting(true);
    setSubmissionResult(null);
    setError('');

    try {
      const result = await submissionApi.run({
        userId: user.id,
        problemId: problem.id,
        code,
        language: selectedLanguage,
      });

      // Start polling for submission status
      startPollingSubmissionStatus(result.submissionId);
    } catch (err: any) {
      const errorMessage = (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) || err.message || 'Failed to run code';
      setError(errorMessage);
      console.error(err);
      setSubmitting(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!user || !problem) {
      setError('Please login to submit');
      return;
    }

    setSubmitting(true);
    setSubmissionResult(null);
    setError('');

    try {
      const result = await submissionApi.submit({
        userId: user.id,
        problemId: problem.id,
        code,
        language: selectedLanguage,
      });
      
      // Start polling for submission status
      startPollingSubmissionStatus(result.submissionId);
    } catch (err: any) {
      const errorMessage = (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) || err.message || 'Failed to submit code';
      setError(errorMessage);
      console.error(err);
      setSubmitting(false);
    }
  };
  
  const startPollingSubmissionStatus = (submissionId: string) => {
    
    // Clear any existing polling interval
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }
    
    // Initial status fetch
    fetchSubmissionStatus(submissionId);
    
    // Poll every 2 seconds
    pollingIntervalRef.current = setInterval(() => {
      fetchSubmissionStatus(submissionId);
    }, 2000);
  };
  
  const fetchSubmissionStatus = async (submissionId: string) => {
    try {
      const response = await apiFetch(`/submissions/${submissionId}`);
      if (!response.ok) throw new Error('Failed to fetch submission status');
      
      const submission = await response.json();
      setSubmissionResult(submission);
      
      // Check if we've reached a definitive state (not PENDING or RUNNING)
      const definitiveStates = ['ACCEPTED', 'WRONG_ANSWER', 'TIME_LIMIT_EXCEEDED', 
                               'MEMORY_LIMIT_EXCEEDED', 'RUNTIME_ERROR', 
                               'COMPILATION_ERROR', 'PARTIALLY_ACCEPTED'];
      
      if (definitiveStates.includes(submission.status)) {
        // Stop polling
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
        setSubmitting(false);
      }
    } catch (err) {
      console.error('Error fetching submission status:', err);
      // Continue polling even if there's an error
    }
  };
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return <CheckCircle className="h-5 w-5 text-positive" />;
      case 'WRONG_ANSWER':
      case 'RUNTIME_ERROR':
      case 'COMPILATION_ERROR':
      case 'TIME_LIMIT_EXCEEDED':
      case 'MEMORY_LIMIT_EXCEEDED':
        return <XCircle className="h-5 w-5 text-danger" />;
      case 'PARTIALLY_ACCEPTED':
        return <AlertCircle className="h-5 w-5 text-caution" />;
      case 'PENDING':
      case 'RUNNING':
        return <Loader className="h-5 w-5 text-brand motion-safe:animate-spin" />;
      default:
        return null;
    }
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return 'bg-positive-soft border-positive-line';
      case 'WRONG_ANSWER':
      case 'RUNTIME_ERROR':
      case 'COMPILATION_ERROR':
      case 'TIME_LIMIT_EXCEEDED':
      case 'MEMORY_LIMIT_EXCEEDED':
        return 'bg-danger-soft border-danger-line';
      case 'PARTIALLY_ACCEPTED':
        return 'bg-caution-soft border-caution-line';
      case 'PENDING':
      case 'RUNNING':
        return 'bg-brand-soft border-brand-line';
      default:
        return 'bg-inset border-line';
    }
  };
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <FileText className="h-12 w-12 text-brand mb-4 mx-auto motion-safe:animate-pulse" />
          <div className="text-body">Loading problem...</div>
        </div>
      </div>
    );
  }
  
  if (!problem) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-danger">Problem not found</div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Navigation Header */}
      <div className="panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => navigate(`/contest/${contest?.id}`)}
              className="flex items-center gap-2 text-body hover:text-ink transition-colors px-3 py-2 rounded-lg hover:bg-inset"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Contest</span>
            </button>
            {contest && (
              <div className="text-muted flex items-center">
                <ChevronRight className="h-4 w-4" />
                <span className="ml-2 font-medium">{contest.title}</span>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('problem')}
              aria-pressed={activeTab === 'problem'}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'problem'
                  ? 'bg-brand text-white hover:bg-brand-hover'
                  : 'bg-inset text-body hover:bg-inset'
              }`}
            >
              <FileText className="h-4 w-4" />
              Problem
            </button>
            <button
              onClick={() => setActiveTab('leaderboard')}
              aria-pressed={activeTab === 'leaderboard'}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                activeTab === 'leaderboard'
                  ? 'bg-brand text-white hover:bg-brand-hover'
                  : 'bg-inset text-body hover:bg-inset'
              }`}
            >
              <Trophy className="h-4 w-4" />
              Leaderboard
            </button>
            {activeTab === 'problem' && (
              <a href="#solution-editor" className="button-secondary lg:hidden">Jump to editor</a>
            )}
          </div>
        </div>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'problem' ? (
        <div className="reveal grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <div className="panel min-w-0 p-4 sm:p-6">
            <h1 className="text-3xl font-bold text-ink mb-4">
              {problem.title}
            </h1>

            <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-body">
              <div className="flex items-center space-x-1 px-3 py-1.5 bg-inset rounded-lg">
                <Clock className="h-4 w-4 text-brand" />
                <span>{problem.timeLimit}ms</span>
              </div>
              <div className="flex items-center space-x-1 px-3 py-1.5 bg-inset rounded-lg">
                <Database className="h-4 w-4 text-positive" />
                <span>{problem.memoryLimit}MB</span>
              </div>
              <div className="px-3 py-1.5 bg-caution-soft border border-caution-line rounded-lg">
                <span className="font-semibold text-caution">{problem.points} points</span>
              </div>
            </div>

            <div className="space-y-6">
              <section>
                <h3 className="text-lg font-semibold text-brand mb-3 flex items-center gap-2">
                  <div className="w-1 h-5 bg-brand rounded"></div>
                  Description
                </h3>
                <p className="text-body whitespace-pre-wrap leading-relaxed">
                  {problem.description}
                </p>
              </section>

              <section>
                <h3 className="text-lg font-semibold text-brand mb-3 flex items-center gap-2">
                  <div className="w-1 h-5 bg-brand rounded"></div>
                  Input Format
                </h3>
                <p className="text-body whitespace-pre-wrap leading-relaxed">
                  {problem.inputFormat}
                </p>
              </section>

              <section>
                <h3 className="text-lg font-semibold text-brand mb-3 flex items-center gap-2">
                  <div className="w-1 h-5 bg-brand rounded"></div>
                  Output Format
                </h3>
                <p className="text-body whitespace-pre-wrap leading-relaxed">
                  {problem.outputFormat}
                </p>
              </section>

              {problem.constraints && (
                <section>
                  <h3 className="text-lg font-semibold text-brand mb-3 flex items-center gap-2">
                    <div className="w-1 h-5 bg-brand rounded"></div>
                    Constraints
                  </h3>
                  <p className="text-body whitespace-pre-wrap leading-relaxed">
                    {problem.constraints}
                  </p>
                </section>
              )}

              {problem.testCases && problem.testCases.filter(tc => !tc.isHidden).length > 0 && (
                <section>
                  <h3 className="text-lg font-semibold text-brand mb-3 flex items-center gap-2">
                    <div className="w-1 h-5 bg-brand rounded"></div>
                    Sample Test Cases
                  </h3>
                  {problem.testCases
                    .filter(tc => !tc.isHidden)
                    .map((testCase, index) => (
                      <div key={testCase.id} className="mb-4 bg-inset border border-line p-4 rounded-lg">
                        <div className="mb-3">
                          <strong className="text-body">Input {index + 1}:</strong>
                          <pre className="mt-2 p-3 bg-inset border border-line rounded text-sm text-body overflow-x-auto">
                            {testCase.input}
                          </pre>
                        </div>
                        <div>
                          <strong className="text-body">Output {index + 1}:</strong>
                          <pre className="mt-2 p-3 bg-inset border border-line rounded text-sm text-body overflow-x-auto">
                            {testCase.expectedOutput}
                          </pre>
                        </div>
                      </div>
                    ))}
                </section>
              )}
            </div>
          </div>

          <section id="solution-editor" tabIndex={-1} aria-labelledby="code-editor-title" className="panel min-w-0 scroll-mt-32 p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 id="code-editor-title" className="text-xl font-semibold text-ink">
                Code Editor
              </h2>
              <select
                value={selectedLanguage}
                onChange={(e) => handleLanguageChange(e.target.value as ProgrammingLanguage)}
                aria-label="Programming language" className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm font-medium text-ink"
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                aria-label="Solution code" className="code-editor h-96"
                placeholder="Write your code here..."
                spellCheck={false}
              />
            </div>

            {error && (
              <div className="mb-4 p-3 bg-danger-soft border border-danger-line rounded-lg">
                <p className="text-danger text-sm">{error}</p>
              </div>
            )}

            {submissionResult && (
              <div role="status" className={`reveal mb-4 rounded-lg border p-4 ${getStatusColor(submissionResult.status)}`}>
                <div className="flex items-center space-x-2 mb-3">
                  {getStatusIcon(submissionResult.status)}
                  <span className="font-semibold text-ink">
                    {submissionResult.status.replace(/_/g, ' ')}
                  </span>
                </div>

                {submissionResult.score !== undefined && submissionResult.score !== null && submissionResult.score > 0 && (
                  <p className="text-sm text-body mb-1">
                    Score: <span className="font-semibold text-ink">{submissionResult.score}/{problem.points}</span>
                  </p>
                )}

                {submissionResult.testCasesPassed !== undefined && submissionResult.totalTestCases !== undefined && (
                  <p className="text-sm text-body mb-1">
                    Test Cases: <span className="font-semibold text-ink">{submissionResult.testCasesPassed}/{submissionResult.totalTestCases}</span> passed
                  </p>
                )}

                {submissionResult.executionTime && (
                  <p className="text-sm text-body mb-1">
                    Execution Time: <span className="font-semibold text-ink">{submissionResult.executionTime}ms</span>
                  </p>
                )}

                {submissionResult.errorMessage && (
                  <div className="mt-3 p-3 bg-danger-soft border border-danger-line rounded-lg">
                    <p className="text-sm text-danger font-mono whitespace-pre-wrap break-words">
                      {submissionResult.errorMessage}
                    </p>
                  </div>
                )}

                {submissionResult.output && (
                  <div className="mt-3 p-3 bg-inset border border-line rounded-lg">
                    <p className="text-sm text-body font-mono whitespace-pre-wrap break-words">
                      {submissionResult.output}
                    </p>
                  </div>
                )}

                <p className="text-xs text-muted mt-3">
                  Submission ID: {submissionResult.id || submissionResult.submissionId}
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={handleRunCode}
                disabled={submitting || !code.trim() || !user}
                className="button-secondary"
                title="Test against sample test cases only"
              >
                <Play className="h-4 w-4" />
                <span className="font-medium">{submitting ? 'Running...' : 'Run Code'}</span>
              </button>

              <button
                onClick={handleSubmitCode}
                disabled={submitting || !code.trim() || !user}
                className="button-primary"
                title="Submit for evaluation against all test cases"
              >
                <Send className="h-4 w-4" />
                <span className="font-medium">{submitting ? 'Submitting...' : 'Submit Code'}</span>
              </button>
            </div>

            {!user && (
              <p className="mt-3 text-sm text-muted">
                Please login to submit your solution
              </p>
            )}
          </section>
        </div>
      ) : (
        /* Leaderboard Tab */
        contest && <Leaderboard contestId={contest.id} />
      )}
    </div>
  );
}
