import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Trophy, Code2, Calendar, Zap, Clock, Target, ArrowRight } from "lucide-react"
import { useEffect, useState } from 'react';
import { apiFetch, contestApi } from '../services/api';
import { useStore } from '../store/useStore';
import type { Contest, User } from '../types';

const Home = ({ user }: { user: User | null }) => {
  const [activeContestsList, setActiveContestsList] = useState<Contest[]>([]);
  const [upcomingContests, setUpcomingContests] = useState<Contest[]>([]);
  const [joiningContest, setJoiningContest] = useState<number | null>(null);
  const [joinedStatus, setJoinedStatus] = useState<{ [key: number]: boolean }>({});
  const [currentUserData, setCurrentUserData] = useState(user);
  const navigate = useNavigate();
  const location = useLocation();
  const { joinContest } = useStore();

  useEffect(() => {
    loadDashboardData();
    if (user) {
      fetchLatestUserData();
    }
  }, [user]);

  useEffect(() => {
    if (user && location.pathname === '/') {
      fetchLatestUserData();
    }
  }, [location, user]);

  useEffect(() => {
    const handleFocus = () => {
      if (user) {
        fetchLatestUserData();
        loadDashboardData();
      }
    };

    window.addEventListener('focus', handleFocus);

    const handleVisibilityChange = () => {
      if (!document.hidden && user) {
        fetchLatestUserData();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user]);
  
  const fetchLatestUserData = async () => {
    if (!user?.id) return;

    try {
      const response = await apiFetch(`/users/${user.id}`);
      if (response.ok) {
        const updatedUser = await response.json();
        setCurrentUserData(updatedUser);
      }
    } catch (err) {
      console.error('Error fetching updated user data:', err);
    }
  };

  const loadDashboardData = async () => {
    try {
      const contests = await contestApi.getAll();
      const now = new Date();

      const active = contests.filter(c => {
        const start = new Date(c.startTime);
        const end = new Date(c.endTime);
        return now >= start && now <= end;
      });
      setActiveContestsList(active);

      const upcoming = contests
        .filter(c => new Date(c.startTime) > now)
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
        .slice(0, 3);
      setUpcomingContests(upcoming);

      if (user && active.length > 0) {
        const statusMap: { [key: number]: boolean } = {};
        for (const contest of active) {
          try {
            const response = await apiFetch(`/contests/${contest.id}/participants/${user.id}`);
            if (response.ok) {
              const joined = await response.json();
              statusMap[contest.id] = joined;
            }
          } catch (err) {
            console.error(`Error checking join status for contest ${contest.id}:`, err);
            statusMap[contest.id] = false;
          }
        }
        setJoinedStatus(statusMap);
      }

    } catch (err) {
      console.error('Error loading dashboard data:', err);
    }
  };

  const handleJoinContest = async (contestId: number) => {
    if (!user) {
      alert('Please login to join the contest');
      return;
    }

    setJoiningContest(contestId);
    
    try {
      await contestApi.joinContest(user.username, contestId);
      joinContest(contestId);
      navigate(`/contest/${contestId}`);
    } catch (err) {
      console.error('Failed to join contest:', err);
      alert('Failed to join contest. Please try again.');
    } finally {
      setJoiningContest(null);
    }
  };

  const stats = [
    { icon: Trophy, label: 'Total score', value: currentUserData?.score ?? 0 },
    { icon: Target, label: 'Problems solved', value: currentUserData?.problemsSolved ?? 0 },
    { icon: Zap, label: 'Active contests', value: activeContestsList.length },
  ];

  return (
    <div className="space-y-6">
      <section className="blueprint relative overflow-hidden rounded-2xl p-6 text-white sm:p-9 lg:p-11">
        <div className="relative z-10 max-w-xl">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-indigo-200">Contest dashboard</p>
          <h1 className="mt-3 break-words text-3xl font-bold tracking-tight sm:text-5xl">
            Welcome, {user?.guestToken ? 'guest' : user?.username || 'coder'}.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
            {activeContestsList.length > 0
              ? `${activeContestsList.length} active contest${activeContestsList.length === 1 ? ' is' : 's are'} open for submissions.`
              : 'Browse the contest schedule to find your next challenge.'}
          </p>
          <Link to="/contests" className="button-secondary mt-6">
            Browse contests <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <Code2 className="absolute right-[8%] top-1/2 hidden size-36 -translate-y-1/2 text-indigo-200/25 lg:block" strokeWidth={1} aria-hidden="true" />
      </section>

      <dl className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className="panel flex items-center gap-4 p-4 sm:p-5">
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><Icon className="size-5" aria-hidden="true" /></span>
            <div>
              <dt className="text-sm font-medium text-muted">{label}</dt>
              <dd className="text-2xl font-bold tabular-nums tracking-tight">{value}</dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="panel p-5 sm:p-6" aria-labelledby="active-contests">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="active-contests" className="text-xl font-bold tracking-tight">Active contests</h2>
            {activeContestsList.length > 0 && (
              <span className="rounded-full border border-positive-line bg-positive-soft px-2.5 py-1 text-xs font-semibold text-positive">
                {activeContestsList.length} open
              </span>
            )}
          </div>
          {activeContestsList.length ? (
            <ul className="divide-y divide-line">
              {activeContestsList.map((contest) => (
                <li key={contest.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <h3 className="break-words font-semibold">{contest.title}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                      <Clock className="size-4 shrink-0" aria-hidden="true" />
                      Ends {new Date(contest.endTime).toLocaleString()}
                    </p>
                  </div>
                  {joinedStatus[contest.id] ? (
                    <Link to={`/contest/${contest.id}`} className="button-secondary">
                      View contest <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  ) : (
                    <button type="button" onClick={() => handleJoinContest(contest.id)}
                      disabled={joiningContest === contest.id || !user} className="button-primary">
                      {joiningContest === contest.id ? 'Joining…' : 'Join contest'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : <p className="py-5 text-sm text-muted">No active contests right now.</p>}
        </section>

        <section className="panel p-5 sm:p-6" aria-labelledby="upcoming-contests">
          <h2 id="upcoming-contests" className="mb-4 flex items-center gap-2 text-xl font-bold tracking-tight">
            <Calendar className="size-5 text-brand" aria-hidden="true" /> Upcoming contests
          </h2>
          {upcomingContests.length ? (
            <ul className="space-y-2">
              {upcomingContests.map((contest) => (
                <li key={contest.id}>
                  <Link to={`/contest/${contest.id}`} className="interactive-card block rounded-lg border border-line bg-inset p-3.5">
                    <span className="font-semibold">{contest.title}</span>
                    <span className="mt-1 block text-xs text-muted">{new Date(contest.startTime).toLocaleString()}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">No upcoming contests.</p>}
        </section>
      </div>
    </div>
  );
};

export default Home;
