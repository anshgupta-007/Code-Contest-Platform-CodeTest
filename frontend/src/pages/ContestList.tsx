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
        setError('Cannot connect to server. Please make sure the backend is running on http://localhost:8080');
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
      bgColor: 'bg-blue-500/20 border-blue-500/30 text-blue-400'
    };
    if (now > end) return { 
      text: 'Ended', 
      bgColor: 'bg-slate-700 border-slate-600 text-slate-300'
    };
    return { 
      text: 'Active', 
      bgColor: 'bg-green-500/20 border-green-500/30 text-green-400 animate-pulse'
    };
  };
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <Trophy className="h-12 w-12 text-purple-500 mb-4 mx-auto animate-pulse" />
          <div className="text-slate-300">Loading contests...</div>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="container mx-auto px-6 py-12">
        <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-6">
          <h3 className="text-red-400 font-semibold mb-2">Error Loading Contests</h3>
          <p className="text-red-300">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto px-6 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Programming Contests
        </h1>
        <p className="text-xl text-slate-300">Compete, Learn, and Win Amazing Prizes!</p>
      </div>
      
      <div className="grid gap-6">
        {contests.map((contest) => {
          const status = getContestStatus(contest);
          return (
            <Link
              key={contest.id}
              to={`/contest/${contest.id}`}
              className="group bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all hover:border-purple-500 transform hover:-translate-y-1"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex-1">
                  <h2 className="text-2xl font-semibold text-white mb-2 group-hover:text-purple-400 transition-colors">
                    {contest.title}
                  </h2>
                  <p className="text-slate-300">
                    {contest.description}
                  </p>
                </div>
                <div className="ml-4">
                  <span className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${status.bgColor}`}>
                    {status.text}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-6 text-sm text-slate-400">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDateTime(contest.startTime)}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4" />
                    <span>{formatDateTime(contest.endTime)}</span>
                  </div>
                </div>
                <div className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-medium transition-all">
                  View Contest
                  <ArrowRight className="inline ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          );
        })}
        
        {contests.length === 0 && (
          <div className="text-center py-12">
            <Trophy className="h-16 w-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">No contests available at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}