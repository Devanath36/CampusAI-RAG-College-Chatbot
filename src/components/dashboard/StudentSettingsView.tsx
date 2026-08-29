import React from 'react';
import { 
  User, 
  Mail, 
  Building2, 
  GraduationCap, 
  ShieldCheck, 
  Moon, 
  Sun, 
  LogOut, 
  Sparkles, 
  Layers, 
  CheckCircle2,
  Lock,
  Database,
  Cpu,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { AuthUser } from '../../types';
import { useTheme } from '../../context/ThemeContext';
import { useSystemStatus } from '../../context/SystemStatusContext';

interface StudentSettingsViewProps {
  user: AuthUser;
  totalDocuments: number;
  totalConversations: number;
  onLogout: () => void;
}

export const StudentSettingsView: React.FC<StudentSettingsViewProps> = ({
  user,
  totalDocuments,
  totalConversations,
  onLogout,
}) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const { 
    services, 
    ragState, 
    ragStatusLabel, 
    databaseStatusLabel, 
    vectorStatusLabel, 
    aiStatusLabel,
    isRagOnline,
    isDatabaseOnline,
    isAiOnline,
    isVectorDbOnline,
    metrics 
  } = useSystemStatus();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-10 space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Student Account & Settings
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Manage your profile, grounding preferences, and application theme
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Student Profile Details */}
        <div className="md:col-span-2 space-y-6">
          {/* Profile Card */}
          <div className="p-6 rounded-3xl bg-[#0D1529] border border-slate-800 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white font-bold text-lg flex items-center justify-center shadow-lg shadow-cyan-950/50">
                  {user.name ? user.name[0].toUpperCase() : 'S'}
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">{user.name}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-semibold">
                      Student Account
                    </span>
                    <span className="text-xs text-slate-400">• ID: {user.id}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified</span>
              </div>
            </div>

            {/* Read-Only Profile Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                <span className="text-slate-500 text-[10px] uppercase flex items-center gap-1.5">
                  <Mail className="w-3 h-3 text-cyan-400" />
                  College Email
                </span>
                <p className="text-white font-medium truncate">{user.email}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                <span className="text-slate-500 text-[10px] uppercase flex items-center gap-1.5">
                  <Building2 className="w-3 h-3 text-cyan-400" />
                  Department / Major
                </span>
                <p className="text-white font-medium truncate">{user.department || 'Computer Science & Engineering'}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                <span className="text-slate-500 text-[10px] uppercase flex items-center gap-1.5">
                  <GraduationCap className="w-3 h-3 text-cyan-400" />
                  Year of Study
                </span>
                <p className="text-white font-medium">{user.year || '3rd Year Undergraduate'}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                <span className="text-slate-500 text-[10px] uppercase flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-cyan-400" />
                  System Role
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-emerald-400 font-bold uppercase">{user.role}</span>
                  <span className="text-[10px] text-slate-500">(Read-Only)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Theme & Display Preferences */}
          <div className="p-6 rounded-3xl bg-[#0D1529] border border-slate-800 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm text-white">Interface Theme</h4>
                <p className="text-xs text-slate-400 mt-0.5">Toggle between dark and light appearance</p>
              </div>

              <button
                type="button"
                id="toggle-theme-btn"
                onClick={toggleTheme}
                className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-500/50 text-xs font-semibold text-white transition-all flex items-center gap-2 shadow-md"
              >
                {isDark ? (
                  <>
                    <Moon className="w-4 h-4 text-cyan-400" />
                    <span>Dark Theme</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span>Light Theme</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Grounding & Stats & Sign out */}
        <div className="space-y-6">
          {/* Grounding & Service Status Card */}
          <div className="p-5 rounded-3xl bg-[#0D1529] border border-cyan-500/20 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs font-mono">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>Grounding & Services</span>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${
                isRagOnline ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                ragState === 'processing' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                ragState === 'no_documents' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              }`}>
                {isRagOnline && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                {ragState === 'processing' && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
                {ragState === 'no_documents' && <AlertCircle className="w-2.5 h-2.5" />}
                <span>{ragStatusLabel}</span>
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-blue-400" />
                  <span>Database Store:</span>
                </span>
                <span className={`font-semibold font-mono text-[11px] flex items-center gap-1 ${
                  isDatabaseOnline ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {isDatabaseOnline ? <CheckCircle2 className="w-3 h-3 text-emerald-400" /> : <AlertCircle className="w-3 h-3 text-rose-400" />}
                  {databaseStatusLabel}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-purple-400" />
                  <span>Vector Database:</span>
                </span>
                <span className={`font-semibold font-mono text-[11px] flex items-center gap-1 ${
                  isVectorDbOnline ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {isVectorDbOnline ? `${metrics.totalVectors} Vectors Online` : 'Offline'}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                  <span>AI Inference:</span>
                </span>
                <span className={`font-semibold font-mono text-[11px] flex items-center gap-1 ${
                  isAiOnline ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {aiStatusLabel}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Indexed Sources:</span>
                <span className="font-bold text-white font-mono">{metrics.totalDocuments || totalDocuments} documents ({metrics.totalChunks} chunks)</span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Your Conversations:</span>
                <span className="font-bold text-white font-mono">{totalConversations} threads</span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-slate-400">Hallucination Guard:</span>
                <span className={`font-semibold flex items-center gap-1 font-mono text-[11px] ${
                  isAiOnline && isRagOnline ? 'text-emerald-400' : 'text-amber-400'
                }`}>
                  <CheckCircle2 className="w-3 h-3" />
                  {isAiOnline && isRagOnline ? 'Active (Cosine 768-D)' : 'Passive Fallback'}
                </span>
              </div>
            </div>
          </div>

          {/* Sign Out Card */}
          <div className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
            <h4 className="font-bold text-xs text-white">Session Management</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your session is securely authenticated. End your session on this device when finished.
            </p>
            <button
              type="button"
              id="settings-logout-btn"
              onClick={onLogout}
              className="w-full py-2.5 px-4 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out Account</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
