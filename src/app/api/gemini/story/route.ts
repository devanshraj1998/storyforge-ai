import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: NextRequest) {
  try {
    const { storylineId, storySynopsis, nodeCount = 6 } = await request.json();

    // Check if Gemini API key is set
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Gemini API key is not configured. Please set GEMINI_API_KEY environment variable.' },
        { status: 500 }
      );
    }

    if (!storySynopsis || storySynopsis.trim().length === 0) {
      return NextResponse.json(
        { error: 'Story synopsis is required and cannot be empty' },
        { status: 400 }
      );
    }

    if (!storylineId) {
      return NextResponse.json(
        { error: 'Storyline ID is required' },
        { status: 400 }
      );
    }

    console.log('Generating story nodes for storyline:', storylineId);
    console.log('Story synopsis:', storySynopsis);

    // Create a comprehensive prompt for story generation
    const prompt = `Based on the following story synopsis, generate ${nodeCount} story nodes that will form a compelling narrative structure.

Story Synopsis:
${storySynopsis}

For each story node, provide:
1. A compelling title that captures the essence of that part of the story
2. Detailed text content that advances the plot
3. A logical order/sequence for the story flow
4. Suggested position coordinates for visual layout

Format the response as a JSON object with this EXACT structure:
{
  "storyNodes": [
    {
      "title": "Node Title",
      "text": "Detailed story content for this node that advances the plot and engages the reader. This should be 2-3 sentences that move the story forward.",
      "order": 1,
      "position": {
        "x": 100,
        "y": 100
      }
    }
  ]
}

IMPORTANT: You must respond with ONLY valid JSON. Do not include any text before or after the JSON object.

CRITICAL: Ensure all property names are in double quotes, all strings are in double quotes, and there are no trailing commas. The response must be valid JSON that can be parsed directly.

The story should have:
- A strong opening that hooks the reader
- Rising action that builds tension
- A climax or turning point
- Resolution or conclusion
- Each node should flow logically to the next
- Engaging and descriptive content`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    console.log('Gemini response received, length:', text.length);

    // Extract JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('Failed to extract JSON from AI response. Response text:', text.substring(0, 500));
      throw new Error('Failed to extract JSON from AI response');
    }

    let generatedData;
    try {
      generatedData = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Raw response text:', text);
      
      // Try to fix common JSON issues
      let fixedJson = jsonMatch[0];
      
      // Fix trailing commas
      fixedJson = fixedJson.replace(/,(\s*[}\]])/g, '$1');
      
      // Fix unquoted property names
      fixedJson = fixedJson.replace(/(\w+):/g, '"$1":');
      
      // Fix single quotes to double quotes
      fixedJson = fixedJson.replace(/'/g, '"');
      
      // Fix missing quotes around string values
      fixedJson = fixedJson.replace(/:\s*([^"][^,}\]]*[^,}\]])\s*([,}\]])/g, ': "$1"$2');
      
      // Fix array elements that might be missing quotes
      fixedJson = fixedJson.replace(/\[\s*([^"][^,}\]]*[^,}\]])\s*([,}\]])/g, '["$1"$2');
      
      // Fix trailing commas in arrays
      fixedJson = fixedJson.replace(/,(\s*\])/g, '$1');
      
      // Fix trailing commas in objects
      fixedJson = fixedJson.replace(/,(\s*\})/g, '$1');
      
      try {
        generatedData = JSON.parse(fixedJson);
        console.log('Successfully parsed JSON after fixing common issues');
      } catch (secondError) {
        console.error('Failed to parse JSON even after fixing:', secondError);
        
        // Last resort: create a basic story structure
        console.log('Creating fallback story structure');
        generatedData = {
          storyNodes: [
            {
              title: "The Beginning",
              text: "The story begins with an intriguing setup that draws the reader in.",
              order: 1,
              position: { x: 100, y: 100 }
            },
            {
              title: "Rising Action",
              text: "Events unfold and tension builds as the plot develops.",
              order: 2,
              position: { x: 300, y: 100 }
            },
            {
              title: "The Climax",
              text: "The story reaches its peak moment of conflict or revelation.",
              order: 3,
              position: { x: 500, y: 100 }
            },
            {
              title: "Resolution",
              text: "The story concludes with a satisfying ending.",
              order: 4,
              position: { x: 700, y: 100 }
            }
          ]
        };
      }
    }

    // Validate the response structure
    if (!generatedData.storyNodes || !Array.isArray(generatedData.storyNodes)) {
      console.error('Invalid response structure from AI:', generatedData);
      throw new Error('Invalid response structure from AI');
    }

    // Ensure we have the right number of nodes
    const storyNodes = generatedData.storyNodes.slice(0, nodeCount);
    
    // Define interface for story node
    interface StoryNode {
      title?: string;
      text?: string;
      order?: number;
      position?: { x: number; y: number };
    }
    
    // Ensure each node has required properties
    const validatedNodes = storyNodes.map((node: StoryNode, index: number) => ({
      title: node.title || `Story Node ${index + 1}`,
      text: node.text || 'Story content will be developed here.',
      order: node.order || index + 1,
      position: node.position || { x: 100 + (index * 200), y: 100 }
    }));

    console.log(`Successfully generated ${validatedNodes.length} story nodes`);

    return NextResponse.json({
      storyNodes: validatedNodes,
      message: `Successfully generated ${validatedNodes.length} story nodes`
    });

  } catch (error) {
    console.error('Error generating story nodes:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Failed to generate story nodes';
    let statusCode = 500;
    
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        errorMessage = 'Gemini API key is invalid or not configured';
        statusCode = 401;
      } else if (error.message.includes('JSON')) {
        errorMessage = 'AI response format error - please try again';
        statusCode = 422;
      } else {
        errorMessage = error.message;
      }
    }
    
    return NextResponse.json(
      { 
        error: errorMessage, 
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: statusCode }
    );
  }
}
