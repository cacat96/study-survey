import { BookOpen, Calculator, Languages, Atom, FlaskConical, Leaf, LucideIcon } from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  BookOpen,
  Calculator,
  Languages,
  Atom,
  FlaskConical,
  Leaf,
};

interface SubjectIconProps {
  iconName: string;
  className?: string;
}

export default function SubjectIcon({ iconName, className = '' }: SubjectIconProps) {
  const Icon = iconMap[iconName] || BookOpen;
  return <Icon className={className} />;
}
