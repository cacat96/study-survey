export type MasteryLevel = 'full' | 'basic' | 'partial' | 'none';

export interface StudentSurvey {
  id: string;
  studentName: string;
  createdAt: string;
  answers: Record<string, MasteryLevel>;
}