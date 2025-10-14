import { NextRequest } from 'next/server';
import { generateChatResponse } from '../controllers/chatbot.controller';

export async function POST(req: NextRequest) {
  try {
    const { input } = await req.json();
    if (!input || typeof input !== 'string') {
      return Response.json({ error: 'Invalid input' }, { status: 400 });
    }
    const response = await generateChatResponse(input);
    return Response.json(response);
  } catch (err: any) {
    //console.log(err.message);
    return Response.json({ error: err?.message || 'Unexpected error' }, { status: 500 });
  }
}


