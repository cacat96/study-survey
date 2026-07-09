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
    const id = event.queryStringParameters?.id;

    if (!id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing survey id' }),
      };
    }

    const store = getStore(STORE_NAME);
    const survey = await store.get(id, { type: 'json' }) as StudentSurvey | null;

    if (!survey) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'Survey not found' }),
      };
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({ success: true, survey }),
    };
  } catch (error: any) {
    console.error('Get survey error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal server error', message: error.message }),
    };
  }
};