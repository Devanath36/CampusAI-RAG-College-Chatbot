import React from 'react';
import { 
  HelpCircle, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  AlertOctagon, 
  FileQuestion,
  Lock,
  SearchX
} from 'lucide-react';

export const UnknownQuestionSection: React.FC = () => {
  return (
    <section 
      id="unknown-question-demo" 
      className="py-24 bg-[#070B14] relative overflow-hidden"
    >
      {/* Background ambient red/purple aura */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-r from-purple-600/10 via-rose-600/10 to-cyan-600/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Zero-Hallucination Guardrail</span>
          </div>

          <h2 
            id="unknown-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-white tracking-tight"
          >
            When It Doesn't Know, It Says So.
          </h2>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            In academic regulations, accuracy is everything. When institutional documents do not contain the answer, CampusAI refuses to speculate.
          </p>
        </div>

        {/* Central Chat Showcase & Proof Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center max-w-5xl mx-auto">
          
          {/* Left: Chat Simulator Card (Col 7) */}
          <div className="lg:col-span-7 glass-panel rounded-3xl border border-rose-500/30 shadow-2xl p-6 sm:p-7 space-y-5 relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-300 flex items-center justify-center">
                  <SearchX className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Out-of-Distribution Inquiry</h4>
                  <p className="text-[11px] font-mono text-slate-400">Target document search returned 0 grounded chunks</p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                Confidence: Silent
              </span>
            </div>

            {/* Conversation Flow */}
            <div className="space-y-4">
              {/* Student Question */}
              <div className="flex items-start justify-end gap-2.5">
                <div className="p-3.5 rounded-2xl rounded-tr-sm bg-gradient-to-r from-slate-800 to-slate-700 text-white text-xs sm:text-sm max-w-[85%]">
                  What will be the exact placement package for every student next year?
                </div>
              </div>

              {/* AI Response */}
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 mt-1">
                  <FileQuestion className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-2xl rounded-tl-sm bg-[#0E162B] border border-rose-500/30 text-xs sm:text-sm text-slate-200 leading-relaxed shadow-lg space-y-2.5 max-w-[90%]">
                  <p className="font-medium text-rose-200/90">
                    “I couldn't find reliable information about next year's exact placement packages in the available college documents.”
                  </p>
                  <p className="text-xs text-slate-400 font-mono pt-1 border-t border-white/5">
                    Note: Placement packages vary annually by hiring company and are published post-drive in the annual Training & Placement Gazette.
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Guardrail Status */}
            <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 text-cyan-300">
                <Lock className="w-3.5 h-3.5" />
                Fallback Safeguard Triggered
              </span>
              <span className="text-[10px] text-slate-500">Hallucination Blocked</span>
            </div>
          </div>

          {/* Right: Three Trust Pillars (Col 5) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl glass-panel-subtle border border-emerald-500/30 hover:border-emerald-500/50 transition-all flex items-start gap-4">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-heading font-bold text-white mb-1">
                  No Guessing
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Unlike generative chatbots that invent convincing falsehoods, CampusAI requires verifiable citation matches.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl glass-panel-subtle border border-cyan-500/30 hover:border-cyan-500/50 transition-all flex items-start gap-4">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-heading font-bold text-white mb-1">
                  No Fabricated Information
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Strict prompt templates and thresholding prevent speculation on unreleased dates, fee structures, or policies.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl glass-panel-subtle border border-purple-500/30 hover:border-purple-500/50 transition-all flex items-start gap-4">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-heading font-bold text-white mb-1">
                  Knowledge-Base Grounded
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Every answer must anchor back to an authorized institutional PDF chunk with traceable metadata.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
