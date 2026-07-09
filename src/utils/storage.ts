import { StudentSurvey, MasteryLevel } from '@/types';
import { supabase, isSupabaseConfigured } from './supabase-client';

const STORAGE_KEY = 'survey_data';

function getLocalSurveys(): StudentSurvey[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveLocalSurveys(surveys: StudentSurvey[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(surveys));
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export async function getAllSurveys(): Promise<StudentSurvey[]> {
  const urlParams = new URLSearchParams(window.location.search);
  const importData = urlParams.get('import');
  
  if (importData) {
    try {
      const decoded = decodeURIComponent(importData);
      const imported = JSON.parse(decoded) as StudentSurvey[];
      return imported;
    } catch {
      console.warn('Failed to parse import data');
    }
  }
  
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('surveys')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.warn('Supabase error:', error);
        return getLocalSurveys();
      }
      
      return data.map((row: any) => ({
        id: row.id,
        studentName: row.student_name,
        createdAt: row.created_at,
        answers: row.answers,
      }));
    } catch {
      return getLocalSurveys();
    }
  }
  
  return getLocalSurveys();
}

export async function getSurveyById(id: string): Promise<StudentSurvey | undefined> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('surveys')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) {
        console.warn('Supabase error:', error);
      } else if (data) {
        return {
          id: data.id,
          studentName: data.student_name,
          createdAt: data.created_at,
          answers: data.answers,
        };
      }
    } catch {}
  }
  
  const surveys = getLocalSurveys();
  return surveys.find(s => s.id === id);
}

export async function getSurveyByName(name: string): Promise<StudentSurvey | undefined> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('surveys')
        .select('*')
        .ilike('student_name', name.trim())
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      
      if (error) {
        console.warn('Supabase error:', error);
      } else if (data) {
        return {
          id: data.id,
          studentName: data.student_name,
          createdAt: data.created_at,
          answers: data.answers,
        };
      }
    } catch {}
  }
  
  const surveys = getLocalSurveys();
  return surveys.find(s => s.studentName.toLowerCase() === name.trim().toLowerCase());
}

export async function checkStudentExists(name: string): Promise<StudentSurvey | undefined> {
  return getSurveyByName(name);
}

export async function saveSurvey(survey: Omit<StudentSurvey, 'id'> & { id?: string }): Promise<StudentSurvey> {
  const newSurvey: StudentSurvey = {
    id: survey.id || generateId(),
    studentName: survey.studentName,
    createdAt: survey.createdAt || new Date().toISOString(),
    answers: survey.answers,
  };
  
  let saved = false;
  
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase
        .from('surveys')
        .upsert({
          id: newSurvey.id,
          student_name: newSurvey.studentName,
          answers: newSurvey.answers,
          created_at: newSurvey.createdAt,
        });
      
      if (!error) {
        saved = true;
      }
    } catch {}
  }
  
  if (!saved) {
    const local = getLocalSurveys();
    const index = local.findIndex(s => s.id === newSurvey.id);
    if (index >= 0) {
      local[index] = newSurvey;
    } else {
      local.push(newSurvey);
    }
    saveLocalSurveys(local);
  }
  
  return newSurvey;
}

export async function deleteSurvey(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      await supabase.from('surveys').delete().eq('id', id);
      return;
    } catch {}
  }
  
  const local = getLocalSurveys();
  const filtered = local.filter(s => s.id !== id);
  saveLocalSurveys(filtered);
}

export async function clearAllSurveys(): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      await supabase.from('surveys').delete().neq('id', '');
      return;
    } catch {}
  }
  
  localStorage.removeItem(STORAGE_KEY);
}

export function generateShareLink(survey: StudentSurvey): string {
  const url = new URL(window.location.origin);
  url.pathname = '/result/personal';
  url.searchParams.set('import', encodeURIComponent(JSON.stringify([survey])));
  return url.toString();
}

export function generateCollectiveLink(surveys: StudentSurvey[]): string {
  const url = new URL(window.location.origin);
  url.pathname = '/result/collective';
  url.searchParams.set('import', encodeURIComponent(JSON.stringify(surveys)));
  return url.toString();
}

export function isCloudMode(): boolean {
  return isSupabaseConfigured();
}

export function useLocalStorage(): boolean {
  return !isCloudMode();
}