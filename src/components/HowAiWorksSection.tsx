import React, { useState } from 'react';
import { 
  FileStack, 
  ScanText, 
  SearchCode, 
  Layers, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  Cpu, 
  ChevronRight,
  Database,
  SlidersHorizontal,
  FileCheck
} from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '../data/campusContent';
import { PipelineStep } from '../types';

export const HowAiWorksSection: React.FC = () => {
  const [activeStepIndex, setActiveStepIndex] = useState<number>(2); // Default to Smart Retrieval

  const getStepIcon = (iconName: string) => {
    switch (iconName) {
      case 'FileStack': return <FileStack className="w-5 h-5" />;
      case 'ScanText': return <ScanText className="w-5 h-5" />;
      case 'SearchCode': return <SearchCode className="w-5 h-5" />;
      case 'Layers': return <Layers className="w-5 h-5" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5" />;
      case 'CheckCircle2': return <CheckCircle2 className="w-5 h-5" />;
      default: return <Cpu className="w-5 h-5" />;
    }
  };

  const activeStep = HOW_IT_WORKS_STEPS[activeStepIndex];

  return (
    <section 
      id="how-it-works" 
      className="py-20 bg-[#FAFAF9] border-b border-stone-300 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="text-[11px] font-mono font-bold tracking-widest text-stone-500 uppercase border-l-2 border-stone-900 pl-2.5 inline-block mb-3">
            04. SYSTEM ARCHITECTURE
          </div>
          <h2 
            id="how-it-works-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 tracking-tight font-serif"
          >
            How the AI Works
          </h2>
          <p className="text-base sm:text-lg text-stone-600 mt-2 leading-relaxed">
            A deterministic 6-stage neural pipeline transforming complex institutional regulations into immediate, verifiable student answers.
          </p>
        </div>

        {/* Process Flow Stepper: Horizontal on desktop */}
        <div className="mb-10">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-3.5 relative">
            {HOW_IT_WORKS_STEPS.map((step, idx) => {
              const isActive = idx === activeStepIndex;
              const isPast = idx < activeStepIndex;

              return (
                <button
                  key={step.stepNumber}
                  type="button"
                  onClick={() => setActiveStepIndex(idx)}
                  className={`text-left p-3.5 rounded-xs border transition-all duration-200 relative group flex flex-col justify-between min-h-[135px] ${
                    isActive 
                      ? 'bg-white border-stone-900 shadow-sm ring-1 ring-stone-900' 
                      : isPast
                        ? 'bg-white border-stone-200 hover:border-stone-400 shadow-xs'
                        : 'bg-white border-stone-200 hover:border-stone-400 shadow-xs'
                  }`}
                >
                  {/* Top row: Stage number and icon */}
                  <div className="flex items-center justify-between w-full mb-2.5">
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-xs font-bold ${
                      isActive 
                        ? 'bg-stone-900 text-white' 
                        : 'bg-stone-100 text-stone-700'
                    }`}>
                      0{step.stepNumber}
                    </span>

                    <div className={`p-1.5 rounded-xs ${
                      isActive ? 'bg-stone-100 text-blue-700' : 'bg-stone-50 text-stone-500 group-hover:text-stone-900'
                    }`}>
                      {getStepIcon(step.iconName)}
                    </div>
                  </div>

                  {/* Stage title */}
                  <div>
                    <h3 className={`text-sm font-serif font-bold ${isActive ? 'text-stone-900' : 'text-stone-800'}`}>
                      {step.name}
                    </h3>
                    <p className="text-[11px] text-stone-500 mt-0.5 line-clamp-2 leading-tight">
                      {step.shortDesc}
                    </p>
                  </div>

                  {/* Connecting indicator bar on active */}
                  {isActive && (
                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-8 h-1 bg-stone-900" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Deep Dive Pipeline Stage Inspector */}
        <div className="bg-white rounded-xs border border-stone-300 p-6 sm:p-8 shadow-xs relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Col: Step Detail Breakdown (Col 7) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-xs bg-stone-100 text-stone-900 border border-stone-300">
                  STAGE 0{activeStep.stepNumber} / 06
                </span>
                <span className="text-xs font-mono uppercase tracking-wider text-stone-500 font-semibold">
                  {activeStep.badge}
                </span>
              </div>

              <h4 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
                {activeStep.name}
              </h4>

              <p className="text-sm sm:text-base text-stone-700 leading-relaxed">
                {activeStep.detail}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={activeStepIndex === 0}
                  onClick={() => setActiveStepIndex(Math.max(0, activeStepIndex - 1))}
                  className="px-4 py-2 rounded-xs bg-white border border-stone-300 text-xs font-semibold uppercase tracking-wider text-stone-800 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-xs"
                >
                  ← Previous Stage
                </button>
                <button
                  type="button"
                  disabled={activeStepIndex === HOW_IT_WORKS_STEPS.length - 1}
                  onClick={() => setActiveStepIndex(Math.min(HOW_IT_WORKS_STEPS.length - 1, activeStepIndex + 1))}
                  className="px-4 py-2 rounded-xs bg-stone-900 hover:bg-stone-800 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-1.5 shadow-xs border border-stone-900"
                >
                  <span>Next Stage</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right Col: Interactive Process Visual Blueprint (Col 5) */}
            <div className="lg:col-span-5 bg-stone-50 rounded-xs border border-stone-300 p-5 font-mono text-xs space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2 text-stone-600">
                <span className="flex items-center gap-1.5 text-stone-900 font-bold">
                  <Database className="w-3.5 h-3.5 text-blue-700" />
                  PIPELINE_EXECUTION_LOG
                </span>
                <span className="text-[10px] text-stone-700 font-bold">STATUS: READY</span>
              </div>

              <div className="space-y-2 text-stone-800">
                <div className="flex items-center justify-between text-[11px] p-2 rounded-xs bg-white border border-stone-200">
                  <span className="text-stone-500">Input Stream:</span>
                  <span className="text-stone-900 font-semibold">Institutional Knowledge Corpus</span>
                </div>
                <div className="flex items-center justify-between text-[11px] p-2 rounded-xs bg-white border border-stone-200">
                  <span className="text-stone-500">Active Operation:</span>
                  <span className="text-blue-700 font-bold">{activeStep.name}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] p-2 rounded-xs bg-white border border-stone-200">
                  <span className="text-stone-500">Grounding Constraint:</span>
                  <span className="text-stone-900 font-semibold">Zero Hallucination Strict Check</span>
                </div>
                <div className="flex items-center justify-between text-[11px] p-2 rounded-xs bg-white border border-stone-200">
                  <span className="text-stone-500">Output Target:</span>
                  <span className="text-stone-900 font-semibold">Verifiable Citation + Plain Text</span>
                </div>
              </div>

              <div className="pt-2 text-[10px] text-stone-500 border-t border-stone-200 flex items-center justify-between font-mono">
                <span>Verification Hash: SHA256-VERIFIED</span>
                <span className="text-blue-700 font-bold">LATENCY &lt; 400ms</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
