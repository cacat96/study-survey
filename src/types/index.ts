export type MasteryLevel = 'full' | 'basic' | 'partial' | 'none';

export const MASTERY_LEVELS: Record<MasteryLevel, { label: string; score: number; color: string; bgColor: string }> = {
  full: { label: '完全掌握', score: 4, color: 'text-emerald-600', bgColor: 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100' },
  basic: { label: '基本掌握', score: 3, color: 'text-blue-600', bgColor: 'bg-blue-50 border-blue-200 hover:bg-blue-100' },
  partial: { label: '部分掌握', score: 2, color: 'text-amber-600', bgColor: 'bg-amber-50 border-amber-200 hover:bg-amber-100' },
  none: { label: '不会', score: 1, color: 'text-rose-600', bgColor: 'bg-rose-50 border-rose-200 hover:bg-rose-100' },
};

export interface KnowledgePoint {
  id: string;
  code: string;
  content: string;
  module: string;
}

export interface SubjectConfig {
  id: string;
  name: string;
  icon: string;
  color: string;
  gradient: string;
  points: KnowledgePoint[];
}

export interface StudentSurvey {
  id: string;
  studentName: string;
  createdAt: string;
  answers: Record<string, MasteryLevel>;
}

export interface SubjectStats {
  subjectId: string;
  subjectName: string;
  avgScore: number;
  fullCount: number;
  basicCount: number;
  partialCount: number;
  noneCount: number;
  totalPoints: number;
}

export interface PointStats {
  pointId: string;
  pointContent: string;
  pointCode: string;
  subjectId: string;
  subjectName: string;
  module: string;
  avgScore: number;
  masteryRate: number;
  fullCount: number;
  basicCount: number;
  partialCount: number;
  noneCount: number;
}
