import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PUBLIC_DEMO, userApi } from '../services/api';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Brand from '../components/Brand';
import type { User } from '../types';

interface LoginProps {
  setUser: (user: User) => void;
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
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section className="blueprint flex flex-col justify-center px-6 py-8 text-white sm:px-12 lg:px-16 lg:py-16 xl:px-24">
        <div className="reveal mx-auto w-full max-w-xl">
          <Brand />
          <h1 className="mt-7 max-w-[14ch] text-[clamp(2.1rem,4.8vw,4.5rem)] font-bold leading-[1.03] tracking-tight lg:mt-12">
            A workspace for competitive coding.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-slate-300 lg:text-lg">
            Join timed contests, check your solutions against sample cases, and see where you rank.
          </p>
          <div aria-hidden="true" className="reveal mt-10 hidden overflow-hidden rounded-2xl border border-white/15 bg-slate-950/50 shadow-2xl lg:block [--enter-delay:80ms]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <span className="font-mono text-xs text-slate-300">solution.py</span>
              <span className="rounded-md bg-white/10 px-2 py-1 font-mono text-xs text-slate-200">Python 3</span>
            </div>
            <pre className="overflow-x-auto px-5 py-5 font-mono text-sm leading-7 text-slate-200"><code>
              <span className="text-indigo-300">def</span>{' solve(numbers):\n    '}<span className="text-indigo-300">return</span>{' sum(numbers)'}
            </code></pre>
            <div className="flex items-center gap-2 border-t border-white/10 px-5 py-3.5 text-sm font-medium text-emerald-300">
              <CheckCircle2 className="size-4" /> Sample test passed
            </div>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-8 sm:px-8 lg:py-16">
        <div className="panel reveal w-full max-w-md p-6 sm:p-9 [--enter-delay:60ms]">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {PUBLIC_DEMO ? 'Try CodeTest' : isRegister ? 'Create an account' : 'Welcome back'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {PUBLIC_DEMO ? 'Start a temporary guest session to try the coding contests.' :
              isRegister ? 'Create a profile for your contest submissions and scores.' : 'Sign in with your CodeTest username.'}
          </p>
          {error && <p role="alert" className="mt-5 rounded-lg border border-danger-line bg-danger-soft p-3 text-sm text-danger">{error}</p>}
          {PUBLIC_DEMO ? (
            <button type="button" onClick={startGuestSession} disabled={loading} className="button-primary mt-6 w-full">
              {loading ? 'Starting session…' : 'Continue as guest'} <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {isRegister && (
                  <label className="block text-sm font-semibold">
                    Full name
                    <input className="field mt-1.5 font-normal" autoComplete="name" value={fullName}
                      onChange={(event) => setFullName(event.target.value)} required />
                  </label>
                )}
                <label className="block text-sm font-semibold">
                  Username
                  <input className="field mt-1.5 font-normal" autoComplete="username" value={username}
                    onChange={(event) => setUsername(event.target.value)} required />
                </label>
                {isRegister && (
                  <label className="block text-sm font-semibold">
                    Email
                    <input className="field mt-1.5 font-normal" type="email" autoComplete="email" value={email}
                      onChange={(event) => setEmail(event.target.value)} required />
                  </label>
                )}
                <button type="submit" disabled={loading} className="button-primary w-full">
                  {loading ? 'Processing…' : isRegister ? 'Create account' : 'Sign in'}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              </form>
              <p className="mt-5 text-sm text-muted">
                {isRegister ? 'Already have an account?' : 'New to CodeTest?'}{' '}
                <button type="button" className="rounded text-brand underline-offset-4 hover:underline font-semibold" onClick={() => {
                  setIsRegister(!isRegister);
                  setError('');
                  setUsername('');
                  setEmail('');
                  setFullName('');
                }}>
                  {isRegister ? 'Sign in' : 'Create an account'}
                </button>
              </p>
              {!isRegister && <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">Local demo accounts include <code>ansh</code> and <code>ojasvi</code>.</p>}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
