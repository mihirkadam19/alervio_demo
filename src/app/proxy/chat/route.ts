import { NextRequest } from 'next/server';

// The chatbot now runs in the FastAPI backend (LangGraph agent at POST /chat).
// This route just forwards requests so the frontend API stays the same.
const CHAT_BACKEND_URL = process.env.CHAT_BACKEND_URL || 'http://127.0.0.1:8000';

export async function POST(req: NextRequest) {
  try {
    const { input, profile, threadId } = await req.json();
    if (!input || typeof input !== 'string') {
      return Response.json({ error: 'Invalid input' }, { status: 400 });
    }

    const res = await fetch(`${CHAT_BACKEND_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // profile (UserProfile from src/types) is optional and forwarded as-is.
      body: JSON.stringify({
        input,
        ...(profile ? { profile } : {}),
        ...(typeof threadId === 'string' && threadId ? { thread_id: threadId } : {}),
      }),
      signal: AbortSignal.timeout(60_000),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail = typeof data?.detail === 'string' ? data.detail : `Chat backend error: HTTP ${res.status}`;
      return Response.json({ error: detail }, { status: res.status >= 500 ? 502 : res.status });
    }

    return Response.json({
      text: data.text,
      restaurants: data.restaurants ?? undefined,
      threadId: data.thread_id,
    });
  } catch (err: any) {
    return Response.json({ error: err?.message || 'Unexpected error' }, { status: 500 });
  }
}
