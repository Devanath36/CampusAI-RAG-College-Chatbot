import React from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Layers, 
  ShieldCheck, 
  GraduationCap, 
  Database,
  CheckCircle2
} from 'lucide-react';

interface FinalCtaSectionProps {
  onLaunchAssistant: () => void;
  onViewHowItWorks: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({
  onLaunchAssistant,
  onViewHowItWorks
}) => {
  return (
    <section 
      id="final-cta" 
      className="py-24 sm:py-32 bg-[#070B14] relative overflow-hidden text-white border-t border-white/10"
    >
      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[450px] bg-gradient-to-r from-cyan-600/20 via-blue-600/25 to-purple-600/20 rounded-full blur-[160px]" />
        <div className="absolute inset-0 grid-background opacity-30" />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
        
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono shadow-lg shadow-cyan-500/10">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Deploy CampusAI for Your University</span>
        </div>

        {/* Heading */}
        <h2 
          id="final-cta-heading"
          className="text-3xl sm:text-5xl lg:text-6xl font-heading font-extrabold text-white tracking-tight leading-tight max-w-4xl mx-auto"
        >
          Your Campus Already Has the Answers.{' '}
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400">
            Make Them Easy to Find.
          </span>
        </h2>

        {/* Supporting text */}
        <p className="text-base sm:text-lg lg:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Transform scattered college information into one intelligent, searchable knowledge assistant.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            type="button"
            id="final-cta-primary-btn"
            onClick={onLaunchAssistant}
            className="w-full sm:w-auto px-8 py-4.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-bold text-base shadow-2xl shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group focus:outline-none focus:ring-2 focus:ring-cyan-400"
          >
            <GraduationCap className="w-5 h-5" />
            <span>Launch CampusAI</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            id="final-cta-secondary-btn"
            onClick={onViewHowItWorks}
            className="w-full sm:w-auto px-7 py-4.5 rounded-xl glass-panel text-slate-200 hover:text-white hover:border-cyan-500/40 font-semibold text-base transition-all flex items-center justify-center gap-2.5 focus:outline-none focus:ring-2 focus:ring-slate-400"
          >
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>View How It Works</span>
          </button>
        </div>

        {/* Trust Badges Bar */}
        <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            <span>Zero Student Training Needed</span>
          </div>
          <span className="text-slate-700">•</span>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>SOC-2 & FERPA Document Isolation</span>
          </div>
          <span className="text-slate-700">•</span>
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-purple-400" />
            <span>Instant PDF Vectorization</span>
          </div>
        </div>

      </div>
    </section>
  );
};
