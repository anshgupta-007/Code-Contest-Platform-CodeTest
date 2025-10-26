import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { isAxiosError } from 'axios';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Contest from './pages/Contest';
import ContestList from './pages/ContestList';
import Problem from './pages/Problem';
import { PUBLIC_DEMO, userApi } from './services/api';
import { usePressFeedback } from './hooks/usePressFeedback';
import type { User } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  usePressFeedback();

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      let storedUser: User | null;
      try {
        storedUser = JSON.parse(localStorage.getItem('user') || 'null');
      } catch {
        storedUser = null;
      }

      if (PUBLIC_DEMO && storedUser) {
        if (!storedUser.guestToken) {
          storedUser = null;
        } else {
          try {
            await userApi.getUser(storedUser.id);
          } catch (error) {
            if (isAxiosError(error) && [403, 404].includes(error.response?.status ?? 0)) {
              storedUser = null;
            }
          }
        }
      }

      if (active) {
        if (!storedUser) localStorage.removeItem('user');
        setUser(storedUser);
        setLoading(false);
      }
    }

    void restoreSession();
    return () => { active = false; };
  }, []);

  // Protected Route Component
  const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <p role="status" className="text-sm font-medium text-muted">Loading CodeTest…</p>
        </div>
      );
    }
    
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    
    return <>{children}</>;
  };

  return (
    <Router>
      <Routes>
        {/* Public Route - Login */}
        <Route path="/login" element={
          user ? <Navigate to="/" replace /> : <Login setUser={setUser} />
        } />
        
        {/* Protected Routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout user={user} setUser={setUser} />
          </ProtectedRoute>
        }>
          <Route index element={<Home user={user} />} />
          <Route path="contests" element={<ContestList />} />
          <Route path="contest/:id" element={<Contest user={user} />} />
          <Route path="problem/:id" element={<Problem user={user} />} />
        </Route>
        
        {/* Catch all - redirect to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
