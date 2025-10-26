import { Link, useLocation } from 'react-router-dom';
import { User, Trophy, Sparkles, Code2 } from 'lucide-react';
import { useStore } from '../store/useStore';

export function Header() {
  const { user } = useStore();
  const location = useLocation();
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };
  
  return (
    <header className="bg-black/95 backdrop-blur-xl border-b border-zinc-800/50 text-white shadow-2xl sticky top-0 z-50">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-cyan-600 rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity"></div>
              <div className="relative w-12 h-12 bg-gradient-to-br from-violet-500 via-purple-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg">
                <Code2 className="h-6 w-6 text-white" strokeWidth={2.5} />
              </div>
            </div>
            <div className="ml-2">
              <span className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                Shodh-a-Code
              </span>
              <div className="text-xs text-zinc-500 font-medium tracking-wide">Master Competitive Programming</div>
            </div>
          </Link>
          
          <nav className="flex items-center space-x-4">
            <Link 
              to="/contests" 
              className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl font-medium transition-all ${
                isActive('/contests')
                  ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/20'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent hover:border-zinc-800'
              }`}
            >
              <Trophy className="h-4 w-4" />
              <span>Contests</span>
            </Link>
            
            {user ? (
              <div className="flex items-center space-x-3 px-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-cyan-600 rounded-full blur opacity-50"></div>
                  <div className="relative bg-gradient-to-br from-violet-500 to-cyan-500 p-2 rounded-full">
                    <User className="h-3.5 w-3.5 text-white" />
                  </div>
                </div>
                <span className="font-semibold text-white">
                  {user.username}
                </span>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  to="/login" 
                  className="text-zinc-400 hover:text-white transition-colors font-medium px-4 py-2 rounded-xl hover:bg-zinc-900"
                >
                  Login
                </Link>
                <Link 
                  to="/login" 
                  className="relative group px-6 py-2.5 rounded-xl font-semibold transition-all overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-purple-600 to-cyan-600 transition-transform group-hover:scale-105"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-purple-600 to-cyan-600 blur-lg opacity-50 group-hover:opacity-75 transition-opacity"></div>
                  <span className="relative text-white flex items-center space-x-2">
                    <span>Get Started</span>
                    <Sparkles className="h-4 w-4" />
                  </span>
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}