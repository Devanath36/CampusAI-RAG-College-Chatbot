import React, { useEffect, useState } from 'react';
import { 
  Search, 
  Cpu, 
  Database, 
  CheckCircle2, 
  Layers, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useSystemStatus } from '../../context/SystemStatusContext';

interface RagRetrievalVisualizerProps {
  query?: string;
  onComplete?: () => void;
}

export const RagRetrievalVisualizer: React.FC<RagRetrievalVisualizerProps> = ({
  query = 'Processing student inquiry...',
  onComplete
}) => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const { metrics, statistics } = useSystemStatus();

  const totalChunks = statistics?.totalChunks ?? metrics?.totalChunks ?? 0;
  const totalDocs = statistics?.totalDocuments ?? metrics?.totalDocuments ?? 0;

  const steps = [
    { 
      label: '🔎 Searching college knowledge...', 
      icon: Search, 
      detail: 'Tokenizing query terms' 
    },
    { 
      label: 'Query embedded (768-dim vector)', 
      icon: Cpu, 
      detail: 'Dense neural representation generated' 
    },
    { 
      label: totalChunks > 0 ? `Searching ${totalChunks.toLocaleString()} knowledge chunks` : 'Searching knowledge vector store', 
      icon: Database, 
      detail: totalDocs > 0 ? `Cosine similarity ranking across ${totalDocs} verified documents` : 'Vector database similarity comparison' 
    },
    { 
      label: 'Relevant sources matched & filtered', 
      icon: Layers, 
      detail: 'Ranking highest relevance document passages' 
    },
    { 
      label: '✓ Relevant context retrieved', 
      icon: CheckCircle2, 
      detail: 'Synthesizing grounded response...' 
    }
  ];

  useEffect(() => {
    const timer1 = setTimeout(() => setCurrentStep(1), 350);
    const timer2 = setTimeout(() => setCurrentStep(2), 700);
    const timer3 = setTimeout(() => setCurrentStep(3), 1100);
    const timer4 = setTimeout(() => {
      setCurrentStep(4);
      if (onComplete) onComplete();
    }, 1500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [onComplete]);

  return (
    <div className="p-4 rounded-2xl bg-[#0C1427]/90 border border-cyan-500/30 shadow-xl space-y-3 font-mono text-xs max-w-xl animate-fadeIn">
      
      {/* Top indicator */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-2 text-cyan-300 font-bold">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
          <span>CampusAI RAG Pipeline In Action</span>
        </div>
        <span className="text-[10px] text-slate-400">Step {currentStep + 1} of 5</span>
      </div>

      {/* Progress sequence */}
      <div className="space-y-2">
        {steps.map((step, idx) => {
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;
          const isPending = idx > currentStep;
          const Icon = step.icon;

          if (idx > currentStep + 1) return null; // Show only up to next step for clean UI

          return (
            <div 
              key={idx}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all duration-300 ${
                isCurrent 
                  ? 'bg-cyan-500/15 border border-cyan-500/40 text-cyan-200 shadow-sm' 
                  : isDone 
                  ? 'text-slate-400 bg-white/5 opacity-80' 
                  : 'text-slate-400 opacity-40'
              }`}
            >
              <div className={`p-1.5 rounded-lg ${isCurrent ? 'bg-cyan-500/20 text-cyan-300' : isDone ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800'}`}>
                <Icon className={`w-3.5 h-3.5 ${isCurrent ? 'animate-pulse' : ''}`} />
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-semibold ${isCurrent ? 'text-white' : ''}`}>
                    {step.label}
                  </span>
                  {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                {isCurrent && (
                  <p className="text-[10px] text-cyan-400/80 mt-0.5">{step.detail}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer live status */}
      <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400 border-t border-white/5">
        <span className="truncate max-w-[280px]">Target: "{query}"</span>
        <span className="text-cyan-400 animate-pulse font-bold">RAG Retrieval Active</span>
      </div>
    </div>
  );
};
