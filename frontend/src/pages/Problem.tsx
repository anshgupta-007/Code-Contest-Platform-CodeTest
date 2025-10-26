import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, Database, ChevronRight, Play, Send, CheckCircle, XCircle, AlertCircle, Loader, Trophy, ArrowLeft, FileText } from 'lucide-react';
import { contestApi, submissionApi } from '../services/api';
import { useStore } from '../store/useStore';
import Leaderboard from '../components/Leaderboard';
import type { Problem as ProblemType, ProgrammingLanguage, SubmissionResponse, Contest } from '../types';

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
  const [pollingStatus, setPollingStatus] = useState(false);
  const [activeTab, setActiveTab] = useState<'problem' | 'leaderboard'>('problem');
  const pollingIntervalRef = useRef<NodeJS.Timer | null>(null);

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
        const response = await fetch(`http://localhost:8080/api/problems/${problemId}`);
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
      const errorMessage = err.response?.data || err.message || 'Failed to run code';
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
      const errorMessage = err.response?.data || err.message || 'Failed to submit code';
      setError(errorMessage);
      console.error(err);
      setSubmitting(false);
    }
  };
  
  const startPollingSubmissionStatus = (submissionId: string) => {
    setPollingStatus(true);
    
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
      const response = await fetch(`http://localhost:8080/api/submissions/${submissionId}`);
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
        setPollingStatus(false);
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
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'WRONG_ANSWER':
      case 'RUNTIME_ERROR':
      case 'COMPILATION_ERROR':
      case 'TIME_LIMIT_EXCEEDED':
      case 'MEMORY_LIMIT_EXCEEDED':
        return <XCircle className="h-5 w-5 text-red-400" />;
      case 'PARTIALLY_ACCEPTED':
        return <AlertCircle className="h-5 w-5 text-yellow-400" />;
      case 'PENDING':
      case 'RUNNING':
        return <Loader className="h-5 w-5 text-blue-400 animate-spin" />;
      default:
        return null;
    }
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return 'bg-green-500/20 border-green-500/30';
      case 'WRONG_ANSWER':
      case 'RUNTIME_ERROR':
      case 'COMPILATION_ERROR':
      case 'TIME_LIMIT_EXCEEDED':
      case 'MEMORY_LIMIT_EXCEEDED':
        return 'bg-red-500/20 border-red-500/30';
      case 'PARTIALLY_ACCEPTED':
        return 'bg-yellow-500/20 border-yellow-500/30';
      case 'PENDING':
      case 'RUNNING':
        return 'bg-blue-500/20 border-blue-500/30';
      default:
        return 'bg-slate-700/50 border-slate-600';
    }
  };
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <FileText className="h-12 w-12 text-purple-500 mb-4 mx-auto animate-pulse" />
          <div className="text-slate-300">Loading problem...</div>
        </div>
      </div>
    );
  }
  
  if (!problem) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-red-400">Problem not found</div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Navigation Header */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(`/contest/${contest?.id}`)}
              className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Contest</span>
            </button>
            {contest && (
              <div className="text-slate-400 flex items-center">
                <ChevronRight className="h-4 w-4" />
                <span className="ml-2 font-medium">{contest.title}</span>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('problem')}
              className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                activeTab === 'problem'
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              <FileText className="h-4 w-4" />
              Problem
            </button>
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                activeTab === 'leaderboard'
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              <Trophy className="h-4 w-4" />
              Leaderboard
            </button>
          </div>
        </div>
      </div>

      {/* Content based on active tab */}
      {activeTab === 'problem' ? (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl shadow-xl">
            <h1 className="text-3xl font-bold text-white mb-4">
              {problem.title}
            </h1>
        
        <div className="flex items-center space-x-4 mb-6 text-sm text-slate-300">
          <div className="flex items-center space-x-1 px-3 py-1.5 bg-slate-700 rounded-lg">
            <Clock className="h-4 w-4 text-blue-400" />
            <span>{problem.timeLimit}ms</span>
          </div>
          <div className="flex items-center space-x-1 px-3 py-1.5 bg-slate-700 rounded-lg">
            <Database className="h-4 w-4 text-green-400" />
            <span>{problem.memoryLimit}MB</span>
          </div>
          <div className="px-3 py-1.5 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
            <span className="font-semibold text-yellow-400">{problem.points} points</span>
          </div>
        </div>
        
        <div className="space-y-6">
          <section>
            <h3 className="text-lg font-semibold text-purple-400 mb-3 flex items-center gap-2">
              <div className="w-1 h-5 bg-purple-500 rounded"></div>
              Description
            </h3>
            <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
              {problem.description}
            </p>
          </section>
          
          <section>
            <h3 className="text-lg font-semibold text-purple-400 mb-3 flex items-center gap-2">
              <div className="w-1 h-5 bg-purple-500 rounded"></div>
              Input Format
            </h3>
            <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
              {problem.inputFormat}
            </p>
          </section>
          
          <section>
            <h3 className="text-lg font-semibold text-purple-400 mb-3 flex items-center gap-2">
              <div className="w-1 h-5 bg-purple-500 rounded"></div>
              Output Format
            </h3>
            <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
              {problem.outputFormat}
            </p>
          </section>
          
          {problem.constraints && (
            <section>
              <h3 className="text-lg font-semibold text-purple-400 mb-3 flex items-center gap-2">
                <div className="w-1 h-5 bg-purple-500 rounded"></div>
                Constraints
              </h3>
              <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">
                {problem.constraints}
              </p>
            </section>
          )}
          
          {problem.testCases && problem.testCases.filter(tc => !tc.isHidden).length > 0 && (
            <section>
              <h3 className="text-lg font-semibold text-purple-400 mb-3 flex items-center gap-2">
                <div className="w-1 h-5 bg-purple-500 rounded"></div>
                Sample Test Cases
              </h3>
              {problem.testCases
                .filter(tc => !tc.isHidden)
                .map((testCase, index) => (
                  <div key={testCase.id} className="mb-4 bg-slate-700/50 border border-slate-600 p-4 rounded-lg">
                    <div className="mb-3">
                      <strong className="text-slate-200">Input {index + 1}:</strong>
                      <pre className="mt-2 p-3 bg-slate-900 border border-slate-700 rounded text-sm text-slate-300 overflow-x-auto">
                        {testCase.input}
                      </pre>
                    </div>
                    <div>
                      <strong className="text-slate-200">Output {index + 1}:</strong>
                      <pre className="mt-2 p-3 bg-slate-900 border border-slate-700 rounded text-sm text-slate-300 overflow-x-auto">
                        {testCase.expectedOutput}
                      </pre>
                    </div>
                  </div>
                ))}
            </section>
          )}
        </div>
      </div>
      
      <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-white">
            Code Editor
          </h2>
          <select
            value={selectedLanguage}
            onChange={(e) => handleLanguageChange(e.target.value as ProgrammingLanguage)}
            className="px-4 py-2 bg-slate-700 border border-slate-600 text-white rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent hover:bg-slate-600 transition-all"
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
            className="w-full h-96 px-4 py-3 font-mono text-sm bg-slate-900 border border-slate-700 text-slate-100 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-slate-500"
            placeholder="Write your code here..."
            spellCheck={false}
          />
        </div>
        
        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}
        
        {submissionResult && (
          <div className={`mb-4 p-4 rounded-lg border ${getStatusColor(submissionResult.status)}`}>
            <div className="flex items-center space-x-2 mb-3">
              {getStatusIcon(submissionResult.status)}
              <span className="font-semibold text-white">
                {submissionResult.status.replace(/_/g, ' ')}
              </span>
            </div>
            
            {submissionResult.score !== undefined && submissionResult.score !== null && submissionResult.score > 0 && (
              <p className="text-sm text-slate-300 mb-1">
                Score: <span className="font-semibold text-white">{submissionResult.score}/{problem.points}</span>
              </p>
            )}
            
            {submissionResult.testCasesPassed !== undefined && submissionResult.totalTestCases !== undefined && (
              <p className="text-sm text-slate-300 mb-1">
                Test Cases: <span className="font-semibold text-white">{submissionResult.testCasesPassed}/{submissionResult.totalTestCases}</span> passed
              </p>
            )}
            
            {submissionResult.executionTime && (
              <p className="text-sm text-slate-300 mb-1">
                Execution Time: <span className="font-semibold text-white">{submissionResult.executionTime}ms</span>
              </p>
            )}
            
            {submissionResult.errorMessage && (
              <div className="mt-3 p-3 bg-red-500/30 border border-red-500/40 rounded-lg">
                <p className="text-sm text-red-200 font-mono whitespace-pre-wrap">
                  {submissionResult.errorMessage}
                </p>
              </div>
            )}
            
            {submissionResult.output && (
              <div className="mt-3 p-3 bg-slate-900 border border-slate-700 rounded-lg">
                <p className="text-sm text-slate-300 font-mono whitespace-pre-wrap">
                  {submissionResult.output}
                </p>
              </div>
            )}
            
            <p className="text-xs text-slate-500 mt-3">
              Submission ID: {submissionResult.id || submissionResult.submissionId}
            </p>
          </div>
        )}
        
        <div className="flex space-x-3">
          <button
            onClick={handleRunCode}
            disabled={submitting || !code.trim() || !user}
            className="flex items-center space-x-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            title="Test against sample test cases only"
          >
            <Play className="h-4 w-4" />
            <span className="font-medium">{submitting ? 'Running...' : 'Run Code'}</span>
          </button>
          
          <button
            onClick={handleSubmitCode}
            disabled={submitting || !code.trim() || !user}
            className="flex items-center space-x-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            title="Submit for evaluation against all test cases"
          >
            <Send className="h-4 w-4" />
            <span className="font-medium">{submitting ? 'Submitting...' : 'Submit Code'}</span>
          </button>
        </div>
        
        {!user && (
          <p className="mt-3 text-sm text-slate-400">
            Please login to submit your solution
          </p>
        )}
      </div>
    </div>
      ) : (
        /* Leaderboard Tab */
        contest && <Leaderboard contestId={contest.id} />
      )}
    </div>
  );
}