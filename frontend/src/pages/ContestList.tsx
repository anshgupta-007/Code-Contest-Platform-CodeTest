import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, ArrowRight, Trophy } from 'lucide-react';
import { contestApi } from '../services/api';
import type { Contest } from '../types';

export default function ContestList() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  useEffect(() => {
    loadContests();
  }, []);
  
  const loadContests = async () => {
    try {
      const data = await contestApi.getAll();
      setContests(data);
    } catch (err: any) {
      console.error('Error loading contests:', err);
      if (err.code === 'ERR_NETWORK') {
        setError('Cannot connect to the CodeTest server. Please try again shortly.');
      } else if (err.response?.status === 404) {
        setError('Contests endpoint not found');
      } else {
        setError(`Failed to load contests: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };
  
  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString();
  };
  
  const getContestStatus = (contest: Contest) => {
    const now = new Date();
    const start = new Date(contest.startTime);
    const end = new Date(contest.endTime);
    
    if (now < start) return { 
      text: 'Upcoming', 
      color: 'bg-brand-soft border-brand-line text-brand'
    };
    if (now > end) return { 
      text: 'Ended', 
      color: 'bg-inset border-line text-muted'
    };
    return { 
      text: 'Active', 
      color: 'bg-positive-soft border-positive-line text-positive'
    };
  };
  
  return (
    <div className="space-y-6">
      <section className="panel flex items-center gap-4 p-5 sm:gap-5 sm:p-8">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand sm:size-14">
          <Trophy className="size-6" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">Programming contests</h1>
          <p className="mt-1.5 text-sm text-muted sm:text-base">Join a contest, solve problems, and compare scores.</p>
        </div>
      </section>

      {loading && <p role="status" className="panel p-8 text-center text-sm text-muted">Loading contests…</p>}
      {!loading && error && (
        <div role="alert" className="rounded-xl border border-danger-line bg-danger-soft p-5 text-danger">
          <h2 className="font-semibold">Could not load contests</h2>
          <p className="mt-1 text-sm">{error}</p>
          <button type="button" onClick={() => {
            setError('');
            setLoading(true);
            void loadContests();
          }} className="button-secondary mt-4">Try again</button>
        </div>
      )}
      {!loading && !error && (contests.length ? (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {contests.map((contest, index) => {
            const status = getContestStatus(contest);
            return (
              <li key={contest.id} className="reveal" style={{ animationDelay: `${Math.min(index, 5) * 35}ms` }}>
                <Link to={`/contest/${contest.id}`} className="panel interactive-card group flex h-full flex-col p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-semibold leading-snug group-hover:text-brand">{contest.title}</h2>
                    <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${status.color}`}>
                      {status.text}
                    </span>
                  </div>
                  <p className="mb-5 mt-2 flex-1 text-sm leading-relaxed text-muted">{contest.description}</p>
                  <dl className="space-y-2 border-t border-line py-4 text-xs text-muted">
                    <div className="flex items-center gap-2">
                      <Calendar className="size-4 shrink-0" aria-hidden="true" />
                      <dt className="font-semibold">Starts</dt><dd>{formatDateTime(contest.startTime)}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="size-4 shrink-0" aria-hidden="true" />
                      <dt className="font-semibold">Ends</dt><dd>{formatDateTime(contest.endTime)}</dd>
                    </div>
                  </dl>
                  <span className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-brand">
                    View contest <ArrowRight className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : <p className="panel p-8 text-center text-sm text-muted">No contests available at the moment.</p>)}
    </div>
  );
}
