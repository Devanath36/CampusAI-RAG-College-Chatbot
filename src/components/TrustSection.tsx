import React from 'react';
import { 
  FileCheck2, 
  HelpCircle, 
  Compass, 
  MessageSquareText, 
  Lock, 
  Check, 
  ShieldCheck,
  AlertTriangle,
  FileCode2,
  Sparkles
} from 'lucide-react';
import { TRUST_PRINCIPLES } from '../data/campusContent';

export const TrustSection: React.FC = () => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'FileCheck2': return <FileCheck2 className="w-5 h-5" />;
      case 'HelpCircle': return <HelpCircle className="w-5 h-5" />;
      case 'Compass': return <Compass className="w-5 h-5" />;
      case 'MessageSquareText': return <MessageSquareText className="w-5 h-5" />;
      case 'Lock': return <Lock className="w-5 h-5" />;
      default: return <ShieldCheck className="w-5 h-5" />;
    }
  };

  return (
    <section 
      id="trust-section" 
      className="py-20 bg-[#FAFAF9] border-b border-stone-300 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="text-[11px] font-mono font-bold tracking-widest text-stone-500 uppercase border-l-2 border-stone-900 pl-2.5 inline-block mb-3">
            08. INTEGRITY & GOVERNANCE
          </div>
          <h2 
            id="trust-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 tracking-tight font-serif"
          >
            Built Around Your College Knowledge
          </h2>
          <p className="text-base sm:text-lg text-stone-600 mt-2 leading-relaxed">
            Engineered from first principles for academic integrity. Grounded strictly in institutional publications, with verified source citations and responsible uncertainty bounds.
          </p>
        </div>

        {/* 5 Core Trust Pillars in an Asymmetrical Feature Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
          {TRUST_PRINCIPLES.map((principle, index) => (
            <div
              key={principle.id}
              className="p-6 sm:p-7 rounded-xs border border-stone-300 bg-white hover:border-stone-400 transition-all flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 rounded-xs bg-stone-100 border border-stone-200 text-stone-900">
                    {getIcon(principle.iconName)}
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-xs bg-stone-100 border border-stone-200 text-stone-600 uppercase">
                    {principle.stateBadge}
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <Check className="w-4 h-4 text-blue-700 shrink-0" />
                  <h3 className="font-serif font-bold text-lg text-stone-900">
                    {principle.title}
                  </h3>
                </div>

                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mt-2">
                  {principle.summary}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-200 text-[11px] text-stone-500">
                <span className="font-mono text-blue-700 font-bold block mb-0.5 uppercase">Verification Protocol:</span>
                <span className="leading-normal text-stone-700">{principle.verificationMethod}</span>
              </div>
            </div>
          ))}

          {/* Dedicated Unknown-Handling Spotlight Card (Unique Design) */}
          <div className="p-6 sm:p-7 rounded-xs border border-stone-900 bg-stone-900 text-white flex flex-col justify-between md:col-span-2 lg:col-span-1 shadow-sm">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-2.5 rounded-xs bg-stone-800 text-stone-200">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-xs bg-stone-800 text-stone-300 uppercase">
                  Fallback Protocol
                </span>
              </div>

              <div className="flex items-center gap-2 mb-2">
                <Check className="w-4 h-4 text-blue-400 shrink-0" />
                <h3 className="font-serif font-bold text-lg text-white">
                  Graceful Unknown Handling
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed mt-2">
                When a query refers to undocumented topics or unverified rumours, the AI explicitly states: <em className="text-stone-100 font-serif">"This topic is not specified in published college documentation."</em>
              </p>
            </div>

            <div className="mt-6 p-3.5 rounded-xs bg-stone-800/90 border border-stone-700 text-[11px] font-mono text-stone-300">
              <span className="text-blue-300 font-bold block mb-1">✓ STRICT ATTRIBUTION BOUNDARY</span>
              Never fabricates statistics, faculty cell numbers, or unverified grading policies.
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
