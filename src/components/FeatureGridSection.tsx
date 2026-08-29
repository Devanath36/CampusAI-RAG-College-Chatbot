import React from 'react';
import { 
  MessageSquare, 
  BookOpen, 
  Search, 
  Paperclip, 
  ShieldCheck, 
  History, 
  Globe, 
  UserCheck, 
  Sparkles,
  ArrowUpRight
} from 'lucide-react';

interface FeatureGridSectionProps {
  onFeatureClick?: (featureTitle: string) => void;
}

export const FeatureGridSection: React.FC<FeatureGridSectionProps> = ({
  onFeatureClick
}) => {
  const features = [
    {
      id: 'chat',
      icon: MessageSquare,
      title: 'Intelligent Chat',
      description: 'Ask natural-language questions about your college.',
      detail: 'Context-aware dialogue that handles follow-ups, complex criteria, and multi-department questions.',
      tag: 'Core Assistant',
      color: 'text-cyan-400',
      borderGlow: 'hover:border-cyan-500/50'
    },
    {
      id: 'doc-intelligence',
      icon: BookOpen,
      title: 'Document Intelligence',
      description: 'Turn PDFs, notices, regulations, and FAQs into searchable knowledge.',
      detail: 'Parses complex university tables, admission fee charts, and tiered regulatory clauses effortlessly.',
      tag: 'OCR & Parser',
      color: 'text-blue-400',
      borderGlow: 'hover:border-blue-500/50'
    },
    {
      id: 'semantic-search',
      icon: Search,
      title: 'Semantic Search',
      description: 'Find relevant information based on meaning, not just keywords.',
      detail: 'Understands synonyms and student phrasing (e.g., "attending exams with low attendance" maps to "medical condonation bylaws").',
      tag: 'Vector Search',
      color: 'text-purple-400',
      borderGlow: 'hover:border-purple-500/50'
    },
    {
      id: 'source-references',
      icon: Paperclip,
      title: 'Source References',
      description: 'Every answer can show the documents and pages used.',
      detail: 'Clickable citations that reveal the exact paragraph and page number from the official academic handbook.',
      tag: 'Auditable Proof',
      color: 'text-emerald-400',
      borderGlow: 'hover:border-emerald-500/50'
    },
    {
      id: 'grounded-answers',
      icon: ShieldCheck,
      title: 'Grounded Answers',
      description: 'The assistant avoids inventing information when the knowledge base doesn’t contain an answer.',
      detail: 'Strict confidence thresholding ensures high precision. If a rule does not exist in official files, it says so directly.',
      tag: 'Zero Hallucination',
      color: 'text-rose-400',
      borderGlow: 'hover:border-rose-500/50'
    },
    {
      id: 'conversation-history',
      icon: History,
      title: 'Conversation History',
      description: 'Students can continue previous conversations.',
      detail: 'Resumes prior threads and maintains inquiry context across sessions with privacy-partitioned local storage.',
      tag: 'Thread Continuity',
      color: 'text-amber-400',
      borderGlow: 'hover:border-amber-500/50'
    },
    {
      id: 'multilingual',
      icon: Globe,
      title: 'Multilingual',
      description: 'Support students asking questions in multiple languages.',
      detail: 'Allows domestic and international students to inquire in English, Spanish, Hindi, French, and regional tongues.',
      tag: 'Global Access',
      color: 'text-teal-400',
      borderGlow: 'hover:border-teal-500/50'
    },
    {
      id: 'admin-management',
      icon: UserCheck,
      title: 'Admin Knowledge Management',
      description: 'Administrators can upload, update, replace, and remove college documents.',
      detail: 'Live knowledge base versioning, re-indexing triggers, and analytics on most frequently asked student queries.',
      tag: 'Governance',
      color: 'text-sky-400',
      borderGlow: 'hover:border-sky-500/50'
    }
  ];

  return (
    <section 
      id="features" 
      className="py-24 bg-[#070B14] relative overflow-hidden"
    >
      {/* Background flare */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-cyan-600/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Institutional Capability Matrix</span>
          </div>

          <h2 
            id="features-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-white tracking-tight"
          >
            Everything Students Need. One Knowledge Layer.
          </h2>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Enterprise-grade RAG infrastructure built specifically for the accuracy and governance demands of modern universities.
          </p>
        </div>

        {/* 8 Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.id}
                onClick={() => onFeatureClick && onFeatureClick(feat.title)}
                className={`rounded-2xl p-6 glass-panel-subtle hover:bg-[#0D1529]/90 border border-white/10 ${feat.borderGlow} transition-all duration-300 flex flex-col justify-between group cursor-pointer hover:scale-[1.02]`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-xl bg-white/5 border border-white/10 ${feat.color} group-hover:scale-110 transition-transform`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/5 group-hover:text-slate-200">
                      {feat.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-heading font-bold text-white group-hover:text-cyan-300 transition-colors flex items-center justify-between">
                      <span>{feat.title}</span>
                      <ArrowUpRight className="w-4 h-4 text-slate-500 opacity-0 group-hover:opacity-100 group-hover:text-cyan-300 transition-all" />
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/5 text-[11px] text-slate-400 leading-relaxed font-mono">
                  {feat.detail}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
