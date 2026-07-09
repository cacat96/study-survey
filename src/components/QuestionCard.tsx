import { KnowledgePoint, MasteryLevel, MASTERY_LEVELS } from '@/types';
import { Check, AlertCircle } from 'lucide-react';

interface QuestionCardProps {
  point: KnowledgePoint;
  index: number;
  selectedLevel: MasteryLevel | undefined;
  onSelect: (level: MasteryLevel) => void;
  highlight?: boolean;
}

export default function QuestionCard({ point, index, selectedLevel, onSelect, highlight }: QuestionCardProps) {
  const levels: MasteryLevel[] = ['full', 'basic', 'partial', 'none'];
  
  return (
    <div className={`bg-white rounded-xl border-2 p-5 shadow-sm hover:shadow-md transition-all duration-300 ${
      highlight ? 'border-rose-300 bg-rose-50/30' : 'border-gray-100'
    }`}>
      <div className="flex items-start gap-3 mb-4">
        <span className={`flex-shrink-0 w-7 h-7 rounded-full text-white text-sm font-medium flex items-center justify-center ${
          highlight ? 'bg-rose-500' : 'bg-gradient-to-br from-slate-700 to-slate-900'
        }`}>
          {point.code}
        </span>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="text-gray-800 font-medium leading-relaxed">{point.content}</p>
            {highlight && (
              <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 animate-pulse" />
            )}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full">
              {point.module}
            </span>
            {highlight && (
              <span className="inline-block px-2 py-0.5 bg-rose-100 text-rose-600 text-xs rounded-full font-medium">
                未作答
              </span>
            )}
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {levels.map((level) => {
          const config = MASTERY_LEVELS[level];
          const isSelected = selectedLevel === level;
          
          return (
            <button
              key={level}
              onClick={() => onSelect(level)}
              className={`relative px-3 py-2.5 rounded-lg border-2 text-sm font-medium transition-all duration-200 ${
                isSelected
                  ? `${config.bgColor} border-current ring-2 ring-offset-1 ring-current/30 scale-[1.02]`
                  : highlight
                    ? 'bg-white border-rose-200 text-gray-600 hover:border-rose-300 hover:bg-rose-50'
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
              } ${config.color}`}
            >
              {isSelected && (
                <Check className="absolute top-1 right-1 w-4 h-4" />
              )}
              <span className="block">{config.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
