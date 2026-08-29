import React, { useState } from 'react';
import { 
  GraduationCap, 
  ShieldCheck, 
  Upload, 
  Search, 
  FileText, 
  Clock, 
  Users, 
  BarChart3, 
  Layers, 
  RefreshCw, 
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Sliders
} from 'lucide-react';

interface EcosystemSectionProps {
  onStartStudentDemo: () => void;
  onOpenAdminUpload: () => void;
}

export const EcosystemSection: React.FC<EcosystemSectionProps> = ({
  onStartStudentDemo,
  onOpenAdminUpload
}) => {
  const [activeTab, setActiveTab] = useState<'both' | 'student' | 'admin'>('both');

  return (
    <section 
      id="ecosystem" 
      className="py-24 bg-[#0A0F1D] border-t border-white/10 relative overflow-hidden"
    >
      {/* Ambient background glow */}
      <div className="absolute top-1/3 left-1/4 w-[600px] h-[400px] bg-blue-600/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-[600px] h-[400px] bg-cyan-600/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
            <Users className="w-3.5 h-3.5" />
            <span>Campus Roles & Workflows</span>
          </div>

          <h2 
            id="ecosystem-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-white tracking-tight"
          >
            Unified Ecosystem for Students & Administrators
          </h2>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Empowering students with instant verified answers while giving academic leadership complete governance over institutional truth.
          </p>
        </div>

        {/* Split Screen Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          
          {/* LEFT: FOR STUDENTS */}
          <div className="glass-panel rounded-3xl p-7 sm:p-9 border border-cyan-500/30 shadow-xl flex flex-col justify-between relative group hover:border-cyan-500/50 transition-all">
            <div className="space-y-6">
              
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-heading font-bold text-white">
                      For Students
                    </h3>
                    <p className="text-xs font-mono text-cyan-400">Instant, verifiable campus guidance</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                  Student Portal
                </span>
              </div>

              {/* Feature Checklist */}
              <ul className="space-y-3.5 text-sm text-slate-200">
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-xs">✓</span>
                  <span><strong>Ask questions</strong> in natural student-friendly language</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-xs">✓</span>
                  <span><strong>Search college knowledge</strong> across all departments & handbooks</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-xs">✓</span>
                  <span><strong>View sources</strong> and exact official page numbers with 1-click</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-xs">✓</span>
                  <span><strong>Continue conversations</strong> with persistent context awareness</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-xs">✓</span>
                  <span><strong>Get quick answers</strong> 24/7 without standing in administrative lines</span>
                </li>
              </ul>

              {/* Mock Student UI Preview Snippet */}
              <div className="p-4 rounded-2xl bg-[#070B14] border border-white/10 space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-white/5">
                  <span className="text-cyan-300">Live Student Query</span>
                  <span>Response Time: 0.38s</span>
                </div>
                <p className="text-slate-300">
                  “What is the deadline for submitting late examination forms?”
                </p>
                <div className="p-2.5 rounded-lg bg-cyan-950/40 text-cyan-200 border border-cyan-500/20 text-[11px]">
                  ✓ Verified: Exam Gazette Clause 9.2 — Friday 5:00 PM with $25 nominal late fee.
                </div>
              </div>

            </div>

            <div className="pt-8">
              <button
                type="button"
                id="ecosystem-student-btn"
                onClick={onStartStudentDemo}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-sm shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all"
              >
                <span>Launch Student Assistant</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* RIGHT: FOR ADMINISTRATORS */}
          <div className="glass-panel rounded-3xl p-7 sm:p-9 border border-purple-500/30 shadow-xl flex flex-col justify-between relative group hover:border-purple-500/50 transition-all">
            <div className="space-y-6">
              
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    <Sliders className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-heading font-bold text-white">
                      For Administrators
                    </h3>
                    <p className="text-xs font-mono text-purple-400">Institutional Governance & Knowledge Control</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20">
                  Admin Console
                </span>
              </div>

              {/* Feature Checklist */}
              <ul className="space-y-3.5 text-sm text-slate-200">
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-xs">✓</span>
                  <span><strong>Upload documents</strong> (PDFs, notifications, syllabi, handbooks)</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-xs">✓</span>
                  <span><strong>Manage knowledge bases</strong> partitioned by department & semester</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-xs">✓</span>
                  <span><strong>Update policies</strong> and trigger instant vector re-indexing</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-xs">✓</span>
                  <span><strong>Manage document versions</strong> with full historical audit trails</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-xs">✓</span>
                  <span><strong>Review unanswered questions</strong> & telemetry to plug information gaps</span>
                </li>
              </ul>

              {/* Mock Admin UI Preview Snippet */}
              <div className="p-4 rounded-2xl bg-[#070B14] border border-white/10 space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-white/5">
                  <span className="text-purple-300">Knowledge Control Feed</span>
                  <span className="text-emerald-400">Sync: 100% Active</span>
                </div>
                <div className="flex items-center justify-between text-slate-300 text-[11px]">
                  <span>📄 Academic_Handbook_v2026.pdf</span>
                  <span className="text-purple-400">342 chunks indexed</span>
                </div>
                <div className="p-2 rounded-lg bg-purple-950/40 text-purple-200 border border-purple-500/20 text-[11px] flex items-center justify-between">
                  <span>Unanswered Inquiries Flagged: 3</span>
                  <span className="underline cursor-pointer">Review Gap Report</span>
                </div>
              </div>

            </div>

            <div className="pt-8">
              <button
                type="button"
                id="ecosystem-admin-btn"
                onClick={onOpenAdminUpload}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2 transition-all"
              >
                <Upload className="w-4 h-4" />
                <span>Open Admin Knowledge Manager</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
