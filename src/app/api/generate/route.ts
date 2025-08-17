import { NextRequest, NextResponse } from 'next/server';

interface GenerateRequest {
  storyId: string;
  sceneId: string;
  style?: string;
  instructions?: string;
  maxTokens?: number;
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();
    
    // Validate request
    if (!body.storyId || !body.sceneId) {
      return NextResponse.json(
        { error: 'Missing required fields: storyId, sceneId' },
        { status: 400 }
      );
    }
    
    // Mock response for now - ready to swap to real model
    const mockText = generateMockText(body);
    
    return NextResponse.json({
      text: mockText,
      usage: {
        promptTokens: 150,
        completionTokens: mockText.length,
        totalTokens: 150 + mockText.length
      }
    });
    
  } catch (error) {
    console.error('Story generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function generateMockText(request: GenerateRequest): string {
  const { style, instructions } = request;
  
  // Generate deterministic but varied text based on inputs
  let hash = 0;
  for (let i = 0; i < request.storyId.length; i++) {
    hash = request.storyId.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const styles = [
    'The tension in the air was palpable as...',
    'With a deep breath, the protagonist stepped forward...',
    'Time seemed to slow down as the moment approached...',
    'The world around them shifted and changed...',
    'A whisper of wind carried the scent of...',
    'The ground beneath their feet trembled slightly...',
    'Eyes wide with wonder, they beheld...',
    'The sound echoed through the chamber...',
    'Shadows danced on the walls as...',
    'A sense of destiny filled the air...'
  ];
  
  const styleIndex = Math.abs(hash) % styles.length;
  let baseText = styles[styleIndex];
  
  if (style === 'mystery') {
    baseText = 'The mystery deepened as ' + baseText.toLowerCase();
  } else if (style === 'adventure') {
    baseText = 'Adventure called as ' + baseText.toLowerCase();
  } else if (style === 'romance') {
    baseText = 'Love blossomed while ' + baseText.toLowerCase();
  }
  
  if (instructions) {
    baseText += ` ${instructions} The story continued to unfold in unexpected ways.`;
  } else {
    baseText += ' The narrative took an unexpected turn, revealing new possibilities and challenges ahead.';
  }
  
  return baseText;
}
