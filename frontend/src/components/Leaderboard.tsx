import { apiFetch } from '../services/api';
import { useState, useEffect } from 'react';
import { Trophy, Medal, Award, User } from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  fullName: string;
  score: number;
  problemsSolved: number;
  lastSubmission?: string;
}

interface LeaderboardProps {
  contestId: number;
}

export default function Leaderboard({ contestId }: LeaderboardProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
    // Poll leaderboard every 20 seconds
    const interval = setInterval(loadLeaderboard, 20000);
    return () => clearInterval(interval);
  }, [contestId]);

  const loadLeaderboard = async () => {
    try {
      const response = await apiFetch(`/contests/${contestId}/leaderboard`);
      if (response.ok) {
        const data = await response.json();
        setEntries(data);
      }
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-400" />;
      case 2:
        return <Medal className="h-6 w-6 text-slate-400" />;
      case 3:
        return <Award className="h-6 w-6 text-orange-500" />;
      default:
        return <span className="text-slate-400 font-semibold text-lg">{rank}</span>;
    }
  };

  const getRankClass = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/30 shadow-lg';
      case 2:
        return 'bg-gradient-to-r from-slate-700/50 to-slate-600/50 border-slate-500/30 shadow-md';
      case 3:
        return 'bg-gradient-to-r from-orange-500/20 to-yellow-600/20 border-orange-500/30 shadow-md';
      default:
        return 'bg-slate-700/30 border-slate-600/50 hover:bg-slate-700/50 hover:border-slate-600';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <Trophy className="h-12 w-12 text-purple-500 mb-4 mx-auto animate-pulse" />
          <div className="text-slate-300">Loading leaderboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-xl p-6">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <div className="p-2 bg-yellow-500/20 rounded-lg">
          <Trophy className="h-6 w-6 text-yellow-400" />
        </div>
        Contest Leaderboard
      </h2>

      <div className="space-y-3">
        <div className="grid grid-cols-12 gap-4 px-4 py-3 text-sm font-medium text-slate-400 border-b border-slate-700">
          <div className="col-span-1">Rank</div>
          <div className="col-span-3">Participant</div>
          <div className="col-span-2 text-center">Problems</div>
          <div className="col-span-2 text-center">Score</div>
          <div className="col-span-4 text-right">Last Submission</div>
        </div>

        {entries.length === 0 ? (
          <div className="text-center py-12">
            <Trophy className="h-16 w-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">No submissions yet. Be the first to solve a problem!</p>
          </div>
        ) : (
          entries.map((entry) => (
            <div
              key={entry.userId}
              className={`grid grid-cols-12 gap-4 px-4 py-4 rounded-xl border transition-all ${getRankClass(entry.rank)}`}
            >
              <div className="col-span-1 flex items-center justify-center">
                {getRankIcon(entry.rank)}
              </div>
              <div className="col-span-3 flex items-center gap-2">
                <div className="p-2 bg-slate-600/50 rounded-lg">
                  <User className="h-4 w-4 text-slate-300" />
                </div>
                <div className="font-semibold text-white">
                  {entry.username}
                </div>
              </div>
              <div className="col-span-2 text-center flex items-center justify-center">
                <span className="px-3 py-1 bg-slate-600/50 rounded-lg text-slate-200 font-medium">
                  {entry.problemsSolved}
                </span>
              </div>
              <div className="col-span-2 text-center flex items-center justify-center">
                <span className="px-3 py-1 bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30 rounded-lg font-bold text-white">
                  {entry.score}
                </span>
              </div>
              <div className="col-span-4 text-right flex items-center justify-end text-sm text-slate-400">
                {entry.lastSubmission || 'No submissions'}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}