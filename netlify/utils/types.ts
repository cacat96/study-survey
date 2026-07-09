export type MasteryLevel = 'full' | 'basic' | 'partial' | 'none';

export interface StudentSurvey {
  id: string;
  studentName: string;
  createdAt: string;
  answers: Record<string, MasteryLevel>;
}

export interface FaunaDocument<T> {
  ref: {
    id: string;
  };
  data: T;
  ts: number;
}
