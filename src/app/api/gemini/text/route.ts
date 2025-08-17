import { NextRequest, NextResponse } from 'next/server';
import { StoryContext } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { storyId, sceneId, userPrompt, context, storyContext } = body;

    if (!storyId || !sceneId || !userPrompt || !context?.recent) {
      return NextResponse.json(
        { message: 'Missing required fields: storyId, sceneId, userPrompt, or context.recent' },
        { status: 400 }
      );
    }

    const { recent, styleNotes } = context;

    if (process.env.GOOGLE_API_KEY) {
      try {
        const geminiText = await callGeminiTextAPI(userPrompt, recent, styleNotes, storyContext);
        return NextResponse.json({ text: geminiText });
      } catch (error) {
        console.error('Gemini API call failed, falling back to mock:', error);
        // Fall back to mock if Gemini fails
        const mockText = generateContextualContinuation(userPrompt, recent, styleNotes, storyContext);
        return NextResponse.json({ text: mockText });
      }
    } else {
      const mockText = generateContextualContinuation(userPrompt, recent, styleNotes, storyContext);
      return NextResponse.json({ text: mockText });
    }
  } catch (error) {
    console.error('Gemini text generation error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function callGeminiTextAPI(userPrompt: string, recent: string, styleNotes: string, storyContext: StoryContext | undefined): Promise<string> {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) throw new Error('No Gemini API key available');

  const prompt = buildTextPrompt(userPrompt, recent, styleNotes, storyContext);
  
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!generatedText) {
      throw new Error('No content generated from Gemini');
    }

    return generatedText.trim();
  } catch (error) {
    console.error('Gemini API call failed:', error);
    throw error;
  }
}

function buildTextPrompt(userPrompt: string, recent: string, styleNotes: string, storyContext: StoryContext | undefined): string {
  const context = storyContext || {
    currentScene: 'the current story situation',
    allScenes: [],
    storyArc: { beginning: '', middle: '', current: '', totalScenes: 0 },
    characters: ['the protagonist'],
    setting: 'this world',
    themes: ['personal growth']
  };

  return `You are a master storyteller continuing an existing narrative. 

STORY CONTEXT:
- Current Scene: ${context.currentScene}
- Total Scenes: ${context.storyArc.totalScenes}
- Characters: ${context.characters.join(', ')}
- Setting: ${context.setting}
- Themes: ${context.themes.join(', ')}

RECENT STORY CONTENT:
${recent}

STORY ARC:
- Beginning: ${context.storyArc.beginning.slice(0, 200)}...
- Middle: ${context.storyArc.middle.slice(0, 200)}...
- Current: ${context.storyArc.current.slice(0, 200)}...

USER REQUEST: ${userPrompt}

STYLE NOTES: ${styleNotes || 'None specified'}

REQUIREMENTS:
1. Continue the story from where it left off
2. Incorporate the user's request naturally
3. Use the existing characters, setting, and themes
4. Maintain the established tone and style
5. Create a compelling continuation that feels like a natural next chapter
6. Keep the continuation to 200-300 words
7. Ensure continuity with the established narrative

Write a compelling story continuation that seamlessly builds on the existing story.`;
}

function generateContextualContinuation(userPrompt: string, recent: string, styleNotes: string, storyContext: StoryContext | undefined): string {
  const context = storyContext?.currentScene || recent;
  const characters = storyContext?.characters || ['the protagonist'];
  const themes = storyContext?.themes || ['personal growth'];

  const continuation = `The story continued with ${userPrompt.toLowerCase()}.

${characters[0]} felt the weight of the moment as they considered their next move. The recent events had changed everything, and now they stood at a crossroads that would define not just their own path, but the fate of everyone around them.

${styleNotes ? `With ${styleNotes} guiding their thoughts, ` : ''}they took a deep breath and stepped forward into the unknown. The air seemed to crackle with possibility, and every decision carried consequences that rippled through the fabric of their world.

As they moved deeper into this new chapter of their journey, the themes of ${themes.join(' and ')} became more pronounced, shaping their choices and the challenges they would face. The story was evolving, and with it, so were they.`;

  return continuation;
}
