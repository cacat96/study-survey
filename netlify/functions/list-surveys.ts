import { Handler } from '@netlify/functions';
import { StudentSurvey } from '../utils/types';

const SHEET_URL = process.env.SHEET_URL || '';

interface SheetRow {
  id: string;
  studentName: string;
  createdAt: string;
  answers: string;
}

async function getFromSheet(): Promise<StudentSurvey[]> {
  if (!SHEET_URL) return [];
  
  try {
    const response = await fetch(SHEET_URL);
    const data = await response.json();
    return data.map((row: SheetRow) => ({
      id: row.id,
      studentName: row.studentName,
      createdAt: row.createdAt,
      answers: JSON.parse(row.answers),
    }));
  } catch {
    return [];
  }
}

export const handler: Handler = async (event) => {
  try {
    const surveys = await getFromSheet();
    surveys.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ success: true, surveys, total: surveys.length }),
    };
  } catch (error: any) {
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ success: true, surveys: [], total: 0, error: error.message }),
    };
  }
};