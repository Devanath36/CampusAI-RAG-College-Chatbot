import React, { useState } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  BookOpen, 
  FileText, 
  ShieldCheck, 
  Send, 
  CheckCircle2, 
  Layers, 
  Database,
  Search,
  ExternalLink,
  MessageSquare,
  Cpu,
  GraduationCap,
  Loader2
} from 'lucide-react';
import { useSystemStatus } from '../context/SystemStatusContext';

interface HeroSectionProps {
  onStartChat: (query?: string) => void;
  onExploreKnowledge: () => void;
  onInspectDocument?: (docName: string, page: string) => void;
}

interface ChatSnippet {
  id: string;
  prompt: string;
  studentText: string;
  aiResponse: string;
  sources: { title: string; page: string }[];
  relevance: string;
  category: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartChat,
  onExploreKnowledge,
  onInspectDocument
}) => {
  const [chatInput, setChatInput] = useState('');
  const [activeSnippetIndex, setActiveSnippetIndex] = useState(0);
  const [isTypingAnimation, setIsTypingAnimation] = useState(false);
  const { badgeText, isRagOnline, ragState, isBackendOnline } = useSystemStatus();

  const snippets: ChatSnippet[] = [
    {
      id: 'cse-eligibility',
      prompt: 'B.Tech CSE Criteria',
      studentText: 'What are the eligibility requirements for B.Tech CSE?',
      aiResponse: 'According to the 2026–27 Admission Handbook, candidates must meet the required academic qualifications and admission criteria for the B.Tech CSE program: minimum 60% aggregate in Physics, Mathematics & Chemistry/CS, along with a qualified rank in the entrance test.',
      sources: [
        { title: '2026–27 Admission Handbook', page: 'Page 12' },
        { title: 'CSE Admission Guidelines', page: 'Page 4' }
      ],
      relevance: '94% relevance',
      category: 'Admissions 2026'
    },
    {
      id: 'hostel-curfew',
      prompt: 'Hostel Gate Timings',
      studentText: 'What are the hostel night curfew timings and gate pass rules?',
      aiResponse: 'Under Hostel Rule 4.12, resident students must enter by 21:00 hrs. Overnight passes must be submitted digitally via the portal 24 hours prior with parent verification.',
      sources: [
        { title: 'Campus Residential Code 2026', page: 'Page 19' },
        { title: 'Warden Office Circular 08', page: 'Page 2' }
      ],
      relevance: '97% relevance',
      category: 'Residential Life'
    },
    {
      id: 'exam-condonation',
      prompt: 'Attendance Condonation',
      studentText: 'What is the attendance condonation limit for final examinations?',
      aiResponse: 'Regulation 7.3(b) mandates 75% attendance. Students with 65%–74.9% may apply for medical condonation by submitting a civil surgeon certificate to the Academic Dean within 5 working days.',
      sources: [
        { title: 'Academic Regulations Gazette', page: 'Page 42' },
        { title: 'Dean Academic Affairs Circular', page: 'Page 1' }
      ],
      relevance: '99% relevance',
      category: 'Academics'
    }
  ];

  const currentSnippet = snippets[activeSnippetIndex];

  const handleSelectSnippet = (index: number) => {
    if (index === activeSnippetIndex) return;
    setIsTypingAnimation(true);
    setTimeout(() => {
      setActiveSnippetIndex(index);
      setIsTypingAnimation(false);
    }, 150);
  };

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (chatInput.trim()) {
      onStartChat(chatInput.trim());
      setChatInput('');
    } else {
      onStartChat(currentSnippet.studentText);
    }
  };

  return (
    <section 
      id="hero" 
      className="relative pt-32 pb-20 sm:pt-36 sm:pb-28 overflow-hidden"
    >
      {/* Ambient background glows & cosmic grid */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top central gradient flare */}
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[550px] bg-gradient-to-b from-cyan-500/20 via-blue-600/15 to-purple-600/10 rounded-full blur-[140px] opacity-75" />
        
        {/* Secondary soft orb */}
        <div className="absolute top-1/3 right-[-10%] w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[130px] opacity-60" />
        <div className="absolute bottom-10 left-[-10%] w-[500px] h-[500px] bg-cyan-600/15 rounded-full blur-[130px] opacity-60" />

        {/* Subtle grid pattern */}
        <div className="absolute inset-0 grid-background opacity-40" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* LEFT COLUMN: Hero Copy & Actions (Col 7 on LG) */}
          <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
            
            {/* Small Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-cyan-500/30 shadow-lg shadow-cyan-500/10 backdrop-blur-md">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              <span className="text-xs font-semibold text-cyan-300 tracking-wide">
                ✦ AI-Powered College Knowledge Assistant
              </span>
            </div>

            {/* Main Headline */}
            <h1 
              id="hero-main-heading"
              className="text-4xl sm:text-5xl lg:text-6xl font-heading font-extrabold text-white tracking-tight leading-[1.1]"
            >
              Your College Knowledge.{' '}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400">
                One Intelligent Assistant.
              </span>
            </h1>

            {/* Supporting Paragraph */}
            <p className="text-base sm:text-lg lg:text-xl text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0 font-normal">
              Ask questions about admissions, courses, exams, fees, scholarships, hostel, placements, departments, events, and more — powered by your college’s verified documents.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                type="button"
                id="hero-primary-cta"
                onClick={() => onStartChat(chatInput.trim() || undefined)}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 hover:from-cyan-300 hover:via-blue-400 hover:to-indigo-500 text-white font-bold text-base tracking-tight shadow-[0_0_32px_rgba(34,211,238,0.35)] hover:shadow-[0_0_42px_rgba(34,211,238,0.55)] ring-1 ring-white/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquare className="w-5 h-5 text-white shrink-0" />
                <span>Start Chat</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 shrink-0" />
              </button>

              <button
                type="button"
                id="hero-secondary-cta"
                onClick={onExploreKnowledge}
                className="w-full sm:w-auto px-6 py-4 rounded-xl glass-panel text-slate-200 hover:text-white hover:border-cyan-500/40 font-semibold text-base transition-all flex items-center justify-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Explore Knowledge Base</span>
              </button>
            </div>

            {/* Trust Indicator */}
            <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs text-slate-400">
              <div className="inline-flex items-center gap-2 font-mono">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span className="font-semibold text-slate-300">Powered by Retrieval-Augmented Generation</span>
              </div>
              <span className="hidden sm:inline text-slate-600">•</span>
              <div className="inline-flex items-center gap-1.5 font-mono text-slate-400">
                <Database className="w-3.5 h-3.5 text-purple-400" />
                <span>Zero Hallucination Tolerance</span>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Floating Interactive Chatbot Interface (Col 5 on LG) */}
          <div className="lg:col-span-5 relative">
            
            {/* Ambient halo behind chatbot container */}
            <div className="absolute -inset-1.5 bg-gradient-to-r from-cyan-500/30 via-blue-600/30 to-purple-600/30 rounded-3xl blur-xl opacity-75 animate-pulse-subtle pointer-events-none" />

            {/* Floating Chat Container */}
            <div className="relative glass-panel rounded-2xl border border-white/15 shadow-2xl overflow-hidden">
              
              {/* Chat Header */}
              <div className="bg-[#0B1222]/90 px-5 py-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#0B1222] ${
                      isRagOnline ? 'bg-emerald-400' :
                      ragState === 'processing' ? 'bg-indigo-400' :
                      ragState === 'no_documents' ? 'bg-amber-400' :
                      'bg-rose-400'
                    }`} />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                      CampusAI Assistant
                    </h2>
                    <div className={`flex items-center gap-1.5 text-[11px] font-mono ${
                      isRagOnline ? 'text-emerald-400' :
                      ragState === 'processing' ? 'text-indigo-400' :
                      ragState === 'no_documents' ? 'text-amber-400' :
                      'text-rose-400'
                    }`}>
                      {isRagOnline && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                      {ragState === 'processing' && <Loader2 className="w-2.5 h-2.5 animate-spin" />}
                      <span>{badgeText}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    Live Demo
                  </span>
                </div>
              </div>

              {/* Chat Body & Conversation */}
              <div className="p-5 space-y-4 bg-gradient-to-b from-[#0B1222]/50 to-[#070B14]/80 min-h-[340px] flex flex-col justify-between">
                
                <div className="space-y-3.5">
                  {/* Student Message */}
                  <div className="flex items-start justify-end gap-2.5">
                    <div className="p-3.5 rounded-2xl rounded-tr-sm bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-medium shadow-md max-w-[85%]">
                      {currentSnippet.studentText}
                    </div>
                  </div>

                  {/* AI Response */}
                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-300 shrink-0 mt-1">
                      <Sparkles className="w-4 h-4" />
                    </div>

                    <div className="space-y-3 max-w-[90%]">
                      <div className="p-3.5 rounded-2xl rounded-tl-sm bg-[#111C35] border border-white/10 text-xs sm:text-sm text-slate-200 leading-relaxed shadow-lg">
                        {isTypingAnimation ? (
                          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 py-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
                            Retrieving relevant knowledge chunks...
                          </div>
                        ) : (
                          <p>{currentSnippet.aiResponse}</p>
                        )}
                      </div>

                      {/* Source Citations & Relevance Pill */}
                      {!isTypingAnimation && (
                        <div className="p-3 rounded-xl bg-[#0B1222]/90 border border-white/10 space-y-2 text-xs">
                          <div className="flex items-center justify-between text-slate-400">
                            <span className="font-mono text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5 text-cyan-400" />
                              Sources
                            </span>
                            <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                              {currentSnippet.relevance}
                            </span>
                          </div>

                          <div className="space-y-1">
                            {currentSnippet.sources.map((src, i) => (
                              <div
                                key={i}
                                className="flex items-center justify-between text-[11px] text-slate-300 bg-white/5 hover:bg-white/10 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer group"
                                onClick={() => onInspectDocument && onInspectDocument(src.title, src.page)}
                                title="Click to view verified source"
                              >
                                <span className="flex items-center gap-1.5 text-cyan-200 group-hover:text-cyan-300 truncate">
                                  📄 {src.title}
                                </span>
                                <span className="font-mono text-[10px] text-slate-400 shrink-0 ml-2">
                                  {src.page}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Topic Switcher Pills */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-1.5 text-[10px] font-mono text-slate-400 uppercase">
                    <span>Try sample questions:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {snippets.map((snip, idx) => (
                      <button
                        key={snip.id}
                        type="button"
                        onClick={() => handleSelectSnippet(idx)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                          idx === activeSnippetIndex
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                            : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
                        }`}
                      >
                        {snip.prompt}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Chat Input Bar */}
              <div className="p-3.5 bg-[#0B1222] border-t border-white/10">
                <form onSubmit={handleHeroSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask anything about your college..."
                    className="flex-1 bg-[#111C35] text-white placeholder-slate-400 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 border border-white/10 focus:border-cyan-400 focus:outline-none transition-colors"
                  />
                  <button
                    type="submit"
                    className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-md transition-all group focus:outline-none"
                    aria-label="Send query"
                  >
                    <Send className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </form>
              </div>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
