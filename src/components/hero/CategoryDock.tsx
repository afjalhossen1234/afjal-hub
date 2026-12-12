import React from 'react';
import { 
  Globe, 
  Wrench, 
  Cpu, 
  ShieldCheck, 
  GraduationCap, 
  Gamepad2,
  Code
} from 'lucide-react';
import { CategoryId } from '../../types/website';
import { useLanguage } from '../../context/LanguageContext';

interface CategoryDockProps {
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
}

export const CategoryDock: React.FC<CategoryDockProps> = ({
  selectedCategory,
  onSelectCategory
}) => {
  const { language } = useLanguage();

  const dockItems: { id: CategoryId; name: string; nameBn: string; icon: React.ReactNode; color: string }[] = [
    {
      id: 'websites',
      name: 'Websites',
      nameBn: 'ওয়েবসাইট',
      icon: <Globe className="w-5 h-5 sm:w-6 sm:h-6" />,
      color: 'from-blue-500 to-cyan-400'
    },
    {
      id: 'tools',
      name: 'Tools',
      nameBn: 'টুলস',
      icon: <Wrench className="w-5 h-5 sm:w-6 sm:h-6" />,
      color: 'from-cyan-400 to-teal-400'
    },
    {
      id: 'ai-tools',
      name: 'AI Tools',
      nameBn: 'এআই টুলস',
      icon: <Cpu className="w-5 h-5 sm:w-6 sm:h-6" />,
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'security',
      name: 'Security',
      nameBn: 'সিকিউরিটি',
      icon: <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />,
      color: 'from-emerald-400 to-cyan-500'
    },
    {
      id: 'education',
      name: 'Education',
      nameBn: 'শিক্ষা',
      icon: <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />,
      color: 'from-amber-400 to-orange-500'
    },
    {
      id: 'games',
      name: 'Games',
      nameBn: 'গেমস',
      icon: <Gamepad2 className="w-5 h-5 sm:w-6 sm:h-6" />,
      color: 'from-violet-400 to-fuchsia-500'
    }
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 mt-8 sm:mt-12">
      <div className="glass-dock rounded-2xl sm:rounded-3xl p-2 sm:p-3 border border-cyan-500/30">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
          {dockItems.map((item) => {
            const isSelected = selectedCategory === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectCategory(item.id)}
                className={`flex flex-col items-center justify-center p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl transition-all duration-300 group ${
                  isSelected
                    ? 'bg-gradient-to-b from-blue-600/40 to-cyan-500/30 border border-cyan-400 shadow-glow-cyan transform -translate-y-1'
                    : 'bg-slate-900/40 hover:bg-slate-800/60 border border-slate-800/80 hover:border-cyan-500/40'
                }`}
              >
                {/* Icon wrapper with glow */}
                <div className={`p-2 rounded-xl transition-all duration-300 ${
                  isSelected 
                    ? `bg-gradient-to-tr ${item.color} text-white shadow-lg` 
                    : 'text-cyan-400 group-hover:text-cyan-300 group-hover:scale-110'
                }`}>
                  {item.icon}
                </div>

                {/* Label */}
                <span className={`text-xs font-semibold mt-1.5 transition-colors ${
                  isSelected ? 'text-white' : 'text-slate-300 group-hover:text-white'
                }`}>
                  {language === 'bn' ? item.nameBn : item.name}
                </span>

                {/* Tiny glowing indicator dot */}
                {isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1 shadow-glow-cyan"></span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
