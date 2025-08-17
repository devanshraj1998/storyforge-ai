import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

interface RegenerateNodeRequest {
  nodeId: string;
  currentNodeContent: string;
  currentNodeTitle: string;
  sourceNodeContent: string;
  sourceNodeTitle: string;
  connectionLabel: string;
  storyContext: {
    storylineName: string;
    allNodes: Array<{
      id: string;
      title: string;
      text: string;
      order: number;
    }>;
    characters: string[];
    setting: string;
    themes: string[];
  };
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Gemini API key not configured' },
        { status: 500 }
      );
    }

    const body: RegenerateNodeRequest = await request.json();
    const {
      nodeId,
      currentNodeContent,
      currentNodeTitle,
      sourceNodeContent,
      sourceNodeTitle,
      connectionLabel,
      storyContext
    } = body;

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

    const prompt = buildRegenerationPrompt({
      currentNodeContent,
      currentNodeTitle,
      sourceNodeContent,
      sourceNodeTitle,
      connectionLabel,
      storyContext
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const generatedText = response.text();

    // Parse the generated content
    const parsedContent = parseGeneratedContent(generatedText);

    return NextResponse.json({
      success: true,
      updatedContent: parsedContent.content,
      updatedTitle: parsedContent.title,
      reasoning: parsedContent.reasoning
    });

  } catch (error) {
    console.error('Error regenerating node:', error);
    return NextResponse.json(
      { 
        error: 'Failed to regenerate node content',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

function buildRegenerationPrompt({
  currentNodeContent,
  currentNodeTitle,
  sourceNodeContent,
  sourceNodeTitle,
  connectionLabel,
  storyContext
}: {
  currentNodeContent: string;
  currentNodeTitle: string;
  sourceNodeTitle: string;
  sourceNodeContent: string;
  connectionLabel: string;
  storyContext: any;
}) {
  return `You are a master storyteller using Gemini 2.0 Flash, tasked with regenerating a story node to better fit its connection context and improve story coherence.

STORY CONTEXT:
- Storyline: ${storyContext.storylineName}
- Setting: ${storyContext.setting}
- Characters: ${storyContext.characters.join(', ')}
- Themes: ${storyContext.themes.join(', ')}

CONNECTION ANALYSIS:
- Source Node: "${sourceNodeTitle}"
- Source Content: "${sourceNodeContent.slice(0, 300)}..."
- Connection Type: "${connectionLabel}"
- Current Node: "${currentNodeTitle}"
- Current Content: "${currentNodeContent.slice(0, 300)}..."

STORY FLOW CONTEXT:
${storyContext.allNodes.map(node => `- ${node.title}: ${node.text.slice(0, 100)}...`).join('\n')}

YOUR TASK:
Regenerate the current node's content to:
1. Better align with the connection "${connectionLabel}" from "${sourceNodeTitle}"
2. Maintain story coherence and flow
3. Enhance the narrative based on the connection context
4. Keep the same general direction but improve execution

CRITICAL REQUIREMENTS:
- Maintain the same genre/tone as the source node
- Ensure logical progression from the source node
- Consider the connection label's meaning and implications
- Preserve any important plot elements from the current content
- Make the story flow more naturally

OUTPUT FORMAT:
Return your response in this exact format:

TITLE: [New or improved title for the node]

CONTENT: [Regenerated content that better fits the connection context]

REASONING: [Brief explanation of how you improved the connection and story flow]

Focus on making the story more coherent and the connection more meaningful.`;
}

function parseGeneratedContent(text: string) {
  const titleMatch = text.match(/TITLE:\s*(.+?)(?=\n|$)/);
  const contentMatch = text.match(/CONTENT:\s*([\s\S]+?)(?=\nREASONING:|$)/);
  const reasoningMatch = text.match(/REASONING:\s*([\s\S]+?)(?=\n|$)/);

  return {
    title: titleMatch?.[1]?.trim() || 'Updated Story Node',
    content: contentMatch?.[1]?.trim() || text,
    reasoning: reasoningMatch?.[1]?.trim() || 'Content regenerated for better story flow'
  };
}
