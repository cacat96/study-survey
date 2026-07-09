import { SUBJECTS } from '@/data/subjects';
import SubjectIcon from './SubjectIcon';
import { Check } from 'lucide-react';

interface SubjectStepperProps {
  currentSubject: string;
  completedSubjects: string[];
}

export default function SubjectStepper({ currentSubject, completedSubjects }: SubjectStepperProps) {
  return (
    <div className="flex items-center justify-between gap-1 sm:gap-2">
      {SUBJECTS.map((subject, index) => {
        const isActive = subject.id === currentSubject;
        const isCompleted = completedSubjects.includes(subject.id);
        
        return (
          <div key={subject.id} className="flex-1 flex flex-col items-center">
            <div
              className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                isActive
                  ? `bg-gradient-to-br ${subject.gradient} text-white shadow-lg scale-110`
                  : isCompleted
                  ? 'bg-emerald-500 text-white'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {isCompleted ? (
                <Check className="w-5 h-5 sm:w-6 sm:h-6" />
              ) : (
                <SubjectIcon iconName={subject.icon} className="w-5 h-5 sm:w-6 sm:h-6" />
              )}
            </div>
            <span className={`mt-1.5 text-xs font-medium ${isActive ? 'text-gray-800' : 'text-gray-400'}`}>
              {subject.name}
            </span>
            {index < SUBJECTS.length - 1 && (
              <div
                className={`hidden sm:block absolute top-6 left-[calc(50%+24px)] w-[calc(100%-48px)] h-0.5 ${
                  isCompleted ? 'bg-emerald-500' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
