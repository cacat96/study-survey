import { Handler } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import { StudentSurvey } from '../utils/types';

const STORE_NAME = 'surveys';

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const store = getStore(STORE_NAME);
    const { blobs } = await store.list();
    
    const surveys: StudentSurvey[] = [];
    for (const blob of blobs) {
      try {
        const survey = await store.get(blob.key, { type: 'json' }) as StudentSurvey;
        if (survey) {
          surveys.push(survey);
        }
      } catch (e) {
        console.warn('Failed to parse survey:', blob.key);
      }
    }
    
    // Sort by creation date, newest first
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
    console.error('List surveys error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal server error', message: error.message }),
    };
  }
};