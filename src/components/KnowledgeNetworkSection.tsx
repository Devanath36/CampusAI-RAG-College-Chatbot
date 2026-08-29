import React, { useState } from 'react';
import { User, HelpCircle, Database, FileText, Cpu, CheckCircle2, Network, ArrowDown, Sparkles } from 'lucide-react';

export const KnowledgeNetworkSection: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<string>('ai');

  const nodes = [
    {
      id: 'student',
      title: 'Student',
      label: 'Originator',
      icon: <User className="w-5 h-5" />,
      desc: 'Inquires via natural voice or text regarding any institutional topic.',
      color: 'from-blue-500 to-indigo-600',
      borderColor: 'border-blue-400',
      badge: 'Query Origin'
    },
    {
      id: 'question',
      title: 'Question',
      label: 'Natural Language Query',
      icon: <HelpCircle className="w-5 h-5" />,
      desc: 'Normalized semantic token stream tagged with institutional intent.',
      color: 'from-cyan-500 to-blue-500',
      borderColor: 'border-cyan-400',
      badge: 'Intent Extraction'
    },
    {
      id: 'knowledge',
      title: 'College Knowledge',
      label: 'Corpus Architecture',
      icon: <Database className="w-5 h-5" />,
      desc: '10 indexed departmental domains containing official university publications.',
      color: 'from-emerald-500 to-teal-600',
      borderColor: 'border-emerald-400',
      badge: 'Corpus Index'
    },
    {
      id: 'documents',
      title: 'Relevant Documents',
      label: 'Attributed Chunks',
      icon: <FileText className="w-5 h-5" />,
      desc: 'Targeted bylaws, syllabi, fee circulars, and handbook clauses isolated via hybrid vector search.',
      color: 'from-amber-500 to-orange-600',
      borderColor: 'border-amber-400',
      badge: 'Clause Retrieval'
    },
    {
      id: 'ai',
      title: 'AI Grounding Core',
      label: 'Synthesis Engine',
      icon: <Cpu className="w-5 h-5" />,
      desc: 'Strict non-hallucinatory synthesis matching answers directly to cited passages.',
      color: 'from-violet-500 to-purple-600',
      borderColor: 'border-violet-400',
      badge: 'Attribution Engine'
    },
    {
      id: 'answer',
      title: 'Answer + Source',
      label: 'Verifiable Delivery',
      icon: <CheckCircle2 className="w-5 h-5" />,
      desc: 'Direct plain-language explanation paired with exact document citation and page reference.',
      color: 'from-emerald-400 to-cyan-500',
      borderColor: 'border-emerald-400',
      badge: 'Final Response'
    }
  ];

  const activeNode = nodes.find(n => n.id === selectedNode) || nodes[4];

  return (
    <section 
      id="knowledge-network" 
      className="py-20 bg-white border-b border-stone-300 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="text-[11px] font-mono font-bold tracking-widest text-stone-500 uppercase border-l-2 border-stone-900 pl-2.5 inline-block mb-3">
            07. KNOWLEDGE TOPOGRAPHY
          </div>
          <h2 
            id="knowledge-network-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 tracking-tight font-serif"
          >
            The Knowledge Network
          </h2>
          <p className="text-base sm:text-lg text-stone-600 mt-2 leading-relaxed">
            Trace the exact path of information from student inquiry to verifiable official citation across our interconnected intelligence graph.
          </p>
        </div>

        {/* Interactive Nodal Visualization Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Nodal Graph Column (Col 8) */}
          <div className="lg:col-span-8 bg-[#FAFAF9] rounded-xs border border-stone-300 p-6 sm:p-7 relative shadow-xs">
            
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {nodes.map((node, i) => {
                const isSelected = selectedNode === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNode(node.id)}
                    className={`p-4 rounded-xs border text-left transition-all duration-200 relative group overflow-hidden ${
                      isSelected
                        ? 'bg-white border-stone-900 shadow-sm ring-1 ring-stone-900'
                        : 'bg-white border-stone-200 hover:border-stone-400 shadow-xs'
                    }`}
                  >
                    {/* Active Accent indicator */}
                    {isSelected && (
                      <div className="absolute top-0 left-0 right-0 h-1 bg-stone-900" />
                    )}

                    <div className="flex items-center justify-between mb-3">
                      <div className={`p-2.5 rounded-xs ${isSelected ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700'}`}>
                        {node.icon}
                      </div>
                      <span className="text-[10px] font-mono text-stone-500 px-2 py-0.5 rounded-xs bg-stone-100 border border-stone-200">
                        0{i + 1}
                      </span>
                    </div>

                    <div className="text-[10px] font-mono uppercase tracking-wider text-blue-700 font-bold mb-0.5">
                      {node.label}
                    </div>

                    <h3 className="font-serif font-bold text-base text-stone-900">
                      {node.title}
                    </h3>

                    <p className="text-xs text-stone-600 mt-1 line-clamp-2 leading-relaxed">
                      {node.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Connecting Flow Direction Bar */}
            <div className="mt-6 pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between text-xs font-mono text-stone-500 gap-2">
              <span className="flex items-center gap-1.5 text-stone-900 font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-blue-700" />
                DETERMINISTIC RETRIEVAL & ATTRIBUTION FLOW
              </span>
              <span className="uppercase">Select any node to view telemetry</span>
            </div>

          </div>

          {/* Node Inspector Sidebar (Col 4) */}
          <div className="lg:col-span-4 bg-[#FAFAF9] rounded-xs border border-stone-300 p-6 sm:p-7 shadow-xs relative overflow-hidden">
            <div className="flex items-center gap-3 border-b border-stone-200 pb-4 mb-4">
              <div className="p-3 rounded-xs bg-stone-900 text-white">
                {activeNode.icon}
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-blue-700 font-bold tracking-wider">
                  NODE TELEMETRY
                </span>
                <h4 className="text-xl font-serif font-bold text-stone-900">
                  {activeNode.title}
                </h4>
              </div>
            </div>

            <div className="space-y-4 text-xs leading-relaxed">
              <div>
                <span className="font-mono text-stone-500 uppercase text-[10px] font-bold block mb-1">
                  Functional Role
                </span>
                <p className="text-stone-700 text-sm">
                  {activeNode.desc}
                </p>
              </div>

              <div className="p-3 rounded-xs bg-white border border-stone-200 space-y-1.5">
                <span className="font-mono text-blue-700 text-[10px] font-bold uppercase block">
                  Grounding Guarantee
                </span>
                <p className="text-[11px] text-stone-600 leading-normal">
                  Information flowing through this node is authenticated against institutional tenant records with strict zero-hallucination policies.
                </p>
              </div>

              <div className="pt-2 text-[11px] font-mono text-stone-500 flex items-center justify-between border-t border-stone-200">
                <span className="font-semibold uppercase">STAGE BADGE:</span>
                <span className="text-stone-900 font-bold px-2 py-0.5 rounded-xs bg-stone-100 border border-stone-300">
                  {activeNode.badge}
                </span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
