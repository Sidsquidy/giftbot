import { NextResponse } from 'next/server';
import { openai } from '@/lib/openai';

export async function POST(req: Request) {
  try {
    const { recipient, occasion, tone } = await req.json();

    const completion = await openai.chat.completions.create({
      messages: [
        { role: "system", content: "You are a helpful assistant writing gift notes." },
        { role: "user", content: `Write a short, friendly gift note.
          Recipient: ${recipient || 'Friend'}
          Occasion: ${occasion || 'Gift'}
          Tone: ${tone || 'warm, casual, human'}
          Under 50 words.
          No emojis unless appropriate.` }
      ],
      model: "gpt-4-turbo",
    });

    return NextResponse.json({ note: completion.choices[0].message.content });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'AI generation failed' }, { status: 500 });
  }
}
