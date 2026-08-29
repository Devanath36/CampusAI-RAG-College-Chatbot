import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Search, 
  Clock, 
  Bot, 
  AlertTriangle, 
  XCircle, 
  Brain, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck,
  ArrowRight,
  Database,
  Layers,
  Cpu,
  FileCheck,
  Check,
  Zap,
  ArrowDown
} from 'lucide-react';

interface ProblemSolutionSectionProps {
  onTryCampusAI?: () => void;
}

interface WorkflowStep {
  id: number;
  label: string;
  subLabel: string;
  icon: React.ReactNode;
  accentColor: string;
  borderColor: string;
  bgGlow: string;
  badge: string;
  description: string;
  visualTag: string;
}

export const ProblemSolutionSection: React.FC<ProblemSolutionSectionProps> = ({
  onTryCampusAI
}) => {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const workflowSteps: WorkflowStep[] = [
    {
      id: 1,
      label: "College Documents",
      subLabel: "Official PDFs & notices",
      icon: <FileText className="w-5 h-5 text-cyan-400" />,
      accentColor: "text-cyan-400",
      borderColor: "border-cyan-500/40",
      bgGlow: "bg-cyan-500/10",
      badge: "Step 01",
      description: "College administration uploads institutional regulations, fee structures, exam bylaws, and hostel rules.",
      visualTag: "Input Source"
    },
    {
      id: 2,
      label: "Text Processing",
      subLabel: "Chunking & parsing",
      icon: <Cpu className="w-5 h-5 text-blue-400" />,
      accentColor: "text-blue-400",
      borderColor: "border-blue-500/40",
      bgGlow: "bg-blue-500/10",
      badge: "Step 02",
      description: "Documents are parsed into coherent semantic chunks and prepared for high-dimensional vector embeddings.",
      visualTag: "Vector Pipeline"
    },
    {
      id: 3,
      label: "Semantic Search",
      subLabel: "Vector similarity match",
      icon: <Database className="w-5 h-5 text-indigo-400" />,
      accentColor: "text-indigo-400",
      borderColor: "border-indigo-500/40",
      bgGlow: "bg-indigo-500/10",
      badge: "Step 03",
      description: "When a student asks a question, the vector database calculates cosine similarity across all indexed chunks.",
      visualTag: "Knowledge Base"
    },
    {
      id: 4,
      label: "Relevant Information",
      subLabel: "Filtered exact excerpts",
      icon: <Layers className="w-5 h-5 text-purple-400" />,
      accentColor: "text-purple-400",
      borderColor: "border-purple-500/40",
      bgGlow: "bg-purple-500/10",
      badge: "Step 04",
      description: "Only verified passages matching the question with high relevance confidence are extracted as context.",
      visualTag: "Context Isolation"
    },
    {
      id: 5,
      label: "AI Answer",
      subLabel: "Grounded synthesis",
      icon: <Brain className="w-5 h-5 text-cyan-300" />,
      accentColor: "text-cyan-300",
      borderColor: "border-cyan-400/50",
      bgGlow: "bg-cyan-500/20",
      badge: "Step 05",
      description: "The generative AI synthesizes a clear, direct answer strictly using the retrieved college facts.",
      visualTag: "Grounded LLM"
    },
    {
      id: 6,
      label: "Verified Sources",
      subLabel: "Page numbers & citations",
      icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
      accentColor: "text-emerald-400",
      borderColor: "border-emerald-500/40",
      bgGlow: "bg-emerald-500/10",
      badge: "Step 06",
      description: "Every generated answer links directly to the specific document, section, and page for instant verification.",
      visualTag: "100% Verifiable"
    }
  ];

  // Subtle auto-looping animation through the 6 RAG stages
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % workflowSteps.length);
    }, 2800);

    return () => clearInterval(interval);
  }, [isPaused, workflowSteps.length]);

  return (
    <section 
      id="problem-solution" 
      className="py-20 lg:py-28 bg-[#070B14] relative overflow-hidden border-b border-white/5"
    >
      {/* Background ambient lighting effects */}
      <div className="absolute top-10 left-1/4 -translate-x-1/2 w-[500px] h-[350px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 translate-x-1/2 w-[500px] h-[350px] bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[700px] h-[250px] bg-cyan-500/10 rounded-full blur-[160px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Search & Retrieval Comparison</span>
          </div>

          <h2 
            id="problem-solution-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight"
          >
            How College Information Is Found
          </h2>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl mx-auto">
            Compare manual search, generic public AI, and CampusAI's grounded Retrieval-Augmented Generation.
          </p>
        </div>

        {/* Clear Problem vs Solution Grouping Header */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-4">
          <div className="md:col-span-2 flex items-center gap-2 px-2 text-xs font-mono uppercase tracking-wider text-slate-400">
            <XCircle className="w-4 h-4 text-rose-400" />
            <span>The Limitations (Manual Search & Generic AI)</span>
          </div>
          <div className="hidden md:flex items-center gap-2 px-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            <span>The Solution (Grounded RAG)</span>
          </div>
        </div>

        {/* 3 Comparison Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch mb-16">
          
          {/* CARD 1: Traditional Search */}
          <div 
            id="card-traditional-search"
            className="rounded-2xl p-6 sm:p-7 bg-[#0D1529]/80 border border-white/10 flex flex-col justify-between relative group hover:border-slate-700 transition-all shadow-lg"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                  <FileText className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/20">
                  Manual Method
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Traditional Search
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Students search college information manually across multiple documents.
                </p>
              </div>

              {/* Simple Points */}
              <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center text-xs shrink-0">•</span>
                  <span>Open multiple PDFs</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center text-xs shrink-0">•</span>
                  <span>Search notices manually</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center text-xs shrink-0">•</span>
                  <span>Check different document versions</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center text-xs shrink-0">•</span>
                  <span>Takes more time</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-white/10 text-xs font-mono text-rose-300/90 flex items-center gap-2">
              <Clock className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Manual and time-consuming</span>
            </div>
          </div>

          {/* CARD 2: Generic AI */}
          <div 
            id="card-generic-ai"
            className="rounded-2xl p-6 sm:p-7 bg-[#0D1529]/80 border border-white/10 flex flex-col justify-between relative group hover:border-slate-700 transition-all shadow-lg"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  <Bot className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  Ungrounded LLM
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Generic AI
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  General AI does not automatically know your college's private information.
                </p>
              </div>

              {/* Simple Points */}
              <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center text-xs shrink-0">•</span>
                  <span>Uses general information</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center text-xs shrink-0">•</span>
                  <span>May give incorrect college details</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center text-xs shrink-0">•</span>
                  <span>Does not know institution-specific policies</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center text-xs shrink-0">•</span>
                  <span>May not provide reliable document sources</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-white/10 text-xs font-mono text-amber-300/90 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Not connected to college knowledge</span>
            </div>
          </div>

          {/* CARD 3: CampusAI (Recommended Choice) */}
          <div 
            id="card-campusai-rag"
            className="rounded-2xl p-6 sm:p-7 bg-gradient-to-b from-[#101C38] via-[#0D162E] to-[#091024] border-2 border-cyan-500/50 shadow-2xl shadow-cyan-500/20 flex flex-col justify-between relative group scale-[1.01] transition-all"
          >
            {/* Glowing Accent Badge */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-[11px] font-mono font-bold uppercase tracking-wider shadow-lg flex items-center gap-1.5 whitespace-nowrap">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Recommended Choice</span>
            </div>

            <div className="space-y-5">
              <div className="flex items-center justify-between pt-1">
                <div className="p-3 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 shadow-inner">
                  <Brain className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  RAG Architecture
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                  CampusAI
                  <CheckCircle2 className="w-5 h-5 text-cyan-400" />
                </h3>
                <p className="text-xs text-cyan-200/90 leading-relaxed">
                  AI-powered answers grounded in your actual college documents.
                </p>
              </div>

              {/* Simple Points */}
              <ul className="space-y-3 text-xs sm:text-sm text-slate-200">
                <li className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-md bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <strong className="font-semibold text-white">Searches uploaded college documents</strong>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-md bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Finds relevant information</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-md bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Generates grounded answers</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-md bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Shows real sources</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-4 border-t border-cyan-500/30 flex items-center justify-between">
              <span className="text-xs font-mono text-cyan-300 font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                RAG-powered and source-based
              </span>

              {onTryCampusAI && (
                <button
                  type="button"
                  onClick={onTryCampusAI}
                  className="text-xs font-bold text-white bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-sm"
                >
                  <span>Try Chat</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* ANIMATED RAG WORKFLOW VISUALIZATION (LIGHTWEIGHT, PROFESSIONAL, CLEAR)   */}
        {/* ========================================================================= */}
        <div 
          id="rag-workflow-visualization"
          className="rounded-3xl bg-[#0B1224] border border-cyan-500/30 p-6 sm:p-8 lg:p-10 shadow-2xl relative overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

          {/* Workflow Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold tracking-widest uppercase">
                <Zap className="w-4 h-4 text-cyan-400" />
                <span>Live RAG Architecture Flow</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                How CampusAI Grounded Answers Are Created
              </h3>
            </div>

            {/* Step Selector / Indicator */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-slate-400 hidden sm:inline-block mr-2">
                Click any step to inspect:
              </span>
              <div className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-xl border border-white/10">
                {workflowSteps.map((step, idx) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`w-7 h-7 rounded-lg text-xs font-mono font-bold transition-all flex items-center justify-center ${
                      idx === activeStep
                        ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/40 scale-105'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                    title={step.label}
                  >
                    0{step.id}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Horizontal 6-Step Visual Diagram */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 relative mb-8">
            {workflowSteps.map((step, idx) => {
              const isActive = idx === activeStep;
              const isPast = idx < activeStep;

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`text-left p-4 rounded-2xl border transition-all duration-300 relative flex flex-col justify-between min-h-[140px] group ${
                    isActive
                      ? `${step.bgGlow} ${step.borderColor} border-2 shadow-xl shadow-cyan-950/50 -translate-y-1`
                      : isPast
                        ? 'bg-[#0F172A]/70 border-white/10 hover:border-slate-600'
                        : 'bg-[#0F172A]/40 border-white/5 hover:border-slate-700 opacity-80 hover:opacity-100'
                  }`}
                >
                  {/* Top line with step badge and status glow */}
                  <div className="flex items-center justify-between w-full mb-3">
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                      isActive 
                        ? 'bg-cyan-400 text-slate-950 font-bold' 
                        : 'bg-white/5 text-slate-400'
                    }`}>
                      0{step.id}
                    </span>

                    <div className={`p-2 rounded-xl border transition-colors ${
                      isActive 
                        ? `${step.bgGlow} ${step.borderColor}` 
                        : 'bg-white/5 border-white/5 text-slate-400 group-hover:text-white'
                    }`}>
                      {step.icon}
                    </div>
                  </div>

                  {/* Step Labels */}
                  <div>
                    <h4 className={`text-xs sm:text-sm font-bold tracking-tight mb-0.5 ${
                      isActive ? 'text-white' : 'text-slate-300'
                    }`}>
                      {step.label}
                    </h4>
                    <p className={`text-[11px] font-mono leading-tight ${
                      isActive ? step.accentColor : 'text-slate-400'
                    }`}>
                      {step.subLabel}
                    </p>
                  </div>

                  {/* Active bottom pulse indicator */}
                  {isActive && (
                    <div className="absolute -bottom-1 left-4 right-4 h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 rounded-full animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Step Deep-Dive Showcase Box */}
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#111B34] to-[#0F172A] border border-cyan-500/20 shadow-inner flex flex-col md:flex-row md:items-center justify-between gap-6">
            
            <div className="flex items-start gap-4">
              <div className="p-3.5 rounded-2xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 shrink-0">
                {workflowSteps[activeStep].icon}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                    {workflowSteps[activeStep].visualTag}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    Stage {workflowSteps[activeStep].id} of 6
                  </span>
                </div>
                <h4 className="text-base sm:text-lg font-bold text-white">
                  {workflowSteps[activeStep].label} — {workflowSteps[activeStep].subLabel}
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                  {workflowSteps[activeStep].description}
                </p>
              </div>
            </div>

            {/* Live Visual Indicator Flow */}
            <div className="shrink-0 flex items-center gap-3 self-end md:self-center">
              <div className="text-right hidden sm:block">
                <span className="text-[10px] font-mono text-slate-400 block">Verification Status</span>
                <span className="text-xs font-bold font-mono text-emerald-400 flex items-center justify-end gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Grounded & Deterministic
                </span>
              </div>

              {onTryCampusAI && (
                <button
                  type="button"
                  onClick={onTryCampusAI}
                  className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs font-mono transition-all shadow-lg shadow-cyan-950/50 flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Experience RAG</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>

          {/* Quick Flow Caption */}
          <div className="mt-4 text-center text-[11px] font-mono text-slate-400">
            <span>Flow: </span>
            <span className="text-cyan-300">Documents</span> → 
            <span className="text-blue-300"> Chunking</span> → 
            <span className="text-indigo-300"> Semantic Search</span> → 
            <span className="text-purple-300"> Context</span> → 
            <span className="text-cyan-300"> AI Answer</span> → 
            <span className="text-emerald-300 font-bold"> Verified Sources</span>
          </div>

        </div>

      </div>
    </section>
  );
};
