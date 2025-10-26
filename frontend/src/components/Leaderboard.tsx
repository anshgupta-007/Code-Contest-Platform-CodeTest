import { apiFetch } from '../services/api';
import { useState, useEffect } from 'react';
import { Trophy, Medal, Award } from 'lucide-react';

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
        return <Trophy className="size-4 text-caution" />;
      case 2:
        return <Medal className="size-4 text-muted" />;
      case 3:
        return <Award className="size-4 text-caution" />;
      default:
        return null;
    }
  };

  if (loading) {
    return <p role="status" className="panel p-8 text-center text-sm text-muted">Loading leaderboard…</p>;
  }

  return (
    <section className="panel reveal min-w-0 p-4 sm:p-6" aria-labelledby="contest-standings">
      <h2 id="contest-standings" className="mb-4 flex items-center gap-2 text-xl font-bold tracking-tight">
        <Trophy className="size-5 text-caution" aria-hidden="true" /> Contest leaderboard
      </h2>

      {entries.length === 0 ? (
        <p className="rounded-lg bg-inset p-6 text-center text-sm text-muted">No submissions yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table aria-label="Contest standings" className="w-full min-w-[34rem] text-left text-sm">
            <thead className="border-b border-line text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-3 py-3">Rank</th>
                <th scope="col" className="px-3 py-3">Participant</th>
                <th scope="col" className="px-3 py-3 text-right">Problems</th>
                <th scope="col" className="px-3 py-3 text-right">Score</th>
                <th scope="col" className="px-3 py-3 text-right">Last submission</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {entries.map((entry) => (
                <tr key={entry.userId} className="hover:bg-inset">
                  <td className="px-3 py-3"><span className="flex items-center gap-2 tabular-nums">
                    {entry.rank <= 3 && <span aria-hidden="true">{getRankIcon(entry.rank)}</span>}
                    {entry.rank}
                  </span></td>
                  <th scope="row" className="px-3 py-3 font-semibold">{entry.username}</th>
                  <td className="px-3 py-3 text-right tabular-nums">{entry.problemsSolved}</td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{entry.score}</td>
                  <td className="px-3 py-3 text-right text-muted">{entry.lastSubmission || 'No submissions'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
