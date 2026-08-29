import React, { useState } from 'react';
import { 
  GraduationCap, 
  BookOpen, 
  FileCheck, 
  CreditCard, 
  Home, 
  Library as LibraryIcon, 
  Briefcase, 
  Award, 
  ShieldAlert, 
  CalendarDays,
  Sparkles,
  ArrowUpRight,
  Search
} from 'lucide-react';
import { KNOWLEDGE_DOMAINS } from '../data/campusContent';
import { KnowledgeDomain } from '../types';

interface KnowledgeDomainsSectionProps {
  onSelectDomain: (domain: KnowledgeDomain) => void;
}

export const KnowledgeDomainsSection: React.FC<KnowledgeDomainsSectionProps> = ({ onSelectDomain }) => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [selectedDomainId, setSelectedDomainId] = useState<string>('admissions');

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'GraduationCap': return <GraduationCap className="w-5 h-5" />;
      case 'BookOpen': return <BookOpen className="w-5 h-5" />;
      case 'FileCheck': return <FileCheck className="w-5 h-5" />;
      case 'CreditCard': return <CreditCard className="w-5 h-5" />;
      case 'Home': return <Home className="w-5 h-5" />;
      case 'Library': return <LibraryIcon className="w-5 h-5" />;
      case 'Briefcase': return <Briefcase className="w-5 h-5" />;
      case 'Award': return <Award className="w-5 h-5" />;
      case 'ShieldAlert': return <ShieldAlert className="w-5 h-5" />;
      case 'CalendarDays': return <CalendarDays className="w-5 h-5" />;
      default: return <BookOpen className="w-5 h-5" />;
    }
  };

  const selectedDomain = KNOWLEDGE_DOMAINS.find(d => d.id === selectedDomainId) || KNOWLEDGE_DOMAINS[0];

  return (
    <section 
      id="knowledge-domains" 
      className="py-20 bg-[#FAFAF9] border-b border-stone-300 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-12">
          <div className="text-[11px] font-mono font-bold tracking-widest text-stone-500 uppercase border-l-2 border-stone-900 pl-2.5 mb-3">
            02. KNOWLEDGE DOMAINS
          </div>
          <h2 
            id="knowledge-domains-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-stone-900 tracking-tight font-serif mb-3"
          >
            Everything You Need to Know
          </h2>
          <p className="text-base sm:text-lg text-stone-600 leading-relaxed">
            ESA Campus AI is structured across 10 specialized institutional knowledge repositories. Each domain maps directly to verified university publications, bylaws, and official departmental records.
          </p>
        </div>

        {/* Asymmetrical Master-Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Interactive Domain Switcher & Grid (Col 7) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-mono uppercase tracking-wider text-stone-500 font-semibold mb-2">
              Select Knowledge Domain to Inspect
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {KNOWLEDGE_DOMAINS.map((domain) => {
                const isSelected = domain.id === selectedDomainId;
                return (
                  <button
                    key={domain.id}
                    type="button"
                    onClick={() => {
                      setSelectedDomainId(domain.id);
                      onSelectDomain(domain);
                    }}
                    className={`text-left p-4 rounded-xs transition-all duration-200 border relative overflow-hidden group ${
                      isSelected
                        ? 'bg-white border-stone-900 shadow-sm ring-1 ring-stone-900'
                        : 'bg-white hover:bg-stone-50 border-stone-200 hover:border-stone-400 shadow-xs'
                    }`}
                  >
                    {/* Active indicator line */}
                    {isSelected && (
                      <div className="absolute top-0 left-0 bottom-0 w-1 bg-stone-900" />
                    )}

                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className={`p-2 rounded-xs ${
                        isSelected 
                          ? 'bg-stone-900 text-white' 
                          : 'bg-stone-100 text-stone-700 group-hover:text-stone-900 group-hover:bg-stone-200'
                      } transition-colors`}>
                        {getIcon(domain.iconName)}
                      </div>
                      
                      <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-xs bg-stone-100 border border-stone-200 text-stone-600">
                        {domain.badge}
                      </span>
                    </div>

                    <h3 className="font-serif font-bold text-base text-stone-900 group-hover:text-blue-700 transition-colors">
                      {domain.name}
                    </h3>
                    <p className="text-xs text-stone-600 mt-1 line-clamp-2 leading-relaxed">
                      {domain.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Deep Domain Inspector & Topic Breakdown (Col 5) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="bg-white rounded-xs border border-stone-300 p-6 sm:p-7 shadow-xs relative overflow-hidden">
              
              {/* Header of the Selected Domain */}
              <div className="flex items-center justify-between border-b border-stone-200 pb-5 mb-5">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xs bg-stone-900 text-white">
                    {getIcon(selectedDomain.iconName)}
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-blue-700 font-semibold">
                      {selectedDomain.category}
                    </span>
                    <h4 className="text-2xl font-serif font-bold text-stone-900">
                      {selectedDomain.name}
                    </h4>
                  </div>
                </div>

                <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-xs bg-stone-100 border border-stone-300 text-stone-700">
                  {selectedDomain.badge}
                </span>
              </div>

              {/* Detailed Description */}
              <div className="space-y-4">
                <div>
                  <h5 className="text-xs font-mono uppercase text-stone-500 font-semibold mb-1">
                    Domain Overview
                  </h5>
                  <p className="text-sm text-stone-700 leading-relaxed">
                    {selectedDomain.description}
                  </p>
                </div>

                {/* Sub-Topics Tagged to this Domain */}
                <div>
                  <h5 className="text-xs font-mono uppercase text-stone-500 font-semibold mb-2">
                    Verified Handbook Coverage
                  </h5>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedDomain.keyTopics.map((topic, i) => (
                      <div 
                        key={i}
                        className="flex items-center gap-2 p-2.5 rounded-xs bg-stone-50 border border-stone-200 text-xs font-medium text-stone-800"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-700" />
                        <span className="truncate">{topic}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Query Grounding Guarantee */}
                <div className="p-3.5 rounded-xs bg-stone-50 border border-stone-200 text-xs text-stone-700 space-y-1">
                  <div className="font-semibold text-stone-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-700" />
                    Strict Grounding Guarantee
                  </div>
                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    All inquiries concerning {selectedDomain.name.toLowerCase()} are answered strictly with citations from authorized institutional statutes, gazettes, and guidelines.
                  </p>
                </div>

                {/* Direct Action */}
                <button
                  type="button"
                  onClick={() => {
                    const askSection = document.getElementById('ask-college');
                    if (askSection) {
                      askSection.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="w-full py-3 px-4 rounded-xs bg-stone-900 hover:bg-stone-800 border border-stone-900 text-white font-semibold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 group shadow-xs"
                >
                  <span>Query {selectedDomain.name} Knowledge Base</span>
                  <ArrowUpRight className="w-4 h-4 text-stone-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
