import React, { useState } from 'react';
import { 
  Upload, 
  Cpu, 
  Search, 
  Sparkles, 
  ArrowRight, 
  FileText, 
  Layers, 
  Database, 
  CheckCircle2, 
  FileCheck2,
  Code
} from 'lucide-react';

export const HowItWorksSection: React.FC = () => {
  const [activeStep, setActiveStep] = useState<number>(0);

  const steps = [
    {
      step: '01',
      title: 'Upload',
      action: 'Document Ingestion',
      icon: Upload,
      color: 'from-cyan-500 to-blue-500',
      badgeBg: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
      description: 'College administrators upload PDFs, notices, regulations, FAQs, and academic documents.',
      details: [
        'Supports multipage handbooks, circulars & syllabi',
        'Automatic optical layout & table recognition',
        'Version-controlled document updates'
      ]
    },
    {
      step: '02',
      title: 'Understand',
      action: 'Semantic Chunking & Embedding',
      icon: Cpu,
      color: 'from-blue-500 to-indigo-500',
      badgeBg: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
      description: 'CampusAI extracts, cleans, chunks, and converts the documents into searchable knowledge.',
      details: [
        'Dense vector embeddings with high dimensional mapping',
        'Preserves hierarchical section numbers & clause headers',
        'Generates metadata tags per department and domain'
      ]
    },
    {
      step: '03',
      title: 'Retrieve',
      action: 'Hybrid Semantic Search',
      icon: Search,
      color: 'from-indigo-500 to-purple-500',
      badgeBg: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30',
      description: 'When a student asks a question, the system finds the most relevant information using semantic search.',
      details: [
        'Hybrid vector cosine similarity + BM25 keyword matching',
        'Top-K reranking isolates exact official clauses',
        'Threshold gating filters out irrelevant passages'
      ]
    },
    {
      step: '04',
      title: 'Answer',
      action: 'Grounded Synthesis & Citations',
      icon: Sparkles,
      color: 'from-purple-500 to-pink-500',
      badgeBg: 'bg-purple-500/10 text-purple-300 border-purple-500/30',
      description: 'The AI generates a grounded response using the retrieved college information and displays its sources.',
      details: [
        'Zero speculative answers or external hallucinations',
        'Direct link to official document title & page number',
        'Multi-lingual explanation with student-friendly phrasing'
      ]
    }
  ];

  return (
    <section 
      id="how-it-works" 
      className="py-24 bg-[#0A0F1D] border-y border-white/10 relative overflow-hidden"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[300px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[600px] h-[300px] bg-cyan-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
            <Layers className="w-3.5 h-3.5" />
            <span>Retrieval-Augmented Generation Architecture</span>
          </div>

          <h2 
            id="how-it-works-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-white tracking-tight"
          >
            From College Documents to Intelligent Answers
          </h2>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            How CampusAI turns hundreds of static university PDFs into a responsive, zero-hallucination conversational knowledge engine.
          </p>
        </div>

        {/* 4-Step Process Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          
          {steps.map((item, index) => {
            const Icon = item.icon;
            const isHovered = activeStep === index;
            return (
              <div 
                key={item.step}
                onMouseEnter={() => setActiveStep(index)}
                className={`relative rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between cursor-pointer ${
                  isHovered 
                    ? 'bg-gradient-to-b from-[#131F3B] to-[#0D1529] border border-cyan-500/40 shadow-xl shadow-cyan-500/10 scale-[1.02]' 
                    : 'glass-panel-subtle hover:border-white/20'
                }`}
              >
                {/* Step Marker Badge */}
                <div className="flex items-center justify-between mb-5">
                  <span className="text-2xl font-mono font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
                    {item.step}
                  </span>
                  
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${item.color} text-white shadow-md shadow-cyan-500/20`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-heading font-bold text-white tracking-tight">
                      {item.title}
                    </h3>
                  </div>

                  <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border inline-block ${item.badgeBg}`}>
                    {item.action}
                  </span>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-1">
                    {item.description}
                  </p>
                </div>

                {/* Interactive bullet details */}
                <div className="mt-6 pt-4 border-t border-white/10 space-y-1.5 text-[11px] text-slate-400 font-mono">
                  {item.details.map((detail, dIdx) => (
                    <div key={dIdx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{detail}</span>
                    </div>
                  ))}
                </div>

                {/* Connector Arrow (Visible on desktop between cards) */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute -right-3.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-[#0A0F1D] border border-cyan-500/40 text-cyan-400 flex items-center justify-center shadow-md">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })}

        </div>

        {/* Live Pipeline Flow Graphic Bar */}
        <div className="mt-12 p-6 rounded-2xl glass-panel border border-white/10 bg-gradient-to-r from-cyan-950/30 via-slate-900/60 to-purple-950/30 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono">
          <div className="flex items-center gap-3 text-cyan-300">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            <span className="font-bold text-slate-200">RAG GUARANTEE:</span>
            <span>Every response is grounded in retrieved document chunks before output generation.</span>
          </div>

          <div className="flex items-center gap-2 text-slate-400">
            <Database className="w-4 h-4 text-purple-400" />
            <span>Zero Unverified Hallucinations</span>
          </div>
        </div>

      </div>
    </section>
  );
};
