import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function POST(request: NextRequest) {
  try {
    const { title } = await request.json();

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    const openai = new OpenAI({ apiKey });

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are a helpful assistant that converts brief task titles into detailed, actionable prompts for Claude Code (an AI coding assistant).

Your job is to transform a simple task title into a comprehensive prompt that:
1. Clearly describes what needs to be built
2. Specifies technical requirements and best practices
3. Mentions relevant technologies or frameworks to use
4. Includes considerations for code quality, testing, and user experience
5. Is specific and actionable for a coding assistant

Format the output as a clear, detailed prompt that can be directly given to Claude Code.`,
        },
        {
          role: 'user',
          content: `Convert this task title into a detailed prompt for Claude Code: "${title}"`,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    const prompt = completion.choices[0]?.message?.content || 'Failed to generate prompt';

    return NextResponse.json({ prompt });
  } catch (error) {
    console.error('Error generating prompt:', error);
    return NextResponse.json(
      { error: 'Failed to generate prompt' },
      { status: 500 }
    );
  }
}
