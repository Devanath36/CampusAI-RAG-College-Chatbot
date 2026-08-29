import React, { useState, useEffect } from 'react';
import { 
  KeyRound, 
  X, 
  Copy, 
  Check, 
  GraduationCap, 
  ShieldCheck, 
  Sparkles, 
  AlertCircle, 
  Info,
  ExternalLink
} from 'lucide-react';
import { AuthCredentialsResponse } from '../../types';

interface LoginCredentialsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCredential: (role: 'student' | 'admin', email: string, pass: string) => void;
}

export const LoginCredentialsModal: React.FC<LoginCredentialsModalProps> = ({
  isOpen,
  onClose,
  onSelectCredential,
}) => {
  const [credentials, setCredentials] = useState<AuthCredentialsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'student' | 'admin'>('student');

  useEffect(() => {
    if (isOpen) {
      fetchCredentials();
    }
  }, [isOpen]);

  const fetchCredentials = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/credentials');
      if (!res.ok) {
        throw new Error('Failed to load credentials');
      }
      const data = await res.json();
      if (data.success && data.credentials) {
        setCredentials(data.credentials);
      } else {
        setCredentials(null);
      }
    } catch (err: any) {
      console.error('Error fetching credentials:', err);
      setError('Unable to retrieve configured credentials from server.');
      setCredentials(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey(null);
    }, 2000);
  };

  if (!isOpen) return null;

  const demoStudents = credentials?.demoStudents || (credentials ? [
    {
      id: 'usr-student-1',
      name: 'Alex Rivera',
      email: credentials.student.email,
      password: credentials.student.password,
      role: 'student' as const,
      department: 'Computer Science & Engineering',
      year: '3rd Year',
      description: credentials.student.description,
    }
  ] : []);

  const demoAdmins = credentials?.demoAdmins || (credentials ? [
    {
      id: 'usr-admin-1',
      name: 'Dr. Evelyn Vance',
      email: credentials.admin.email,
      password: credentials.admin.password,
      role: 'admin' as const,
      department: 'Office of Academic Registrar',
      description: credentials.admin.description,
    }
  ] : []);

  return (
    <div 
      id="credentials-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        id="credentials-modal-container"
        className="relative w-full max-w-xl bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scaleUp"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white tracking-tight">
                Demo Accounts & Test Credentials
              </h2>
              <p className="text-xs text-slate-400">
                Choose any test account to evaluate CampusAI.
              </p>
            </div>
          </div>
          <button
            id="close-credentials-modal-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role Tabs */}
        <div className="flex border-b border-slate-800 px-6 pt-3 bg-slate-950/40 gap-2">
          <button
            onClick={() => setActiveTab('student')}
            className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'student'
                ? 'text-cyan-400 border-cyan-500 bg-slate-900/90'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Students ({demoStudents.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('admin')}
            className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all border-b-2 ${
              activeTab === 'admin'
                ? 'text-indigo-400 border-indigo-500 bg-slate-900/90'
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Administrators ({demoAdmins.length})</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-3 text-slate-400">
              <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm font-medium">Retrieving configured accounts...</p>
            </div>
          ) : error || !credentials ? (
            <div className="py-10 px-6 rounded-xl bg-slate-800/40 border border-slate-700/60 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 mx-auto flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-medium text-slate-200">
                No login credentials are currently available.
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No test accounts were returned by the backend environment.
              </p>
            </div>
          ) : activeTab === 'student' ? (
            <div className="space-y-3">
              {demoStudents.map((acc, index) => (
                <div
                  key={acc.id || index}
                  className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80 hover:border-cyan-500/50 transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-semibold text-white truncate">{acc.name}</h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono">
                        {acc.year || 'Student'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate">{acc.department}</p>
                    <div className="text-[11px] font-mono text-slate-300 flex items-center gap-2 pt-0.5">
                      <span>{acc.email}</span>
                      <span className="text-slate-600">•</span>
                      <span className="text-slate-400">{acc.password}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleCopy(`${acc.email}\n${acc.password}`, `acc-${acc.id}`)}
                      className="px-2.5 py-1.5 rounded-lg text-xs bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                      title="Copy credentials"
                    >
                      {copiedKey === `acc-${acc.id}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        onSelectCredential('student', acc.email, acc.password);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors flex items-center space-x-1"
                    >
                      <span>Select</span>
                      <Sparkles className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {demoAdmins.map((acc, index) => (
                <div
                  key={acc.id || index}
                  className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/80 hover:border-indigo-500/50 transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-semibold text-white truncate">{acc.name}</h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
                        Administrator
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate">{acc.department}</p>
                    <div className="text-[11px] font-mono text-slate-300 flex items-center gap-2 pt-0.5">
                      <span>{acc.email}</span>
                      <span className="text-slate-600">•</span>
                      <span className="text-slate-400">{acc.password}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleCopy(`${acc.email}\n${acc.password}`, `acc-${acc.id}`)}
                      className="px-2.5 py-1.5 rounded-lg text-xs bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                      title="Copy credentials"
                    >
                      {copiedKey === `acc-${acc.id}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        onSelectCredential('admin', acc.email, acc.password);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors flex items-center space-x-1"
                    >
                      <span>Select</span>
                      <ShieldCheck className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer Note */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center space-x-1.5">
            <Info className="w-3.5 h-3.5 text-indigo-400" />
            <span>Click &quot;Select&quot; to auto-fill sign in form with any account.</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white font-medium transition-colors"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
