import React, { useEffect, useState } from 'react';
import { ShieldAlert, LogIn, ArrowLeft, RefreshCw, AlertTriangle } from 'lucide-react';
import { AuthUser } from '../../types';
import { AuthPage } from './AuthPage';

interface ProtectedRouteProps {
  authUser: AuthUser | null;
  requiredRole?: 'student' | 'admin';
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onAuthSuccess?: (user: AuthUser, token: string) => void;
  onBackToLanding?: () => void;
  onSwitchRole?: (role: 'student' | 'admin') => void;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  authUser,
  requiredRole,
  children,
  fallback,
  onAuthSuccess,
  onBackToLanding,
  onSwitchRole,
}) => {
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [sessionChecking, setSessionChecking] = useState<boolean>(true);

  useEffect(() => {
    const token = localStorage.getItem('campusai_auth_token') || localStorage.getItem('auth_token');

    if (!authUser || !token) {
      setTokenValid(false);
      setSessionChecking(false);
      return;
    }

    // Basic client-side token integrity check (base64 payload validation)
    try {
      const decoded = JSON.parse(atob(token));
      if (decoded && decoded.userId && decoded.role) {
        // Token format is valid
        setTokenValid(true);
      } else {
        setTokenValid(false);
      }
    } catch {
      // If token is a standard opaque token string or JWT
      if (token.length > 10) {
        setTokenValid(true);
      } else {
        setTokenValid(false);
      }
    } finally {
      setSessionChecking(false);
    }
  }, [authUser]);

  // Loading state while verifying token
  if (sessionChecking) {
    return (
      <div 
        id="protected-route-loading"
        className="min-h-screen bg-[#070B14] flex flex-col items-center justify-center p-4 text-slate-300 space-y-4"
      >
        <div className="w-10 h-10 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
        <p className="text-xs font-mono text-cyan-400">Verifying authenticated session...</p>
      </div>
    );
  }

  // 1. Unauthenticated: No authUser or invalid token
  if (!authUser || !tokenValid) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <AuthPage
        initialRole={requiredRole || 'student'}
        initialMode="signin"
        onAuthSuccess={onAuthSuccess || (() => {})}
        onBackToLanding={onBackToLanding}
      />
    );
  }

  // 2. Role-Based Access Control: Unauthorized Role
  if (requiredRole && authUser.role !== requiredRole) {
    // If student attempts to view Admin routes
    if (requiredRole === 'admin' && authUser.role === 'student') {
      return (
        <div 
          id="access-denied-view"
          className="min-h-screen bg-[#070B14] flex items-center justify-center p-4 selection:bg-rose-500 selection:text-white"
        >
          <div className="w-full max-w-md p-8 rounded-3xl bg-[#0D1529] border border-rose-500/30 shadow-2xl space-y-6 text-center animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto shadow-lg shadow-rose-950/50">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-rose-400 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20">
                HTTP 403 Forbidden
              </span>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                Access Denied
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
                Administrative privileges are required to manage documents, pipeline embeddings, and vector indices.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-left text-xs font-mono space-y-1.5 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-500">Current User:</span>
                <span className="text-white font-semibold">{authUser.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Active Role:</span>
                <span className="text-cyan-400 font-bold uppercase">{authUser.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Required Role:</span>
                <span className="text-rose-400 font-bold uppercase">ADMIN</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              {onSwitchRole && (
                <button
                  type="button"
                  id="switch-to-student-btn"
                  onClick={() => onSwitchRole('student')}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-950/50 transition-all flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Return to Student Dashboard</span>
                </button>
              )}

              {onBackToLanding && (
                <button
                  type="button"
                  id="access-denied-landing-btn"
                  onClick={onBackToLanding}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors"
                >
                  Back to Home
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }
  }

  // 3. User is authenticated and authorized
  return <>{children}</>;
};
