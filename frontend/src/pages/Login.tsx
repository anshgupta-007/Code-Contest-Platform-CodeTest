import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PUBLIC_DEMO, userApi } from '../services/api';
import { User, Mail, UserCircle, Sparkles } from 'lucide-react';

interface LoginProps {
  setUser: (user: any) => void;
}

export default function Login({ setUser }: LoginProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  
  const startGuestSession = async () => {
    setLoading(true);
    setError('');
    try {
      const guest = await userApi.createGuest();
      localStorage.setItem('user', JSON.stringify(guest));
      setUser(guest);
      navigate('/');
    } catch {
      setError('Could not start a guest session. Please try again shortly.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      if (isRegister) {
        // For registration, send fullName along with username and email
        const user = await userApi.register(username, email, fullName);
        // Store user in localStorage and state
        localStorage.setItem('user', JSON.stringify(user));
        setUser(user);
        navigate('/');
      } else {
        // For login, check if user exists
        const user = await userApi.checkUser(username);
        // Store user in localStorage and state
        localStorage.setItem('user', JSON.stringify(user));
        setUser(user);
        navigate('/');
      }
    } catch (err: any) {
      if (err.response?.status === 404) {
        setError('User not found. Please register first.');
      } else if (err.response?.data) {
        setError(err.response.data);
      } else if (err.code === 'ERR_NETWORK') {
        setError('Cannot connect to server. Please make sure the backend is running.');
      } else {
        setError('An error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-md w-full relative z-10">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl mb-4 shadow-2xl transform rotate-3 hover:rotate-6 transition-transform">
            <Sparkles className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            CodeTest
          </h1>
          <p className="text-slate-400 mt-2">Real-time Coding Contest Platform</p>
        </div>

        {PUBLIC_DEMO ? (
          <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-3">Try CodeTest</h2>
            <p className="text-slate-300 mb-6">Join a demo contest and test your solutions with a temporary guest session.</p>
            {error && <p role="alert" className="text-red-400 mb-4">{error}</p>}
            <button type="button" onClick={startGuestSession} disabled={loading}
              className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-semibold disabled:opacity-50">
              {loading ? 'Starting session…' : 'Continue as guest'}
            </button>
          </div>
        ) : (
          <>
        <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name Field - Only for Registration */}
            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  <UserCircle className="inline h-4 w-4 mr-1" />
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 text-white rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 transition-all placeholder-slate-400"
                  placeholder="Enter your full name"
                  required={isRegister}
                />
              </div>
            )}

            {/* Username Field */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                <User className="inline h-4 w-4 mr-1" />
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 text-white rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 transition-all placeholder-slate-400"
                placeholder="Enter your username"
                required
              />
            </div>
            
            {/* Email Field - Only for Registration */}
            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  <Mail className="inline h-4 w-4 mr-1" />
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 text-white rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 transition-all placeholder-slate-400"
                  placeholder="Enter your email"
                  required={isRegister}
                />
              </div>
            )}
            
            {/* Error Message */}
            {error && (
              <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? 'Processing...' : isRegister ? 'Create Account' : 'Login'}
            </button>
          </form>
          
          {/* Toggle Login/Register */}
          <div className="mt-6 text-center">
            <span className="text-slate-400">
              {isRegister ? 'Already have an account?' : "Don't have an account?"}
            </span>
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
                // Reset form fields
                setUsername('');
                setEmail('');
                setFullName('');
              }}
              className="ml-2 text-purple-400 font-semibold hover:text-purple-300 hover:underline transition-colors"
            >
              {isRegister ? 'Login' : 'Register'}
            </button>
          </div>
        </div>

        {/* Demo Credentials Info */}
        {!isRegister && (
          <div className="mt-4 text-center">
            <div className="inline-block px-4 py-2 bg-slate-800/50 border border-slate-700 rounded-lg">
              <p className="text-slate-400 text-sm">
                Local demo accounts include ansh and ojasvi.
              </p>
            </div>
          </div>
        )}
          </>
        )}
      </div>
    </div>
  );
}