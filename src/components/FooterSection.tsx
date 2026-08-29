import React from 'react';
import { 
  GraduationCap, 
  Sparkles, 
  ShieldCheck, 
  Github, 
  Twitter, 
  Linkedin, 
  ExternalLink,
  BookOpen,
  ArrowUp
} from 'lucide-react';

interface FooterSectionProps {
  onStartChat: () => void;
  onOpenAdmin: () => void;
  onExploreKnowledge: () => void;
}

export const FooterSection: React.FC<FooterSectionProps> = ({
  onStartChat,
  onOpenAdmin,
  onExploreKnowledge
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="main-footer" className="bg-[#050810] border-t border-white/10 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        
        {/* Top 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          
          {/* Brand Col (Span 2 on LG) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-heading font-bold text-2xl text-white tracking-tight">
                Campus<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">AI</span>
              </span>
            </div>

            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Your intelligent gateway to college knowledge. Connecting students and administrators through precision RAG architecture.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-mono border border-cyan-500/20">
                <ShieldCheck className="w-3.5 h-3.5" />
                FERPA & SOC-2 Ready
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 text-xs font-mono border border-purple-500/20">
                <Sparkles className="w-3.5 h-3.5" />
                Zero Hallucinations
              </span>
            </div>
          </div>

          {/* Col 1: Product */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-white text-xs uppercase tracking-wider font-mono">
              Product
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <a href="#features" className="hover:text-cyan-400 transition-colors">Features</a>
              </li>
              <li>
                <a href="#knowledge-base" className="hover:text-cyan-400 transition-colors">Knowledge Base</a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-cyan-400 transition-colors">How It Works</a>
              </li>
              <li>
                <a href="#problem-solution" className="hover:text-cyan-400 transition-colors">Architecture Comparison</a>
              </li>
            </ul>
          </div>

          {/* Col 2: For Students */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-white text-xs uppercase tracking-wider font-mono">
              For Students
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <button type="button" onClick={onStartChat} className="hover:text-cyan-400 transition-colors text-left">
                  Ask CampusAI
                </button>
              </li>
              <li>
                <button type="button" onClick={onStartChat} className="hover:text-cyan-400 transition-colors text-left">
                  Chat History
                </button>
              </li>
              <li>
                <a href="#knowledge-base" className="hover:text-cyan-400 transition-colors">
                  Sources & Citations
                </a>
              </li>
              <li>
                <a href="#capability-strip" className="hover:text-cyan-400 transition-colors">
                  Campus Domains
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: For Admins & Resources */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-white text-xs uppercase tracking-wider font-mono">
              For Admins
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <button type="button" onClick={onOpenAdmin} className="hover:text-purple-400 transition-colors text-left">
                  Dashboard
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenAdmin} className="hover:text-purple-400 transition-colors text-left">
                  Upload Documents
                </button>
              </li>
              <li>
                <button type="button" onClick={onOpenAdmin} className="hover:text-purple-400 transition-colors text-left">
                  Analytics & Gaps
                </button>
              </li>
              <li>
                <a href="#unknown-question-demo" className="hover:text-purple-400 transition-colors">
                  Guardrails & Precision
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-mono">
          <div>
            © 2026 CampusAI. AI-powered college information assistant.
          </div>

          <div className="flex items-center gap-6">
            <span className="hover:text-slate-300 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-300 cursor-pointer">Institutional Terms</span>
            <span className="hover:text-slate-300 cursor-pointer">Security Whitepaper</span>

            <button
              type="button"
              onClick={scrollToTop}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 transition-colors focus:outline-none"
              aria-label="Scroll to top"
              title="Scroll to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
