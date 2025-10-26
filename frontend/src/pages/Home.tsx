import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Trophy, Code, Calendar, Zap, TrendingUp, ArrowRight, Clock, Users, Target, Award, Star, Flame } from "lucide-react"
import { useEffect, useState } from 'react';
import { contestApi } from '../services/api';
import { useStore } from '../store/useStore';

const Home = ({ user }: { user: any }) => {
  const [activeContestsList, setActiveContestsList] = useState<any[]>([]);
  const [upcomingContests, setUpcomingContests] = useState<any[]>([]);
  const [joiningContest, setJoiningContest] = useState<number | null>(null);
  const [joinedStatus, setJoinedStatus] = useState<{ [key: number]: boolean }>({});
  const [currentUserData, setCurrentUserData] = useState<any>(user);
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
      const response = await fetch(`http://localhost:8080/api/users/${user.id}`);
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
            const response = await fetch(`http://localhost:8080/api/contests/${contest.id}/participants/${user.id}`);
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
    {
      icon: Trophy,
      label: "Total Score",
      value: currentUserData?.score || 0,
      bgColor: "bg-gradient-to-br from-yellow-500/20 to-orange-500/20",
      iconColor: "text-yellow-400",
      borderColor: "border-yellow-500/30"
    },
    {
      icon: Target,
      label: "Problems Solved",
      value: currentUserData?.problemsSolved || 0,
      bgColor: "bg-gradient-to-br from-green-500/20 to-emerald-500/20",
      iconColor: "text-green-400",
      borderColor: "border-green-500/30"
    },
    {
      icon: Zap,
      label: "Active Contests",
      value: activeContestsList.length,
      bgColor: "bg-gradient-to-br from-blue-500/20 to-cyan-500/20",
      iconColor: "text-blue-400",
      borderColor: "border-blue-500/30"
    }
  ];

  const successRate = currentUserData?.problemsSolved > 0 
    ? Math.round((currentUserData.problemsSolved / (currentUserData.problemsAttempted || currentUserData.problemsSolved)) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-green-600 to-yellow-600 rounded-2xl p-8 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Welcome back, {user?.username || 'Coder'}! 👋
            </h1>
            <p className="text-blue-100 text-lg">
              {activeContestsList.length > 0 
                ? `${activeContestsList.length} active contest${activeContestsList.length > 1 ? 's' : ''} waiting for you`
                : "Ready to solve some coding challenges?"}
            </p>
          </div>
          <TrendingUp className="hidden md:block h-20 w-20 text-white/30" />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className={`${stat.bgColor} border ${stat.borderColor} rounded-xl p-6 hover:shadow-lg transition-all hover:scale-105 bg-slate-800`}
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-slate-700/50 rounded-lg">
                <stat.icon className={`h-8 w-8 ${stat.iconColor}`} />
              </div>
              <div>
                <div className="text-3xl font-bold text-white">{stat.value}</div>
                <div className="text-sm text-slate-300 font-medium">{stat.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Active Contests */}
        <div className="lg:col-span-2">
          <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Flame className="h-6 w-6 text-orange-500" />
                Active Contests
              </h2>
              {activeContestsList.length > 0 && (
                <span className="px-3 py-1 bg-green-500/20 text-green-400 text-sm font-semibold rounded-full border border-green-500/30">
                  {activeContestsList.length} Live
                </span>
              )}
            </div>
            
            <div className="space-y-4">
              {activeContestsList.length > 0 ? (
                activeContestsList.map((contest) => (
                  <div
                    key={contest.id}
                    className="bg-slate-700/50 border-2 border-slate-600 rounded-lg p-5 hover:border-blue-500 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <h3 className="font-bold text-white text-lg mb-2">
                          {contest.title}
                        </h3>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-slate-300">
                            <Clock className="h-4 w-4" />
                            <span>Ends: {new Date(contest.endTime).toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-300">
                            <Code className="h-4 w-4" />
                            <span>{contest.problems?.length || 0} problems available</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full shrink-0">
                        <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-xs text-green-400 font-semibold">LIVE</span>
                      </div>
                    </div>
                    
                    {joinedStatus[contest.id] ? (
                      <Link
                        to={`/contest/${contest.id}`}
                        className="block w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all text-center"
                      >
                        View Contest →
                      </Link>
                    ) : (
                      <button
                        onClick={() => handleJoinContest(contest.id)}
                        disabled={joiningContest === contest.id || !user}
                        className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {joiningContest === contest.id ? 'Joining...' : 'Join Contest'}
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <Zap className="h-16 w-16 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400 text-lg mb-4">No active contests right now</p>
                  <Link
                    to="/contests"
                    className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all"
                  >
                    Browse All Contests →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Upcoming Contests */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-400" />
              Upcoming Contests
            </h2>
            
            <div className="space-y-3">
              {upcomingContests.length > 0 ? (
                <>
                  {upcomingContests.map((contest) => (
                    <Link
                      key={contest.id}
                      to={`/contest/${contest.id}`}
                      className="block p-4 bg-slate-700/50 rounded-lg border border-slate-600 hover:border-purple-500 hover:shadow-lg transition-all"
                    >
                      <div className="font-semibold text-white text-sm mb-2">
                        {contest.title}
                      </div>
                      <div className="text-xs text-slate-400 space-y-1">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(contest.startTime).toLocaleString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Code className="h-3 w-3" />
                          {contest.problems?.length || 0} problems
                        </div>
                      </div>
                    </Link>
                  ))}
                  
                  <Link
                    to="/contests"
                    className="block w-full p-3 bg-slate-700/30 hover:bg-slate-700/50 border border-slate-600 hover:border-slate-500 rounded-lg transition-all text-center"
                  >
                    <span className="text-sm font-semibold text-slate-300">
                      View All Contests →
                    </span>
                  </Link>
                </>
              ) : (
                <div className="text-center py-6">
                  <Calendar className="h-10 w-10 text-slate-600 mx-auto mb-2" />
                  <p className="text-slate-400 text-sm">No upcoming contests</p>
                </div>
              )}
            </div>
          </div>

          {/* Progress Stats */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-400" />
              Your Progress
            </h2>
            
            <div className="space-y-4">
              <div className="p-4 bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-lg">
                <div className="text-xs text-slate-400 mb-1 font-medium uppercase">Success Rate</div>
                <div className="text-3xl font-bold text-white mb-3">{successRate}%</div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500" 
                    style={{width: `${successRate}%`}}
                  ></div>
                </div>
              </div>
              
              <div className="p-4 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-lg">
                <div className="text-xs text-slate-400 mb-1 font-medium uppercase">Global Rank</div>
                <div className="text-3xl font-bold text-white">#1</div>
              </div>
              
              <div className="p-4 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-lg">
                <div className="text-xs text-slate-400 mb-1 font-medium uppercase">Contests Joined</div>
                <div className="text-3xl font-bold text-white">0</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;