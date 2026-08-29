import React, { useState } from 'react';
import { 
  GraduationCap, 
  ShieldCheck, 
  KeyRound, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Sparkles, 
  FileText, 
  Database, 
  Bot, 
  Lock, 
  Mail, 
  User as UserIcon, 
  Building2, 
  Calendar, 
  AlertCircle, 
  CheckCircle2, 
  X,
  ArrowLeft,
  Sun,
  Moon
} from 'lucide-react';
import { LoginCredentialsModal } from './LoginCredentialsModal';
import { AuthUser } from '../../types';
import { useTheme } from '../../context/ThemeContext';

interface AuthPageProps {
  initialRole?: 'student' | 'admin';
  initialMode?: 'signin' | 'register';
  onAuthSuccess: (user: AuthUser, token: string) => void;
  onBackToLanding?: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ 
  initialRole = 'student',
  initialMode = 'signin',
  onAuthSuccess,
  onBackToLanding
}) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  // Mode: 'signin' or 'register'
  const [authMode, setAuthMode] = useState<'signin' | 'register'>(initialMode);
  
  // Selected Role: 'student' or 'admin'
  const [selectedRole, setSelectedRole] = useState<'student' | 'admin'>(initialRole);

  // Sign In Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Register Form States
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('1st Year');

  // UI / Async States
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorTitle, setErrorTitle] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Modals
  const [credentialsModalOpen, setCredentialsModalOpen] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  // Handle Sign In submission
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setErrorTitle(null);
    setSuccessMessage(null);

    if (!email.trim() || !password.trim()) {
      setErrorTitle('Missing fields');
      setErrorMessage('Please enter both your college email and password.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim(),
          role: selectedRole,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 404) {
          setErrorTitle('Account not found');
          setErrorMessage(data.message || 'Please check your credentials or create an account.');
        } else if (response.status === 401) {
          setErrorTitle('Unable to sign in');
          setErrorMessage(data.message || 'The email or password is incorrect.');
        } else if (response.status === 403) {
          setErrorTitle('Access Denied');
          setErrorMessage(data.message || 'Role mismatch or disabled account.');
        } else {
          setErrorTitle('Unable to sign in');
          setErrorMessage(data.message || 'The email or password is incorrect.');
        }
        setLoading(false);
        return;
      }

      setSuccessMessage('✓ Login successful');

      if (rememberMe) {
        localStorage.setItem('campusai_auth_token', data.token);
        localStorage.setItem('campusai_auth_user', JSON.stringify(data.user));
      } else {
        sessionStorage.setItem('campusai_auth_token', data.token);
        sessionStorage.setItem('campusai_auth_user', JSON.stringify(data.user));
      }

      setTimeout(() => {
        onAuthSuccess(data.user, data.token);
      }, 500);

    } catch (err: any) {
      console.error('Login error:', err);
      setErrorTitle('Network failure');
      setErrorMessage('Unable to connect to the authentication server. Please check your connection.');
      setLoading(false);
    }
  };

  // Handle Registration submission
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setErrorTitle(null);
    setSuccessMessage(null);

    if (!name.trim() || !email.trim() || !password.trim() || !department.trim()) {
      setErrorTitle('Missing fields');
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorTitle('Password mismatch');
      setErrorMessage('Passwords do not match. Please re-enter your password.');
      return;
    }

    if (password.length < 6) {
      setErrorTitle('Weak password');
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password: password.trim(),
          confirmPassword: confirmPassword.trim(),
          department: department.trim(),
          year: selectedRole === 'student' ? year : undefined,
          role: selectedRole,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorTitle(data.error || 'Registration failed');
        setErrorMessage(data.message || 'Unable to register account.');
        setLoading(false);
        return;
      }

      setSuccessMessage('✓ Account created successfully! Logging you in...');

      if (rememberMe) {
        localStorage.setItem('campusai_auth_token', data.token);
        localStorage.setItem('campusai_auth_user', JSON.stringify(data.user));
      } else {
        sessionStorage.setItem('campusai_auth_token', data.token);
        sessionStorage.setItem('campusai_auth_user', JSON.stringify(data.user));
      }

      setTimeout(() => {
        onAuthSuccess(data.user, data.token);
      }, 600);

    } catch (err: any) {
      console.error('Registration error:', err);
      setErrorTitle('Network failure');
      setErrorMessage('Unable to complete registration. Please try again.');
      setLoading(false);
    }
  };

  const handleSelectFromPopup = (role: 'student' | 'admin', credEmail: string, credPass: string) => {
    setSelectedRole(role);
    setEmail(credEmail);
    setPassword(credPass);
    setAuthMode('signin');
    setErrorMessage(null);
    setErrorTitle(null);
  };

  return (
    <div 
      id="campusai-auth-page"
      className={`min-h-screen w-full flex flex-col justify-between font-sans relative overflow-hidden transition-colors duration-200 ${
        isDark ? 'bg-[#050811] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className={`absolute -top-40 -left-40 w-96 h-96 rounded-full blur-3xl ${
          isDark ? 'bg-cyan-600/10' : 'bg-cyan-200/40'
        }`} />
        <div className={`absolute top-1/3 right-0 w-[500px] h-[500px] rounded-full blur-3xl ${
          isDark ? 'bg-indigo-600/10' : 'bg-indigo-200/40'
        }`} />
      </div>

      {/* Top Header / Floating Button Bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {onBackToLanding && (
            <button
              onClick={onBackToLanding}
              className={`p-2 rounded-xl border transition-colors mr-2 ${
                isDark 
                  ? 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800' 
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 shadow-sm'
              }`}
              title="Back to Home"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 p-0.5 shadow-md flex items-center justify-center">
            <div className={`w-full h-full rounded-[10px] flex items-center justify-center ${
              isDark ? 'bg-slate-950 text-cyan-400' : 'bg-white text-blue-600'
            }`}>
              <Bot className="w-5 h-5" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className={`text-lg font-bold tracking-tight flex items-center gap-1.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              CampusAI
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                isDark ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-cyan-50 text-cyan-700 border border-cyan-200'
              }`}>
                Gateway
              </span>
            </span>
          </div>
        </div>

        {/* Header Right: Theme Toggle + Login Credentials Button */}
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={toggleTheme}
            className={`p-2 rounded-xl border transition-all ${
              isDark 
                ? 'bg-slate-900/80 border-slate-800 text-amber-400 hover:bg-slate-800 hover:text-amber-300' 
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 shadow-sm'
            }`}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            id="floating-login-credentials-btn"
            onClick={() => setCredentialsModalOpen(true)}
            className={`px-4 py-2 rounded-full border shadow-md flex items-center space-x-2 transition-all duration-200 hover:scale-105 active:scale-95 ${
              isDark 
                ? 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border-cyan-500/40' 
                : 'bg-white hover:bg-slate-50 text-slate-800 border-blue-300'
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            <KeyRound className="w-4 h-4 text-cyan-500" />
            <span className="text-xs font-semibold tracking-wide">
              Login Credentials
            </span>
          </button>
        </div>
      </header>

      {/* Main Two-Column Screen Layout */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-6 py-6 sm:py-10 flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-16">
        
        {/* Left Side: CampusAI Identity & Architecture */}
        <div className="w-full lg:w-1/2 flex flex-col space-y-8 text-left max-w-xl">
          <div className="space-y-4">
            <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium ${
              isDark ? 'bg-cyan-500/10 border border-cyan-500/20 text-cyan-400' : 'bg-blue-50 border border-blue-200 text-blue-700'
            }`}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Grounded College Intelligence</span>
            </div>

            <h1 className={`text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              CampusAI
            </h1>

            <p className={`text-xl sm:text-2xl font-medium leading-snug ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}>
              Your College Knowledge, <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600">
                One Intelligent Assistant.
              </span>
            </p>

            <p className={`text-sm leading-relaxed ${
              isDark ? 'text-slate-400' : 'text-slate-600'
            }`}>
              Real-time, verified college regulations, academic bylaws, fee schedules, exam policies, and campus services — powered by Retrieval-Augmented Generation with source citations.
            </p>
          </div>

          {/* Minimal Visual: College Documents → Knowledge Base → AI Assistant */}
          <div 
            id="architecture-pipeline-visual"
            className={`p-6 rounded-2xl border shadow-xl space-y-4 ${
              isDark ? 'bg-slate-900/70 border-slate-800/80 backdrop-blur-md' : 'bg-white border-slate-200'
            }`}
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>Zero-Hallucination Pipeline</span>
              <span className="text-emerald-500 text-[11px] font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Grounded In Reality
              </span>
            </div>

            {/* 3-Step Flow Diagram */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className={`p-3.5 rounded-xl border flex flex-col items-center text-center space-y-2 ${
                isDark ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-500">
                  <FileText className="w-4 h-4" />
                </div>
                <div className={`text-xs font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>College Documents</div>
                <div className="text-[10px] text-slate-400 leading-tight">Official Records & Handbooks</div>
              </div>

              <div className={`p-3.5 rounded-xl border flex flex-col items-center text-center space-y-2 ${
                isDark ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-500">
                  <Database className="w-4 h-4" />
                </div>
                <div className={`text-xs font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Knowledge Base</div>
                <div className="text-[10px] text-slate-400 leading-tight">Semantic Index & Vectors</div>
              </div>

              <div className={`p-3.5 rounded-xl border flex flex-col items-center text-center space-y-2 ${
                isDark ? 'bg-slate-800/50 border-slate-700/60' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-500">
                  <Bot className="w-4 h-4" />
                </div>
                <div className={`text-xs font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>AI Assistant</div>
                <div className="text-[10px] text-slate-400 leading-tight">Accurate Citations & Answers</div>
              </div>
            </div>

            <div className="flex items-center justify-center space-x-2 text-[11px] text-slate-400 pt-1">
              <span className="font-mono text-cyan-500">Documents</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-mono text-blue-500">Vector Index</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-mono text-indigo-500">Grounded Response</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs text-slate-400">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-500 shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>Role-governed campus access</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500 shrink-0">
                <Lock className="w-3.5 h-3.5" />
              </div>
              <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>End-to-end encrypted sessions</span>
            </div>
          </div>
        </div>

        {/* Right Side: Authentication Card */}
        <div className="w-full lg:w-1/2 max-w-md">
          <div 
            id="auth-card"
            className={`w-full rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden border ${
              isDark ? 'bg-slate-900/80 border-slate-800/90' : 'bg-white border-slate-200'
            }`}
          >
            {/* Header */}
            <div className="space-y-2 mb-6">
              <h2 className={`text-2xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {authMode === 'signin' ? 'Welcome to CampusAI' : 'Create Your Account'}
              </h2>
              <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {authMode === 'signin' 
                  ? 'Sign in to access your college knowledge assistant.'
                  : 'Register for direct access to official campus intelligence.'
                }
              </p>
            </div>

            {/* Role Selector Tabs (Student vs Admin) */}
            <div className={`mb-6 p-1.5 rounded-2xl border grid grid-cols-2 gap-1.5 ${
              isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-100 border-slate-200'
            }`}>
              <button
                type="button"
                id="role-student-btn"
                onClick={() => {
                  setSelectedRole('student');
                  setErrorMessage(null);
                  setErrorTitle(null);
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition-all duration-200 ${
                  selectedRole === 'student'
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md'
                    : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>🎓 Student</span>
              </button>

              <button
                type="button"
                id="role-admin-btn"
                onClick={() => {
                  setSelectedRole('admin');
                  setErrorMessage(null);
                  setErrorTitle(null);
                }}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition-all duration-200 ${
                  selectedRole === 'admin'
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>🛡️ Administrator</span>
              </button>
            </div>

            {/* Error Message Box */}
            {errorMessage && (
              <div 
                id="auth-error-alert"
                className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-start space-x-2.5"
              >
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  {errorTitle && <div className="font-semibold">{errorTitle}</div>}
                  <div>{errorMessage}</div>
                </div>
              </div>
            )}

            {/* Success Message Box */}
            {successMessage && (
              <div 
                id="auth-success-alert"
                className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs flex items-center space-x-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="font-semibold">{successMessage}</span>
              </div>
            )}

            {/* FORM: Sign In Mode */}
            {authMode === 'signin' ? (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-1.5">
                  <label className={`block text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    College Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      id="login-email-input"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your college email"
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs transition-colors focus:outline-none focus:ring-1 ${
                        isDark 
                          ? 'bg-slate-950/90 border border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:ring-cyan-500' 
                          : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500'
                      }`}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className={`block text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      Password
                    </label>
                    <button
                      type="button"
                      id="forgot-password-link"
                      onClick={() => {
                        setForgotModalOpen(true);
                        setForgotSubmitted(false);
                      }}
                      className="text-[11px] text-cyan-500 hover:underline font-medium"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="login-password-input"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={`w-full pl-10 pr-10 py-2.5 rounded-xl text-xs transition-colors focus:outline-none focus:ring-1 ${
                        isDark 
                          ? 'bg-slate-950/90 border border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:ring-cyan-500' 
                          : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500'
                      }`}
                    />
                    <button
                      type="button"
                      id="toggle-password-visibility-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 pb-1">
                  <label className="flex items-center space-x-2 cursor-pointer text-xs text-slate-400 select-none">
                    <input
                      id="remember-me-checkbox"
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-slate-400 text-cyan-500 cursor-pointer"
                    />
                    <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Remember me</span>
                  </label>

                  <span className="text-[11px] text-slate-400">
                    Role: <strong className={isDark ? 'text-slate-200 capitalize' : 'text-slate-700 capitalize'}>{selectedRole}</strong>
                  </span>
                </div>

                <button
                  id="sign-in-submit-btn"
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 px-4 rounded-xl text-white text-xs font-semibold shadow-md transition-all duration-200 flex items-center justify-center space-x-2 active:scale-[0.99] ${
                    selectedRole === 'admin'
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500'
                      : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500'
                  } ${loading ? 'opacity-80 cursor-wait' : ''}`}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Signing you in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="text-center pt-3 border-t border-slate-200 dark:border-slate-800/80">
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Don't have an account?{' '}
                    <button
                      type="button"
                      id="switch-to-register-btn"
                      onClick={() => {
                        setAuthMode('register');
                        setErrorMessage(null);
                        setErrorTitle(null);
                      }}
                      className="text-cyan-500 font-semibold hover:underline"
                    >
                      Create one
                    </button>
                  </p>
                </div>
              </form>
            ) : (
              /* FORM: Register Mode */
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div className="space-y-1">
                  <label className={`block text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <UserIcon className="w-4 h-4" />
                    </div>
                    <input
                      id="register-name-input"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs focus:outline-none ${
                        isDark 
                          ? 'bg-slate-950/90 border border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-500' 
                          : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500'
                      }`}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className={`block text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    College Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      id="register-email-input"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your college email"
                      className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs focus:outline-none ${
                        isDark 
                          ? 'bg-slate-950/90 border border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-500' 
                          : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className={`block text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      Department
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Building2 className="w-3.5 h-3.5" />
                      </div>
                      <input
                        id="register-department-input"
                        type="text"
                        required
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        placeholder="e.g. Computer Science"
                        className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs focus:outline-none ${
                          isDark 
                            ? 'bg-slate-950/90 border border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-500' 
                            : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500'
                        }`}
                      />
                    </div>
                  </div>

                  {selectedRole === 'student' ? (
                    <div className="space-y-1">
                      <label className={`block text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Year of Study
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                        </div>
                        <select
                          id="register-year-select"
                          value={year}
                          onChange={(e) => setYear(e.target.value)}
                          className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs focus:outline-none cursor-pointer ${
                            isDark 
                              ? 'bg-slate-950/90 border border-slate-800 text-white focus:border-cyan-500' 
                              : 'bg-slate-50 border border-slate-200 text-slate-900 focus:border-blue-500'
                          }`}
                        >
                          <option value="1st Year (Freshman)">1st Year (Freshman)</option>
                          <option value="2nd Year (Sophomore)">2nd Year (Sophomore)</option>
                          <option value="3rd Year (Junior)">3rd Year (Junior)</option>
                          <option value="4th Year (Senior)">4th Year (Senior)</option>
                          <option value="Postgraduate / Masters">Postgraduate / Masters</option>
                        </select>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <label className={`block text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        Admin Role
                      </label>
                      <input
                        type="text"
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        placeholder="e.g. Dean / Registrar"
                        className={`w-full px-3 py-2 rounded-xl text-xs focus:outline-none ${
                          isDark 
                            ? 'bg-slate-950/90 border border-slate-800 text-white placeholder:text-slate-500 focus:border-indigo-500' 
                            : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500'
                        }`}
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label className={`block text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      Password
                    </label>
                    <input
                      id="register-password-input"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 chars"
                      className={`w-full px-3 py-2 rounded-xl text-xs focus:outline-none ${
                        isDark 
                          ? 'bg-slate-950/90 border border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-500' 
                          : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500'
                      }`}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className={`block text-xs font-semibold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      Confirm
                    </label>
                    <input
                      id="register-confirm-password-input"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter"
                      className={`w-full px-3 py-2 rounded-xl text-xs focus:outline-none ${
                        isDark 
                          ? 'bg-slate-950/90 border border-slate-800 text-white placeholder:text-slate-500 focus:border-cyan-500' 
                          : 'bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500'
                      }`}
                    />
                  </div>
                </div>

                <button
                  id="create-account-submit-btn"
                  type="submit"
                  disabled={loading}
                  className={`w-full mt-2 py-3 px-4 rounded-xl text-white text-xs font-semibold shadow-md transition-all duration-200 flex items-center justify-center space-x-2 active:scale-[0.99] ${
                    selectedRole === 'admin'
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500'
                      : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500'
                  } ${loading ? 'opacity-80 cursor-wait' : ''}`}
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <span>Create Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="text-center pt-2.5 border-t border-slate-200 dark:border-slate-800/80">
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Already have an account?{' '}
                    <button
                      type="button"
                      id="switch-to-signin-btn"
                      onClick={() => {
                        setAuthMode('signin');
                        setErrorMessage(null);
                        setErrorTitle(null);
                      }}
                      className="text-cyan-500 font-semibold hover:underline"
                    >
                      Sign In
                    </button>
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className={`relative z-10 w-full border-t py-4 px-6 ${
        isDark ? 'border-slate-900 bg-slate-950/80 text-slate-500' : 'border-slate-200 bg-white text-slate-500'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs gap-2">
          <div>
            © 2026 CampusAI — Official College Knowledge System. All rights reserved.
          </div>
          <div className="flex items-center space-x-4 text-[11px]">
            <span>100% Grounded RAG</span>
            <span>•</span>
            <span>Zero Hallucination Guarantee</span>
            <span>•</span>
            <span>Official Policy Gateway</span>
          </div>
        </div>
      </footer>

      {/* Floating Login Credentials Modal */}
      <LoginCredentialsModal
        isOpen={credentialsModalOpen}
        onClose={() => setCredentialsModalOpen(false)}
        onSelectCredential={handleSelectFromPopup}
      />

      {/* Simple Forgot Password Dialog */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className={`w-full max-w-sm p-6 rounded-2xl border shadow-2xl space-y-4 ${
            isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center justify-between">
              <h3 className={`text-base font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Reset Password</h3>
              <button onClick={() => setForgotModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            {forgotSubmitted ? (
              <div className="space-y-3 py-2 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  Password reset link sent to <strong>{forgotEmail}</strong> if it exists in the campus directory.
                </p>
                <button
                  onClick={() => setForgotModalOpen(false)}
                  className="w-full py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold"
                >
                  Close
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (forgotEmail) setForgotSubmitted(true);
                }}
                className="space-y-3"
              >
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Enter your registered college email and we will send instructions to reset your password.
                </p>
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Enter college email"
                  className={`w-full px-3 py-2 rounded-xl text-xs focus:outline-none ${
                    isDark ? 'bg-slate-950 border border-slate-800 text-white' : 'bg-slate-50 border border-slate-200 text-slate-900'
                  }`}
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
                >
                  Send Reset Link
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
