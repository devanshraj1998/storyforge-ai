import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, storylineId } = body;

    if (!prompt || !storylineId) {
      return NextResponse.json(
        { message: 'Missing required fields: prompt or storylineId' },
        { status: 400 }
      );
    }

    if (process.env.GOOGLE_API_KEY) {
      try {
        const result = await callGeminiAPI(prompt);
        return NextResponse.json(result);
      } catch (error) {
        console.error('Gemini API call failed, falling back to mock:', error);
        const mockResult = generateMockStoryStructure(prompt);
        return NextResponse.json(mockResult);
      }
    } else {
      const mockResult = generateMockStoryStructure(prompt);
      return NextResponse.json(mockResult);
    }
  } catch (error) {
    console.error('Generate story error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function callGeminiAPI(prompt: string) {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) throw new Error('No Gemini API key available');

  const geminiPrompt = buildStoryGenerationPrompt(prompt);

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: geminiPrompt }] }] })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!generatedText) {
      throw new Error('No content generated from Gemini');
    }

    const result = parseGeminiStoryResponse(generatedText);
    if (!result.nodes || result.nodes.length === 0) {
      console.warn('Failed to parse Gemini response, falling back to mock generation');
      return generateMockStoryStructure(prompt);
    }

    return result;
  } catch (error) {
    console.error('Gemini API call failed:', error);
    throw error;
  }
}

function buildStoryGenerationPrompt(userPrompt: string): string {
  return `You are a master storyteller and story structure expert. Based on the user's input, create a complete story structure with interconnected nodes.

USER INPUT: ${userPrompt}

REQUIREMENTS:
1. Generate 3-7 story nodes that form a coherent narrative
2. Each node should have a clear title and substantial content (100-200 words)
3. Create logical connections between nodes that show story flow
4. Ensure the story has a beginning, middle, and end
5. Include character development, plot progression, and thematic elements

FORMAT YOUR RESPONSE EXACTLY LIKE THIS:
===NODES===
NODE_1:
TITLE: [Creative chapter title]
CONTENT: [100-200 word story content]
POSITION_X: 100
POSITION_Y: 100

NODE_2:
TITLE: [Creative chapter title]
CONTENT: [100-200 word story content]
POSITION_X: 400
POSITION_Y: 100

[Continue for all nodes...]

===EDGES===
EDGE_1:
SOURCE: NODE_1
TARGET: NODE_2
LABEL: [Connection description like "leads to", "causes", "results in"]

[Continue for all edges...]

Focus on creating a compelling, well-structured story that flows naturally from the user's input.`;
}

function parseGeminiStoryResponse(response: string) {
  try {
    const nodes: Array<{
      id: string;
      title: string;
      text: string;
      order: number;
      position: { x: number; y: number };
    }> = [];
    const edges: Array<{
      id: string;
      source: string;
      target: string;
      label: string;
    }> = [];
    
    // Parse nodes
    const nodesSection = response.split('===NODES===')[1]?.split('===EDGES===')[0];
    if (nodesSection) {
      const nodeBlocks = nodesSection.split('NODE_').filter(block => block.trim().length > 0);
      
      nodeBlocks.forEach((block, index) => {
        const lines = block.split('\n').map(line => line.trim()).filter(line => line.length > 0);
        let title = '', content = '', posX = 100, posY = 100;
        
        lines.forEach(line => {
          if (line.startsWith('TITLE:')) title = line.replace('TITLE:', '').trim();
          else if (line.startsWith('CONTENT:')) content = line.replace('CONTENT:', '').trim();
          else if (line.startsWith('POSITION_X:')) posX = parseInt(line.replace('POSITION_X:', '').trim()) || 100;
          else if (line.startsWith('POSITION_Y:')) posY = parseInt(line.replace('POSITION_Y:', '').trim()) || 100;
        });
        
        if (title && content) {
          nodes.push({
            id: `generated-node-${Date.now()}-${index}`,
            title,
            text: content,
            order: index + 1,
            position: { x: posX, y: posY }
          });
        }
      });
    }
    
    // Parse edges
    const edgesSection = response.split('===EDGES===')[1];
    if (edgesSection) {
      const edgeBlocks = edgesSection.split('EDGE_').filter(block => block.trim().length > 0);
      
      edgeBlocks.forEach((block, index) => {
        const lines = block.split('\n').map(line => line.trim()).filter(line => line.length > 0);
        let source = '', target = '', label = 'leads to';
        
        lines.forEach(line => {
          if (line.startsWith('SOURCE:')) source = line.replace('SOURCE:', '').trim();
          else if (line.startsWith('TARGET:')) target = line.replace('TARGET:', '').trim();
          else if (line.startsWith('LABEL:')) label = line.replace('LABEL:', '').trim();
        });
        
        if (source && target) {
          // Find corresponding node IDs
          const sourceNode = nodes.find(n => n.title === source);
          const targetNode = nodes.find(n => n.title === target);
          
          if (sourceNode && targetNode) {
            edges.push({
              id: `generated-edge-${Date.now()}-${index}`,
              source: sourceNode.id,
              target: targetNode.id,
              label
            });
          }
        }
      });
    }
    
    return { nodes, edges };
  } catch (error) {
    console.error('Failed to parse Gemini response:', error);
    return generateMockStoryStructure('Failed to parse AI response');
  }
}

function generateMockStoryStructure(prompt: string) {
  const baseX = 100;
  const baseY = 100;
  const spacing = 300;
  
  // Generate 3-5 nodes based on the prompt
  const nodeCount = Math.min(Math.max(prompt.length / 50, 3), 5);
  const nodes = [];
  const edges = [];
  
  for (let i = 0; i < nodeCount; i++) {
    const nodeId = `mock-node-${Date.now()}-${i}`;
    const node = {
      id: nodeId,
      title: `Chapter ${i + 1}`,
      text: `This is an AI-generated chapter based on your prompt: "${prompt.slice(0, 100)}..."`,
      order: i + 1,
      position: { x: baseX + (i * spacing), y: baseY }
    };
    nodes.push(node);
    
    // Connect nodes sequentially
    if (i > 0) {
      const edge = {
        id: `mock-edge-${Date.now()}-${i}`,
        source: nodes[i - 1].id,
        target: nodeId,
        label: 'leads to'
      };
      edges.push(edge);
    }
  }
  
  return { nodes, edges };
}
