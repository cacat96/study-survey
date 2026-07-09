import { Handler } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import { StudentSurvey } from '../utils/types';

const STORE_NAME = 'surveys';

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const { studentName, answers } = body;

    if (!studentName || !answers || typeof answers !== 'object') {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required fields: studentName, answers' }),
      };
    }

    const store = getStore(STORE_NAME);
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    const now = new Date().toISOString();

    const survey: StudentSurvey = {
      id,
      studentName: studentName.trim(),
      createdAt: now,
      answers,
    };

    await store.setJSON(id, survey);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ success: true, survey }),
    };
  } catch (error: any) {
    console.error('Create survey error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal server error', message: error.message }),
    };
  }
};