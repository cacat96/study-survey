import { StudentSurvey, MasteryLevel } from '@/types';
import { createSurveyApi, getSurveyApi, listSurveysApi, deleteSurveyApi, isCloudMode } from './api';

const STORAGE_KEY = 'survey_data';
const CACHE_KEY = 'survey_cache';
const CACHE_TTL = 60 * 1000;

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

function getCachedSurveys(): { data: StudentSurvey[]; timestamp: number } | null {
  try {
    const cache = localStorage.getItem(CACHE_KEY);
    if (!cache) return null;
    const parsed = JSON.parse(cache);
    if (Date.now() - parsed.timestamp > CACHE_TTL) return null;
    return parsed;
  } catch {
    return null;
  }
}

function setCachedSurveys(surveys: StudentSurvey[]): void {
  localStorage.setItem(CACHE_KEY, JSON.stringify({
    data: surveys,
    timestamp: Date.now(),
  }));
}

function clearCache(): void {
  localStorage.removeItem(CACHE_KEY);
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export async function getAllSurveys(): Promise<StudentSurvey[]> {
  if (isCloudMode()) {
    const cache = getCachedSurveys();
    if (cache) return cache.data;
    
    try {
      const surveys = await listSurveysApi();
      setCachedSurveys(surveys);
      return surveys;
    } catch (error) {
      console.warn('Cloud API failed, falling back to local storage:', error);
      return getLocalSurveys();
    }
  }
  return getLocalSurveys();
}

export async function getSurveyById(id: string): Promise<StudentSurvey | undefined> {
  if (isCloudMode()) {
    try {
      return await getSurveyApi(id);
    } catch (error) {
      console.warn('Cloud API failed, falling back to local storage:', error);
      const local = getLocalSurveys();
      return local.find(s => s.id === id);
    }
  }
  const local = getLocalSurveys();
  return local.find(s => s.id === id);
}

export async function saveSurvey(survey: Omit<StudentSurvey, 'id'> & { id?: string }): Promise<StudentSurvey> {
  if (isCloudMode()) {
    try {
      const saved = await createSurveyApi(survey.studentName, survey.answers);
      clearCache();
      return saved;
    } catch (error) {
      console.warn('Cloud API failed, falling back to local storage:', error);
      const newSurvey: StudentSurvey = {
        id: survey.id || generateId(),
        studentName: survey.studentName,
        createdAt: survey.createdAt || new Date().toISOString(),
        answers: survey.answers,
      };
      const local = getLocalSurveys();
      const index = local.findIndex(s => s.id === newSurvey.id);
      if (index >= 0) {
        local[index] = newSurvey;
      } else {
        local.push(newSurvey);
      }
      saveLocalSurveys(local);
      return newSurvey;
    }
  }
  
  const newSurvey: StudentSurvey = {
    id: survey.id || generateId(),
    studentName: survey.studentName,
    createdAt: survey.createdAt || new Date().toISOString(),
    answers: survey.answers,
  };
  const local = getLocalSurveys();
  const index = local.findIndex(s => s.id === newSurvey.id);
  if (index >= 0) {
    local[index] = newSurvey;
  } else {
    local.push(newSurvey);
  }
  saveLocalSurveys(local);
  return newSurvey;
}

export async function deleteSurvey(id: string): Promise<void> {
  if (isCloudMode()) {
    try {
      await deleteSurveyApi(id);
      clearCache();
      return;
    } catch (error) {
      console.warn('Cloud API failed, falling back to local storage:', error);
    }
  }
  const local = getLocalSurveys();
  const filtered = local.filter(s => s.id !== id);
  saveLocalSurveys(filtered);
}

export async function clearAllSurveys(): Promise<void> {
  clearCache();
  if (!isCloudMode()) {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function useLocalStorage(): boolean {
  return !isCloudMode();
}
