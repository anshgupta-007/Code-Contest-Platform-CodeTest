import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Trophy,
  Clock,
  Code2,
  Medal,
  Calendar,
  ChevronRight,
  Users,
  Target,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { apiFetch, contestApi } from '../services/api';
import { useStore } from '../store/useStore';
import type { Contest as ContestType } from '../types';

interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  fullName: string;
  score: number;
  problemsSolved: number;
  lastSubmission?: string;
}

interface UserSubmission {
  id: string;
  problemId: number;
  problemTitle: string;
  problemPoints: number;
  language: string;
  status: string;
  score: number;
  testCasesPassed: number;
  totalTestCases: number;
  submittedAt: string;
  code: string;
  isTestRun: boolean;
  executionTime?: number;
}

export default function Contest({ user }: { user: any }) {
  const { id } = useParams<{ id: string }>();
  const { joinContest } = useStore();
  
  // Component state
  const [contest, setContest] = useState<ContestType | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'problems' | 'leaderboard' | 'submissions'>('problems');
  const [joining, setJoining] = useState(false);
  const [hasJoined, setHasJoined] = useState(false);
  const [userSubmissions, setUserSubmissions] = useState<UserSubmission[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<UserSubmission | null>(null);
  
  useEffect(() => {
    if (id) {
      loadContestData(parseInt(id));
      if (user) {
        checkJoinStatus(parseInt(id), user.id);
      }
    }
  }, [id, user]);

  useEffect(() => {
    if (activeTab === 'submissions' && id && user && hasJoined) {
      loadUserSubmissions(parseInt(id), user.id);
    }
  }, [activeTab, id, user, hasJoined]);

  // Load and poll leaderboard when on leaderboard tab
  useEffect(() => {
    if (activeTab === 'leaderboard' && id && contest) {
      // Load leaderboard immediately when switching to tab
      loadLeaderboard(parseInt(id));

      // Poll every 15 seconds while on leaderboard tab
      const intervalId = setInterval(() => {
        loadLeaderboard(parseInt(id));
      }, 15000); // 15 seconds

      return () => clearInterval(intervalId);
    }
  }, [activeTab, id, contest]);

  
  const loadContestData = async (contestId: number) => {
    try {
      const data = await contestApi.getById(contestId);
      setContest(data);
      // Always load leaderboard to get participant count
      loadLeaderboard(contestId);
    } catch (err: any) {
      console.error('Error loading contest:', err);
      setError('Failed to load contest');
    } finally {
      setLoading(false);
    }
  };
  
  const loadLeaderboard = async (contestId: number) => {
    try {
      const data = await contestApi.getLeaderboard(contestId);
      setLeaderboard(data);
    } catch (err) {
      console.error('Error loading leaderboard:', err);
    }
  };

  const loadUserSubmissions = async (contestId: number, userId: number) => {
    setLoadingSubmissions(true);
    try {
      const response = await apiFetch(`/submissions/user/${userId}/contest/${contestId}`);
      if (response.ok) {
        const submissions = await response.json();
        // Filter out test runs and enrich with problem titles and points
        const finalSubmissions = submissions
          .filter((s: any) => !s.isTestRun)
          .map((s: any) => {
            const problem = contest?.problems?.find(p => p.id === s.problem.id);
            return {
              ...s,
              problemTitle: problem?.title || 'Unknown Problem',
              problemPoints: problem?.points || 100
            };
          });
        setUserSubmissions(finalSubmissions);
      }
    } catch (err) {
      console.error('Error loading user submissions:', err);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  const checkJoinStatus = async (contestId: number, userId: number) => {
    try {
      const response = await apiFetch(`/contests/${contestId}/participants/${userId}`);
      if (response.ok) {
        const joined = await response.json();
        setHasJoined(joined);
      }
    } catch (err) {
      console.error('Error checking join status:', err);
    }
  };
  
  const handleJoinContest = async () => {
    if (!user || !contest) {
      setError('Please login to join the contest');
      return;
    }

    setJoining(true);
    setError('');

    try {
      await contestApi.joinContest(user.username, contest.id);

      // Update the store to mark this contest as joined
      joinContest(contest.id);

      // Update join status
      setHasJoined(true);

      // Refresh leaderboard after joining
      loadLeaderboard(contest.id);
    } catch (err: any) {
      console.error('Join contest error:', err);
      setError((typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) || err.message || 'Failed to join contest');
    } finally {
      setJoining(false);
    }
  };
  
  const getContestStatus = () => {
    if (!contest) return { text: 'Loading', color: 'gray' };
    
    const now = new Date();
    const start = new Date(contest.startTime);
    const end = new Date(contest.endTime);
    
    if (now < start) return { text: 'Upcoming', color: 'blue' };
    if (now > end) return { text: 'Ended', color: 'gray' };
    return { text: 'Active', color: 'green' };
  };
  
  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString();
  };
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="motion-safe:animate-pulse text-center">
          <Trophy className="h-12 w-12 text-brand mb-4 mx-auto" />
          <div className="text-muted">Loading contest...</div>
        </div>
      </div>
    );
  }
  
  if (error || !contest) {
    return (
      <div className="bg-danger-soft border border-danger-line rounded-lg p-6">
        <h3 className="text-danger font-semibold mb-2">Error</h3>
        <p className="text-danger">{error || 'Contest not found'}</p>
      </div>
    );
  }
  
  const status = getContestStatus();
  
  return (
    <div className="space-y-6">
      {/* Contest Header */}
      <div className="panel p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-ink mb-2">{contest.title}</h1>
            <p className="text-body">{contest.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {status.color === 'green' && !hasJoined && user && (
              <button
                onClick={handleJoinContest}
                disabled={joining}
                className="button-primary"
              >
                {joining ? 'Joining...' : 'Join Contest'}
              </button>
            )}
            {hasJoined && status.color === 'green' && (
              <span className="px-4 py-2 bg-brand-soft border border-brand-line text-brand font-medium rounded-lg">
                ✓ Joined
              </span>
            )}
            <span className={`px-4 py-2 rounded-full text-sm font-medium ${
              status.color === 'green' ? 'bg-positive-soft border border-positive-line text-positive' :
              status.color === 'blue' ? 'bg-brand-soft border border-brand-line text-brand' :
              'bg-inset border border-line text-body'
            }`}>
              {status.text}
            </span>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4" />
            <span>Start: {formatDateTime(contest.startTime)}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4" />
            <span>End: {formatDateTime(contest.endTime)}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Target className="h-4 w-4" />
            <span>{contest.problems?.length || 0} Problems</span>
          </div>
          <div className="flex items-center space-x-2">
            <Users className="h-4 w-4" />
            <span>{leaderboard.length} Participants</span>
          </div>
        </div>
      </div>
      
      {/* Tabs */}
      <div className="panel overflow-hidden">
        <div className="border-b border-line">
          <div className="flex flex-wrap">
            <button
              onClick={() => setActiveTab('problems')}
              aria-pressed={activeTab === 'problems'}
              className={`px-3 py-3 text-sm font-semibold border-b-2 sm:px-6 transition-colors ${
                activeTab === 'problems'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-body'
              }`}
            >
              <Code2 className="inline h-4 w-4 mr-2" />
              Problems
            </button>
            <button
              onClick={() => setActiveTab('leaderboard')}
              aria-pressed={activeTab === 'leaderboard'}
              className={`px-3 py-3 text-sm font-semibold border-b-2 sm:px-6 transition-colors ${
                activeTab === 'leaderboard'
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted hover:text-body'
              }`}
            >
              <Trophy className="inline h-4 w-4 mr-2" />
              Leaderboard
            </button>
            {user && hasJoined && (
              <button
                onClick={() => setActiveTab('submissions')}
                aria-pressed={activeTab === 'submissions'}
                className={`px-3 py-3 text-sm font-semibold border-b-2 sm:px-6 transition-colors ${
                  activeTab === 'submissions'
                    ? 'border-brand text-brand'
                    : 'border-transparent text-muted hover:text-body'
                }`}
              >
                <FileText className="inline h-4 w-4 mr-2" />
                Your Submissions
              </button>
            )}
          </div>
        </div>
        
        {/* Tab Content */}
        <div key={activeTab} className="reveal p-4 sm:p-6">
          {activeTab === 'problems' ? (
            <div className="space-y-4">
              {contest.problems && contest.problems.length > 0 ? (
                contest.problems.map((problem, index) => (
                  <div key={problem.id} className="bg-inset border border-line rounded-lg p-4 hover:bg-inset hover:border-line transition-colors">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-muted font-mono text-sm">#{index + 1}</span>
                        <h3 className="text-lg font-semibold text-ink">{problem.title}</h3>
                        <span className="px-3 py-1 bg-caution-soft border border-caution-line text-caution text-sm font-medium rounded-full">
                          {problem.points} pts
                        </span>
                      </div>
                      <Link
                        to={`/problem/${problem.id}`}
                        className="button-secondary"
                      >
                        <span>Solve</span>
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted text-center py-8">No problems available for this contest.</p>
              )}
            </div>
          ) : activeTab === 'leaderboard' ? (
            <div className="space-y-4">
              {/* Leaderboard */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-line">
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                        Rank
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                        Username
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                        Problems Solved
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                        Score
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {leaderboard.length > 0 ? (
                      leaderboard.map((entry, index) => (
                        <tr key={index} className="hover:bg-inset">
                          <td className="px-4 py-3">
                            <div className="flex items-center">
                              {index < 3 ? (
                                <Medal className={`h-5 w-5 mr-2 ${
                                  index === 0 ? 'text-caution' :
                                  index === 1 ? 'text-muted' :
                                  'text-caution'
                                }`} />
                              ) : null}
                              <span className="font-medium text-ink">#{index + 1}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`font-medium ${
                              entry.username === user?.username ? 'text-brand' : 'text-body'
                            }`}>
                              {entry.username}
                              {entry.username === user?.username && ' (You)'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-body">{entry.problemsSolved}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-semibold text-ink">{entry.score}</span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-muted">
                          No submissions yet. Be the first to solve a problem!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'submissions' ? (
            <div className="space-y-4">
              {loadingSubmissions ? (
                <div className="text-center py-8">
                  <div className="motion-safe:animate-pulse text-muted">Loading submissions...</div>
                </div>
              ) : userSubmissions.length > 0 ? (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-line">
                          <th className="px-4 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                            Problem
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                            Language
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                            Score
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                            Test Cases
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                            Submitted
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-muted uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {userSubmissions.map((submission) => (
                          <tr key={submission.id} className="hover:bg-inset">
                            <td className="px-4 py-3">
                              <span className="font-medium text-ink">{submission.problemTitle}</span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="px-2 py-1 bg-inset text-body text-xs font-medium rounded border border-line">
                                {submission.language}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center">
                                {submission.status === 'ACCEPTED' ? (
                                  <CheckCircle className="h-4 w-4 text-positive mr-1" />
                                ) : submission.status === 'WRONG_ANSWER' ? (
                                  <XCircle className="h-4 w-4 text-danger mr-1" />
                                ) : (
                                  <AlertCircle className="h-4 w-4 text-caution mr-1" />
                                )}
                                <span className={`text-sm ${
                                  submission.status === 'ACCEPTED' ? 'text-positive' :
                                  submission.status === 'WRONG_ANSWER' ? 'text-danger' :
                                  'text-caution'
                                }`}>
                                  {submission.status.replace(/_/g, ' ')}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-semibold text-ink">
                                {submission.score}/{submission.problemPoints}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-body">
                                {submission.testCasesPassed}/{submission.totalTestCases}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm text-muted">
                                {new Date(submission.submittedAt).toLocaleString()}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <button
                                onClick={() => setSelectedSubmission(submission)}
                                className="text-brand hover:text-brand text-sm font-medium"
                              >
                                View Code
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Code Modal */}
                  {selectedSubmission && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4">
                      <div className="panel max-h-[80vh] w-full max-w-4xl overflow-y-auto p-5 sm:p-6">
                        <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <h3 className="text-lg font-semibold text-ink">
                              Submission Details
                            </h3>
                            <p className="text-sm text-muted">
                              {selectedSubmission.problemTitle} - {selectedSubmission.language}
                            </p>
                          </div>
                          <button
                            onClick={() => setSelectedSubmission(null)}
                            aria-label="Close submission details" className="text-muted hover:text-body"
                          >
                            <XCircle className="h-6 w-6" />
                          </button>
                        </div>

                        <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
                          <span className={`flex items-center ${
                            selectedSubmission.status === 'ACCEPTED' ? 'text-positive' :
                            selectedSubmission.status === 'WRONG_ANSWER' ? 'text-danger' :
                            'text-caution'
                          }`}>
                            {selectedSubmission.status === 'ACCEPTED' ? (
                              <CheckCircle className="h-4 w-4 mr-1" />
                            ) : selectedSubmission.status === 'WRONG_ANSWER' ? (
                              <XCircle className="h-4 w-4 mr-1" />
                            ) : (
                              <AlertCircle className="h-4 w-4 mr-1" />
                            )}
                            {selectedSubmission.status.replace(/_/g, ' ')}
                          </span>
                          <span className="text-body">
                            Score: {selectedSubmission.score}/{selectedSubmission.problemPoints}
                          </span>
                          <span className="text-body">
                            Test Cases: {selectedSubmission.testCasesPassed}/{selectedSubmission.totalTestCases}
                          </span>
                          {selectedSubmission.executionTime && (
                            <span className="text-body">
                              Time: {selectedSubmission.executionTime}ms
                            </span>
                          )}
                        </div>

                        <div className="bg-inset border border-line rounded-lg p-4 overflow-x-auto">
                          <pre className="text-sm text-body font-mono">
                            <code>{selectedSubmission.code}</code>
                          </pre>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8 text-muted">
                  You haven't made any submissions for this contest yet.
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}