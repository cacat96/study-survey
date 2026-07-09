import { StudentSurvey, MasteryLevel } from '@/types';

const API_BASE = '/.netlify/functions';

interface ApiResponse<T> {
  success: boolean;
  survey?: StudentSurvey;
  surveys?: StudentSurvey[];
  total?: number;
  error?: string;
  message?: string;
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });
  
  const data = await response.json();
  
  if (!response.ok || !data.success) {
    throw new Error(data.error || data.message || `Request failed: ${response.status}`);
  }
  
  return data as T;
}

export async function createSurveyApi(studentName: string, answers: Record<string, MasteryLevel>): Promise<StudentSurvey> {
  const data = await request<ApiResponse<StudentSurvey>>('/create-survey', {
    method: 'POST',
    body: JSON.stringify({ studentName, answers }),
  });
  if (!data.survey) throw new Error('No survey returned');
  return data.survey;
}

export async function getSurveyApi(id: string): Promise<StudentSurvey> {
  const data = await request<ApiResponse<StudentSurvey>>(`/get-survey?id=${encodeURIComponent(id)}`);
  if (!data.survey) throw new Error('Survey not found');
  return data.survey;
}

export async function listSurveysApi(): Promise<StudentSurvey[]> {
  const data = await request<ApiResponse<StudentSurvey[]>>('/list-surveys');
  return data.surveys || [];
}

export async function deleteSurveyApi(id: string): Promise<void> {
  await request(`/delete-survey?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function isCloudMode(): boolean {
  return typeof window !== 'undefined' && 
         window.location.hostname !== 'localhost' && 
         window.location.hostname !== '127.0.0.1';
}

const SHEET_API_URL = process.env.NEXT_PUBLIC_SHEET_API_URL || '';

export async function saveToSheet(survey: StudentSurvey): Promise<boolean> {
  if (!SHEET_API_URL) return false;
  
  try {
    await fetch(SHEET_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        studentName: survey.studentName,
        answers: JSON.stringify(survey.answers),
        createdAt: survey.createdAt,
      }),
    });
    return true;
  } catch {
    return false;
  }
}

export async function loadFromSheet(): Promise<StudentSurvey[]> {
  if (!SHEET_API_URL) return [];
  
  try {
    const response = await fetch(SHEET_API_URL);
    const data = await response.json();
    return data || [];
  } catch {
    return [];
  }
}