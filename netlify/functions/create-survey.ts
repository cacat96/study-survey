import { Handler } from '@netlify/functions';
import { StudentSurvey } from '../utils/types';

const SHEET_URL = process.env.SHEET_URL || '';

interface SheetRow {
  id: string;
  studentName: string;
  createdAt: string;
  answers: string;
}

async function appendToSheet(data: SheetRow): Promise<boolean> {
  if (!SHEET_URL) return false;
  
  try {
    const response = await fetch(SHEET_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.ok;
  } catch {
    return false;
  }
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

async function deleteFromSheet(id: string): Promise<boolean> {
  if (!SHEET_URL) return false;
  
  try {
    const response = await fetch(`${SHEET_URL}?id=${id}`, { method: 'DELETE' });
    return response.ok;
  } catch {
    return false;
  }
}

export const handler: Handler = async (event) => {
  if (event.httpMethod === 'POST') {
    try {
      const body = JSON.parse(event.body || '{}');
      const { studentName, answers } = body;

      if (!studentName || !answers || typeof answers !== 'object') {
        return {
          statusCode: 400,
          body: JSON.stringify({ error: 'Missing required fields' }),
        };
      }

      const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
      const now = new Date().toISOString();

      const newSurvey: StudentSurvey = {
        id,
        studentName: studentName.trim(),
        createdAt: now,
        answers,
      };

      await appendToSheet({
        id,
        studentName: studentName.trim(),
        createdAt: now,
        answers: JSON.stringify(answers),
      });

      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ success: true, survey: newSurvey }),
      };
    } catch (error: any) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Internal server error', message: error.message }),
      };
    }
  }

  if (event.httpMethod === 'GET') {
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
        body: JSON.stringify({ error: 'Internal server error', message: error.message }),
      };
    }
  }

  if (event.httpMethod === 'DELETE') {
    try {
      const id = event.queryStringParameters?.id;
      if (!id) {
        return {
          statusCode: 400,
          body: JSON.stringify({ error: 'Missing survey id' }),
        };
      }

      await deleteFromSheet(id);

      return {
        statusCode: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ success: true }),
      };
    } catch (error: any) {
      return {
        statusCode: 500,
        body: JSON.stringify({ error: 'Internal server error', message: error.message }),
      };
    }
  }

  return {
    statusCode: 405,
    body: JSON.stringify({ error: 'Method not allowed' }),
  };
};