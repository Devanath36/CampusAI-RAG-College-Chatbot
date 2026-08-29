import React from 'react';
import { 
  GraduationCap, 
  BookOpen, 
  FileCheck2, 
  CreditCard, 
  Home, 
  Briefcase, 
  Award, 
  CalendarDays,
  Sparkles
} from 'lucide-react';

interface CapabilityStripProps {
  onSelectCategory?: (category: string) => void;
}

export const CapabilityStrip: React.FC<CapabilityStripProps> = ({ onSelectCategory }) => {
  const capabilities = [
    { name: 'Admissions', icon: GraduationCap, color: 'text-cyan-400', bg: 'hover:border-cyan-500/40' },
    { name: 'Courses', icon: BookOpen, color: 'text-blue-400', bg: 'hover:border-blue-500/40' },
    { name: 'Exams', icon: FileCheck2, color: 'text-amber-400', bg: 'hover:border-amber-500/40' },
    { name: 'Fees', icon: CreditCard, color: 'text-emerald-400', bg: 'hover:border-emerald-500/40' },
    { name: 'Hostel', icon: Home, color: 'text-rose-400', bg: 'hover:border-rose-500/40' },
    { name: 'Placements', icon: Briefcase, color: 'text-purple-400', bg: 'hover:border-purple-500/40' },
    { name: 'Scholarships', icon: Award, color: 'text-orange-400', bg: 'hover:border-orange-500/40' },
    { name: 'Academic Calendar', icon: CalendarDays, color: 'text-sky-400', bg: 'hover:border-sky-500/40' },
  ];

  return (
    <section 
      id="capability-strip" 
      className="relative z-20 py-6 border-y border-white/10 bg-[#0A0F1D]/80 backdrop-blur-md"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar py-1">
          {capabilities.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                onClick={() => onSelectCategory && onSelectCategory(item.name)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl glass-panel-subtle hover:bg-white/5 border border-white/5 ${item.bg} transition-all shrink-0 cursor-pointer group`}
              >
                <div className={`p-1.5 rounded-lg bg-white/5 ${item.color} group-hover:scale-110 transition-transform`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-200 group-hover:text-white whitespace-nowrap">
                  {item.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
