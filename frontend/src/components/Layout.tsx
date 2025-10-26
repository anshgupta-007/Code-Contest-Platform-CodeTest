import { Outlet, Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Trophy, LogOut, UserRound } from 'lucide-react';
import type { User } from '../types';
import Brand from './Brand';

interface LayoutProps {
  user: User | null;
  setUser: (user: User | null) => void;
}

export default function Layout({ user, setUser }: LayoutProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const inContest = pathname.startsWith('/contest/') || pathname.startsWith('/problem/');

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const navClass = (active: boolean) =>
    `inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors ${
      active ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-inset hover:text-ink'
    }`;

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:bg-surface focus:p-3">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-4 px-4 sm:flex sm:min-h-16 sm:gap-7 sm:px-6 lg:px-8">
          <Link to="/" className="my-2.5 w-fit rounded-lg" aria-label="CodeTest home"><Brand /></Link>
          <nav aria-label="Main navigation" className="col-span-2 row-start-2 flex gap-1 pb-2 sm:pb-0">
            <NavLink to="/" end className={({ isActive }) => navClass(isActive)}>
              <LayoutDashboard className="size-4" aria-hidden="true" />
              Dashboard
            </NavLink>
            <NavLink to="/contests" className={({ isActive }) => navClass(isActive || inContest)}>
              <Trophy className="size-4" aria-hidden="true" />
              Contests
            </NavLink>
          </nav>
          <div className="col-start-2 row-start-1 flex min-w-0 items-center gap-3 sm:ml-auto">
            <div className="hidden min-w-0 items-center gap-2 sm:flex">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-inset text-muted"><UserRound className="size-4" aria-hidden="true" /></span>
              <span className="max-w-36 truncate text-sm font-medium">{user?.username}</span>
            </div>
            <button type="button" onClick={handleLogout} className="button-secondary">
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto max-w-7xl scroll-mt-32 px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <div key={pathname} className="reveal"><Outlet /></div>
      </main>
    </div>
  );
}
