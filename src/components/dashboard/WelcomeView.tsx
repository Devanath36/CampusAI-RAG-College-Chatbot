import React, { useState } from 'react';
import { 
  GraduationCap, 
  BookOpen, 
  ShieldCheck, 
  Sparkles, 
  Database,
  ArrowRight,
  AlertCircle,
  FileText,
  DollarSign,
  Building,
  Briefcase,
  Users,
  Compass,
  CheckCircle2,
  ChevronRight,
  HelpCircle
} from 'lucide-react';
import { CAMPUS_CATEGORIES, CampusCategory, CATEGORY_DETAILS } from '../../constants/categories';

interface WelcomeViewProps {
  onStartChat: () => void;
  onViewKnowledgeBase: () => void;
  onSelectCategoryQuery?: (query: string, category: CampusCategory) => void;
  isKnowledgeBaseEmpty?: boolean;
}

const CATEGORY_ICONS: Record<CampusCategory, React.ComponentType<{ className?: string }>> = {
  'Admissions': GraduationCap,
  'Academic & Exams': BookOpen,
  'Fees & Scholarships': DollarSign,
  'Hostel & Facilities': Building,
  'Library': FileText,
  'Placement & Internship': Briefcase,
  'Student Policies': ShieldCheck,
  'Clubs & Events': Users,
};

export const WelcomeView: React.FC<WelcomeViewProps> = ({
  onStartChat,
  onViewKnowledgeBase,
  onSelectCategoryQuery,
  isKnowledgeBaseEmpty = false,
}) => {
  const [selectedChip, setSelectedChip] = useState<CampusCategory | null>(null);

  const handleChipClick = (cat: CampusCategory) => {
    setSelectedChip((prev) => (prev === cat ? null : cat));
  };

  const handleExecuteQuestion = (question: string, cat: CampusCategory) => {
    if (onSelectCategoryQuery) {
      onSelectCategoryQuery(question, cat);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 flex flex-col items-center text-center animate-fadeIn">
      
      {/* Brand Icon */}
      <div className="relative mb-5">
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-2xl shadow-cyan-500/20 border border-white/20">
          <GraduationCap className="w-8 h-8 sm:w-10 sm:h-10" />
        </div>
        <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-[#0A0F1E] flex items-center justify-center text-[10px] text-white font-bold">
          ✓
        </span>
      </div>

      {/* Main Welcome Message */}
      <div className="space-y-3 mb-6 max-w-xl">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
          Hi! 👋 Welcome to CampusAI
        </h1>
        
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
          I'm your official college information assistant. Ask me questions grounded directly in verified campus regulations, bylaws, and official handbooks.
        </p>

        <p className="text-xs text-cyan-300/90 font-medium">
          Explore topics below or type your question in the chat bar:
        </p>
      </div>

      {/* If Knowledge base is empty banner */}
      {isKnowledgeBaseEmpty && (
        <div 
          id="kb-empty-banner"
          className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start space-x-3 text-left max-w-md animate-fadeIn"
        >
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-amber-200">Knowledge base is empty</div>
            <p className="text-slate-400 mt-0.5">
              An administrator needs to upload college documents before CampusAI can retrieve specific answers.
            </p>
          </div>
        </div>
      )}

      {/* Category Suggestion Chips Section */}
      <div className="w-full mb-8">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center justify-center space-x-2">
          <Compass className="w-3.5 h-3.5 text-cyan-400" />
          <span>Knowledge Categories</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto">
          {CAMPUS_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat] || HelpCircle;
            const isSelected = selectedChip === cat;

            return (
              <button
                key={cat}
                id={`category-chip-${cat.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                onClick={() => handleChipClick(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center space-x-2 transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-md shadow-cyan-950 scale-105'
                    : 'bg-slate-900/80 hover:bg-slate-800 border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Category Detail & Sample Questions Panel when a chip is selected */}
        {selectedChip && (
          <div className="mt-4 p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/30 text-left max-w-xl mx-auto shadow-xl animate-fadeIn space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-cyan-300 font-mono">
                  {CATEGORY_DETAILS[selectedChip].shortName}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  Verified Topics
                </span>
              </div>
              <button
                onClick={() => setSelectedChip(null)}
                className="text-[10px] text-slate-400 hover:text-white underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>

            <p className="text-xs text-slate-300">
              {CATEGORY_DETAILS[selectedChip].description}
            </p>

            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-semibold text-slate-400">Sample Questions:</div>
              <div className="grid grid-cols-1 gap-1.5">
                {CATEGORY_DETAILS[selectedChip].sampleQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleExecuteQuestion(q, selectedChip)}
                    className="p-2 rounded-xl bg-slate-950/70 hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-200 hover:text-cyan-200 text-left flex items-center justify-between group transition-colors cursor-pointer"
                  >
                    <span className="line-clamp-1">{q}</span>
                    <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-cyan-400 transition-transform group-hover:translate-x-0.5 shrink-0 ml-2" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full max-w-md">
        <button
          id="welcome-start-chat-btn"
          onClick={onStartChat}
          className="w-full sm:w-auto flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-cyan-950/50 flex items-center justify-center space-x-2 transition-all active:scale-[0.99] cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Ask a Question</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <button
          id="welcome-view-kb-btn"
          onClick={onViewKnowledgeBase}
          className="w-full sm:w-auto flex-1 py-3 px-6 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-semibold flex items-center justify-center space-x-2 transition-all active:scale-[0.99] cursor-pointer"
        >
          <Database className="w-4 h-4 text-cyan-400" />
          <span>View Knowledge Base</span>
        </button>
      </div>

      {/* Trust Badges */}
      <div className="mt-10 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
        <span className="flex items-center gap-1.5 text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          Zero Hallucination Guarantee
        </span>
        <span>•</span>
        <span className="flex items-center gap-1.5 text-slate-400">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          Source Document Citations
        </span>
        <span>•</span>
        <span className="flex items-center gap-1.5 text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          Qdrant Vector Partitioned
        </span>
      </div>

    </div>
  );
};
