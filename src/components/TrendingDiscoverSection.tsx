import React, { useState } from 'react';
import { 
  Compass, 
  GraduationCap, 
  BookOpen, 
  FileCheck, 
  Home, 
  Briefcase, 
  Award, 
  ArrowRight, 
  ChevronRight,
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { DISCOVER_TOPICS } from '../data/campusContent';
import { DiscoverTopic } from '../types';

interface TrendingDiscoverSectionProps {
  onSelectPrompt: (promptText: string) => void;
}

export const TrendingDiscoverSection: React.FC<TrendingDiscoverSectionProps> = ({ onSelectPrompt }) => {
  const [selectedTopicId, setSelectedTopicId] = useState<string>('admissions');

  const getTopicIcon = (iconName: string) => {
    switch (iconName) {
      case 'GraduationCap': return <GraduationCap className="w-5 h-5" />;
      case 'BookOpen': return <BookOpen className="w-5 h-5" />;
      case 'FileCheck': return <FileCheck className="w-5 h-5" />;
      case 'Home': return <Home className="w-5 h-5" />;
      case 'Briefcase': return <Briefcase className="w-5 h-5" />;
      case 'Award': return <Award className="w-5 h-5" />;
      default: return <Compass className="w-5 h-5" />;
    }
  };

  const selectedTopic = DISCOVER_TOPICS.find(t => t.id === selectedTopicId) || DISCOVER_TOPICS[0];

  return (
    <section 
      id="discover" 
      className="py-20 bg-[#FAFAF9] border-b border-stone-300 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <div className="text-[11px] font-mono font-bold tracking-widest text-stone-500 uppercase border-l-2 border-stone-900 pl-2.5 inline-block mb-3">
            10. STRUCTURED DISCOVERY
          </div>
          <h2 
            id="discover-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 tracking-tight font-serif"
          >
            Explore Your College Knowledge
          </h2>
          <p className="text-base sm:text-lg text-stone-600 mt-2 leading-relaxed">
            Browse through core institutional categories to find common regulatory questions, policy overviews, and official procedural steps.
          </p>
        </div>

        {/* Discovery Category Pills Bar */}
        <div className="flex flex-wrap gap-2 mb-8">
          {DISCOVER_TOPICS.map((topic) => {
            const isSelected = topic.id === selectedTopicId;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedTopicId(topic.id)}
                className={`px-4 py-2.5 rounded-xs font-semibold text-xs sm:text-sm transition-all flex items-center gap-2 border ${
                  isSelected
                    ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                    : 'bg-white text-stone-700 border-stone-300 hover:border-stone-400'
                }`}
              >
                {getTopicIcon(topic.iconName)}
                <span>{topic.name}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Category Deep-Dive Grid */}
        <div className="bg-white rounded-xs border border-stone-300 p-6 sm:p-8 shadow-xs space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-200 pb-5 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xs bg-stone-100 text-stone-900 border border-stone-200">
                {getTopicIcon(selectedTopic.iconName)}
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase text-blue-700 font-bold tracking-wider">
                  Knowledge Domain Catalog
                </span>
                <h3 className="text-2xl font-serif font-bold text-stone-900">
                  {selectedTopic.name} Regulations & Guidelines
                </h3>
              </div>
            </div>

            <p className="text-xs text-stone-600 max-w-md">
              {selectedTopic.scopeNote}
            </p>
          </div>

          {/* Sample Questions within Category */}
          <div>
            <span className="text-xs font-mono uppercase text-stone-500 font-bold mb-3 block">
              Representative Institutional Inquiry Pathways:
            </span>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {selectedTopic.sampleQuestions.map((question, qIdx) => (
                <div
                  key={qIdx}
                  className="p-5 rounded-xs bg-[#FAFAF9] border border-stone-200 hover:border-stone-400 transition-all flex flex-col justify-between group shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between text-stone-400 mb-2">
                      <HelpCircle className="w-4 h-4 text-blue-700" />
                      <span className="text-[10px] font-mono font-bold text-stone-500">0{qIdx + 1}</span>
                    </div>
                    <p className="text-sm text-stone-800 leading-relaxed font-serif">
                      "{question}"
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectPrompt(question);
                      const askSection = document.getElementById('ask-college');
                      if (askSection) {
                        askSection.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="mt-4 pt-3 border-t border-stone-200 text-xs font-semibold text-blue-700 hover:text-stone-900 flex items-center justify-between transition-colors"
                  >
                    <span>Test This Query</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
