import { create } from 'zustand';
import { MasteryLevel, StudentSurvey } from '@/types';
import { saveSurvey, getSurveyById } from '@/utils/storage';
import { SUBJECTS } from '@/data/subjects';

interface SurveyState {
  currentSurveyId: string | null;
  existingSurveyId: string | null;
  studentName: string;
  answers: Record<string, MasteryLevel>;
  currentSubject: string;
  isSubmitting: boolean;
  
  setStudentName: (name: string) => void;
  setExistingSurveyId: (id: string | null) => void;
  setAnswer: (pointId: string, level: MasteryLevel) => void;
  setCurrentSubject: (subject: string) => void;
  initNewSurvey: () => void;
  submitSurvey: () => Promise<string>;
  loadSurvey: (id: string) => Promise<boolean>;
  isSubjectComplete: (subjectId: string) => boolean;
  getProgress: () => number;
}

export const useSurveyStore = create<SurveyState>((set, get) => ({
  currentSurveyId: null,
  existingSurveyId: null,
  studentName: '',
  answers: {},
  currentSubject: 'chinese',
  isSubmitting: false,
  
  setStudentName: (name) => set({ studentName: name }),
  
  setExistingSurveyId: (id) => set({ existingSurveyId: id }),
  
  setAnswer: (pointId, level) => set((state) => ({
    answers: { ...state.answers, [pointId]: level },
  })),
  
  setCurrentSubject: (subject) => set({ currentSubject: subject }),
  
  initNewSurvey: () => set({
    currentSurveyId: null,
    existingSurveyId: null,
    studentName: '',
    answers: {},
    currentSubject: 'chinese',
    isSubmitting: false,
  }),
  
  submitSurvey: async () => {
    const { studentName, answers, existingSurveyId } = get();
    set({ isSubmitting: true });
    try {
      const saved = await saveSurvey({
        id: existingSurveyId || undefined,
        studentName,
        createdAt: new Date().toISOString(),
        answers,
      });
      set({ currentSurveyId: saved.id, isSubmitting: false });
      return saved.id;
    } catch (error) {
      set({ isSubmitting: false });
      throw error;
    }
  },
  
  loadSurvey: async (id) => {
    const survey = await getSurveyById(id);
    if (survey) {
      set({
        currentSurveyId: survey.id,
        existingSurveyId: survey.id,
        studentName: survey.studentName,
        answers: survey.answers,
        currentSubject: 'chinese',
      });
      return true;
    }
    return false;
  },
  
  isSubjectComplete: (subjectId) => {
    const { answers } = get();
    const subject = SUBJECTS.find(s => s.id === subjectId);
    if (!subject) return false;
    return subject.points.every(p => answers[p.id] !== undefined);
  },
  
  getProgress: () => {
    const { answers } = get();
    const total = SUBJECTS.reduce((sum, s) => sum + s.points.length, 0);
    const answered = Object.keys(answers).length;
    return total > 0 ? (answered / total) * 100 : 0;
  },
}));
