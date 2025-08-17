import { NextRequest, NextResponse } from 'next/server';

interface GeminiRequest {
  fromNodeId: string;
  context: string;
}

interface GeminiResponse {
  title: string;
  text: string;
}

export async function POST(request: NextRequest) {
  try {
    const { fromNodeId, context }: GeminiRequest = await request.json();

    // Check if we have a real Gemini API key
    const geminiApiKey = process.env.GEMINI_API_KEY;
    
    if (!geminiApiKey) {
      // Return deterministic mock response for development
      const mockResponses = [
        {
          title: "The Next Chapter",
          text: "As the story continues, new possibilities emerge. The characters find themselves at a crossroads, where every decision shapes the path forward. The narrative deepens, revealing hidden truths and unexpected connections that will change everything."
        },
        {
          title: "Unfolding Mysteries",
          text: "The plot thickens as secrets begin to surface. What was once hidden in the shadows now comes into the light, forcing our protagonists to confront challenges they never anticipated. The stakes are higher than ever before."
        },
        {
          title: "A Twist of Fate",
          text: "Just when everything seems to be going according to plan, fate intervenes with an unexpected turn of events. The characters must adapt quickly to this new reality, discovering strengths they never knew they possessed."
        }
      ];
      
      // Use fromNodeId to generate consistent responses
      const index = parseInt(fromNodeId.replace(/\D/g, '')) % mockResponses.length;
      return NextResponse.json(mockResponses[index]);
    }

    // Real Gemini API integration would go here
    // For now, return a mock response
    const mockResponse: GeminiResponse = {
      title: "AI Generated Continuation",
      text: "This is where the AI would generate creative content based on the context and previous story elements. The integration with Google's Gemini API would create unique, engaging story continuations that flow naturally from the existing narrative."
    };

    return NextResponse.json(mockResponse);

  } catch (error) {
    console.error('Gemini API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate content' },
      { status: 500 }
    );
  }
}
