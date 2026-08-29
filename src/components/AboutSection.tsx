import React, { useState } from 'react';
import { 
  FileText, 
  FileSearch, 
  Scissors, 
  Binary, 
  Database, 
  Search, 
  Cpu, 
  ShieldCheck, 
  ArrowDown, 
  ArrowRight,
  Sparkles,
  Layers,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const AboutSection: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [activePipelineStep, setActivePipelineStep] = useState<number | null>(null);

  const pipelineSteps = [
    {
      id: 1,
      title: 'College Documents',
      subtitle: 'Verified Ingestion',
      icon: FileText,
      color: 'from-cyan-500 to-blue-500',
      description: 'Official university PDFs, academic regulations, syllabi, fee schedules, hostel handbooks, and administrative circulars.',
      tag: 'Raw Sources'
    },
    {
      id: 2,
      title: 'Text Extraction',
      subtitle: 'Content Normalization',
      icon: FileSearch,
      color: 'from-blue-500 to-indigo-500',
      description: 'Cleans, formats, and extracts structured text while preserving section hierarchies, clause numbers, and tables.',
      tag: 'Parsing'
    },
    {
      id: 3,
      title: 'Chunking',
      subtitle: 'Context Partitioning',
      icon: Scissors,
      color: 'from-indigo-500 to-purple-500',
      description: 'Splits long documents into granular, self-contained semantic passages with document metadata and page tracking.',
      tag: 'Passages'
    },
    {
      id: 4,
      title: 'Embeddings',
      subtitle: 'Dense Vectorization',
      icon: Binary,
      color: 'from-purple-500 to-pink-500',
      description: 'Converts each text chunk into high-dimensional numerical vectors capturing semantic meaning and context.',
      tag: 'Vectors'
    },
    {
      id: 5,
      title: 'Vector Database',
      subtitle: 'Indexed Knowledge Store',
      icon: Database,
      color: 'from-pink-500 to-rose-500',
      description: 'Stores indexed embeddings for fast similarity lookups across all college departments and knowledge categories.',
      tag: 'Storage'
    },
    {
      id: 6,
      title: 'Semantic Retrieval',
      subtitle: 'Intent-Based Match',
      icon: Search,
      color: 'from-amber-500 to-orange-500',
      description: 'When a student asks a question, the engine calculates vector similarity to retrieve the most relevant passages.',
      tag: 'Search'
    },
    {
      id: 7,
      title: 'LLM',
      subtitle: 'Grounded Synthesis',
      icon: Cpu,
      color: 'from-emerald-500 to-teal-500',
      description: 'Gemini reasoning model synthesizes an exact, clear explanation using only the verified passages provided in context.',
      tag: 'Reasoning'
    },
    {
      id: 8,
      title: 'Grounded Answer + Sources',
      subtitle: 'Auditable Response',
      icon: ShieldCheck,
      color: 'from-cyan-400 to-emerald-400',
      description: 'Student receives an accurate answer complete with official document citations, regulation codes, and page numbers.',
      tag: 'Zero Hallucination'
    }
  ];

  return (
    <section 
      id="about" 
      className={`py-24 transition-colors duration-300 relative overflow-hidden ${
        isDark ? 'bg-[#0A0F1D] border-y border-white/10' : 'bg-slate-50 border-y border-slate-200'
      }`}
    >
      {/* Background ambient lighting */}
      <div className="absolute inset-0 pointer-events-none">
        <div className={`absolute top-0 right-1/4 w-[600px] h-[300px] rounded-full blur-[140px] ${
          isDark ? 'bg-indigo-600/10' : 'bg-indigo-200/40'
        }`} />
        <div className={`absolute bottom-0 left-1/4 w-[600px] h-[300px] rounded-full blur-[140px] ${
          isDark ? 'bg-cyan-600/10' : 'bg-cyan-200/40'
        }`} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-medium ${
            isDark 
              ? 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-300' 
              : 'bg-cyan-50 border border-cyan-300 text-cyan-800'
          }`}>
            <Layers className="w-3.5 h-3.5" />
            <span>Architecture & Purpose</span>
          </div>

          <h2 
            id="about-heading"
            className={`text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold tracking-tight ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            About CampusAI
          </h2>

          <p className={`text-base sm:text-lg leading-relaxed ${
            isDark ? 'text-slate-300' : 'text-slate-700'
          }`}>
            CampusAI is an AI-powered college information assistant that uses Retrieval-Augmented Generation to retrieve relevant information from college documents before generating an answer.
          </p>
        </div>

        {/* The Concrete RAG Pipeline Flow */}
        <div className={`p-6 sm:p-10 rounded-3xl border transition-all ${
          isDark 
            ? 'bg-slate-900/60 border-white/10 shadow-2xl' 
            : 'bg-white border-slate-200 shadow-xl'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-slate-200 dark:border-white/10">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-500 font-bold">
                End-To-End RAG Architecture
              </span>
              <h3 className={`text-xl sm:text-2xl font-bold mt-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                From University Documents to Grounded AI Responses
              </h3>
            </div>

            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono ${
              isDark ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            }`}>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>Strict Grounding Enforced</span>
            </div>
          </div>

          {/* Desktop/Tablet Pipeline Timeline Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-8">
            {pipelineSteps.map((step, idx) => {
              const Icon = step.icon;
              const isActive = activePipelineStep === step.id;

              return (
                <div 
                  key={step.id}
                  onMouseEnter={() => setActivePipelineStep(step.id)}
                  onMouseLeave={() => setActivePipelineStep(null)}
                  className={`relative p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                    isDark 
                      ? (isActive 
                          ? 'bg-[#121B33] border-cyan-400/60 shadow-lg shadow-cyan-500/10 scale-[1.02]' 
                          : 'bg-slate-950/50 border-white/5 hover:border-white/20') 
                      : (isActive 
                          ? 'bg-blue-50/80 border-blue-400 shadow-md scale-[1.02]' 
                          : 'bg-slate-50/80 border-slate-200 hover:border-slate-300')
                  }`}
                >
                  {/* Step Header */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                        isDark ? 'bg-white/10 text-cyan-300' : 'bg-slate-200 text-slate-700'
                      }`}>
                        Step 0{step.id}
                      </span>
                      
                      <div className={`p-2.5 rounded-xl bg-gradient-to-tr ${step.color} text-white shadow-md`}>
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>

                    <h4 className={`text-base font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {step.title}
                    </h4>

                    <span className={`text-[11px] font-mono block mt-0.5 ${isDark ? 'text-cyan-400' : 'text-blue-600'}`}>
                      {step.subtitle}
                    </span>

                    <p className={`text-xs mt-2.5 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      {step.description}
                    </p>
                  </div>

                  {/* Step Tag */}
                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/5 flex items-center justify-between text-[10px] font-mono">
                    <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Component</span>
                    <span className={`px-2 py-0.5 rounded font-semibold ${
                      isDark ? 'bg-white/5 text-slate-300' : 'bg-slate-200 text-slate-800'
                    }`}>
                      {step.tag}
                    </span>
                  </div>

                  {/* Flow arrow on desktop */}
                  {idx < pipelineSteps.length - 1 && (
                    <div className="hidden lg:flex absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-slate-900 border border-slate-700 text-cyan-400 items-center justify-center shadow">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Core Philosophy Banner */}
          <div className={`mt-8 p-5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono ${
            isDark 
              ? 'bg-slate-950/80 border-white/10 text-slate-300' 
              : 'bg-slate-100 border-slate-200 text-slate-700'
          }`}>
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>
                <strong>No Speculation:</strong> CampusAI answers only with information present in uploaded college documents.
              </span>
            </div>

            <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 font-semibold">
              <Lock className="w-3.5 h-3.5" />
              <span>Zero-Hallucination Guarantee</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
