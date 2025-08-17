import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: NextRequest) {
  try {
    const { nodeId, storyContent, nodeOrder, prompt } = await request.json();

    // Check if Gemini API key is set
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Gemini API key is not configured. Please set GEMINI_API_KEY environment variable.' },
        { status: 500 }
      );
    }

    if (!storyContent || storyContent.trim().length === 0) {
      return NextResponse.json(
        { error: 'Story content is required and cannot be empty' },
        { status: 400 }
      );
    }

    if (!nodeId) {
      return NextResponse.json(
        { error: 'Node ID is required' },
        { status: 400 }
      );
    }

    console.log('Generating scene description for node:', nodeId);
    console.log('Story content:', storyContent.substring(0, 200) + '...');

    // Use the provided prompt or create a default one
    const finalPrompt = prompt || `Create a detailed cinematic scene description for this story node:

Story Content: ${storyContent}
Node Order: #${nodeOrder}

Please generate:

1. **Detailed Scene Description** (2-3 paragraphs):
   - Visual setting and atmosphere
   - Character positioning and movements
   - Lighting and mood
   - Key visual elements

2. **Video Generation Prompt** (for AI video tools):
   - Duration: 10-15 seconds
   - Style: Cinematic, engaging
   - Camera angles and movements
   - Lighting and color grading
   - Sound design suggestions

3. **Shot Breakdown** (3-5 key shots):
   - Shot composition
   - Camera movement
   - Timing
   - Visual effects

Make it cinematic, engaging, and suitable for video production. Focus on creating a compelling visual narrative.`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    const result = await model.generateContent(finalPrompt);
    const response = await result.response;
    const text = response.text();

    console.log('Gemini response received, length:', text.length);

    return NextResponse.json({
      success: true,
      sceneDescription: text,
      nodeId: nodeId,
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error generating scene description:', error);
    
    let errorMessage = 'Failed to generate scene description';
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        errorMessage = 'Gemini API key not configured. Please check the setup guide.';
      } else if (error.message.includes('quota')) {
        errorMessage = 'API quota exceeded. Please try again later.';
      } else {
        errorMessage = error.message;
      }
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
