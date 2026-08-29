import { NextResponse } from 'next/server';
import { processAIChatRequest } from '@/lib/ai';

export async function POST(req: Request) {
  try {
    const { prompt, role } = await req.json();
    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const aiResult = await processAIChatRequest(prompt, role);
    return NextResponse.json(aiResult);
  } catch (error) {
    return NextResponse.json({ error: 'AI engine failure' }, { status: 500 });
  }
}
