import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

interface PublishStoryRequest {
  storylineId: string;
  nodes: Array<{
    id: string;
    title: string;
    text: string;
    order: number;
  }>;
  edges: Array<{
    source: string;
    target: string;
    label: string;
  }>;
  storyContext: {
    storylineName: string;
    characters: string[];
    characterDetails: Array<{
      name: string;
      personality: string;
      background: string;
      role: string;
      motivations: string;
      goals: string;
      fears: string;
      relationships: string;
    }>;
    setting: string;
    themes: string[];
    storyStructure: {
      totalScenes: number;
      beginning: string;
      middle: string;
      ending: string;
      sceneVariety: string;
    };
    totalWordCount: number;
  };
  wordCountSettings: {
    minWordCount: number;
    maxWordCount: number;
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

    const body: PublishStoryRequest = await request.json();
    const { storylineId, nodes, edges, storyContext } = body;

    // Validate that all nodes are connected
    const connectedNodeIds = new Set<string>();
    edges.forEach(edge => {
      connectedNodeIds.add(edge.source);
      connectedNodeIds.add(edge.target);
    });

    const unconnectedNodes = nodes.filter(node => !connectedNodeIds.has(node.id));
    if (unconnectedNodes.length > 0) {
      return NextResponse.json({
        error: 'Unconnected nodes found',
        unconnectedNodes: unconnectedNodes.map(n => ({ id: n.id, title: n.title })),
        message: 'Please connect all nodes before publishing'
      }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

    const prompt = buildPublishPrompt({ nodes, edges, storyContext, wordCountSettings: body.wordCountSettings });
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const generatedText = response.text();

    // Parse the generated content
    const parsedContent = parsePublishedContent(generatedText);
    
    // Validate story length
    const actualWordCount = parsedContent.content.split(' ').length;
    const { minWordCount, maxWordCount } = body.wordCountSettings;
    
    if (actualWordCount < minWordCount) {
      console.warn(`Generated story is too short: ${actualWordCount} words (target: ${minWordCount}-${maxWordCount})`);
    } else if (actualWordCount > maxWordCount) {
      console.warn(`Generated story is too long: ${actualWordCount} words (target: ${minWordCount}-${maxWordCount})`);
    } else {
      console.log(`Generated story with ${actualWordCount} words (target: ${minWordCount}-${maxWordCount})`);
    }

    return NextResponse.json({
      success: true,
      publishedStory: {
        id: `published-${storylineId}-${Date.now()}`,
        version: 'V1',
        title: parsedContent.title,
        content: parsedContent.content,
        summary: parsedContent.summary,
        wordCount: actualWordCount,
        publishedAt: new Date().toISOString(),
        storylineId
      }
    });

  } catch (error) {
    console.error('Error publishing story:', error);
    return NextResponse.json(
      { 
        error: 'Failed to publish story',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

function buildPublishPrompt({
  nodes,
  edges,
  storyContext,
  wordCountSettings
}: {
  nodes: any[];
  edges: any[];
  storyContext: any;
  wordCountSettings: { minWordCount: number; maxWordCount: number };
}) {
  // Sort nodes by order
  const sortedNodes = [...nodes].sort((a, b) => a.order - b.order);
  
  // Build the raw context dump for the narrative compiler
  const rawContextDump = sortedNodes.map((node, index) => {
    const outgoingEdges = edges.filter(e => e.source === node.id);
    const nextNode = outgoingEdges.length > 0 ? sortedNodes.find(n => n.id === outgoingEdges[0].target) : null;
    
    return `#${node.order}
${node.title}
${node.text}
${outgoingEdges.length > 0 ? `Connects to: ${nextNode?.title} (via: ${outgoingEdges[0].label})` : 'End of story'}
---`;
  }).join('\n\n');

  return `SYSTEM ROLE
You are a **Master Story Expander and Narrative Compiler**. Your job is to (1) extract scene nodes from a raw context dump and (2) transform them into a rich, engaging story that meets the specified word count requirements.

CRITICAL REQUIREMENT: You MUST generate a story between ${wordCountSettings.minWordCount} and ${wordCountSettings.maxWordCount} words. This is NOT optional.

OUTPUT RULES
- Return **ONE continuous story** (plain paragraphs). No headings, IDs, bullet points, JSON, or explanations.
- **EXPAND and ENRICH** the existing content naturally while staying true to the original details.
- Use the existing content as a foundation and build upon it with rich descriptions, character development, and scene details.
- **Add depth and detail** to make each scene more immersive and engaging.
- Use smooth transitions between scenes to maintain flow.
- Match the tense/POV implied by the nodes; if mixed, default to third-person past while preserving quoted lines.
- **Length requirement:** Your story MUST be between ${wordCountSettings.minWordCount} and ${wordCountSettings.maxWordCount} words.

WHAT TO EXTRACT (from the raw context)
A **node** is a block containing:
- an order indicator (e.g., \`#7\`, \`7\`, \`order: 7\`, or a leading badge/number),
- a **title** line,
- a **body** text block (the narrative content).

IGNORE any UI chrome/labels such as: "Connected", "New Storyline", icons, buttons, tooltips, menus, timestamps, user avatars, and editor controls.

If a node lacks an explicit order number:
- assign order based on its **first appearance** in the context.
If multiple nodes share the same order:
- keep both and maintain their relative input order.
If duplicates exist (same title + near-identical body after whitespace normalization):
- keep the first occurrence only.

SEQUENCING
- Sort nodes by **ascending order**, then by **input appearance** for ties.
- Use every unique node extracted.

COVERAGE REQUIREMENT
- Every concrete fact or image in each node's body must appear in the final story (paraphrasing allowed; omission is not).

STORY CONTEXT (for reference only - do not invent from this)
- Storyline: ${storyContext.storylineName}
- Setting: ${storyContext.setting}
- Characters: ${storyContext.characters.join(', ')}
- Themes: ${storyContext.themes.join(', ')}

INPUT (paste below)
TITLE (optional): ${storyContext.storylineName}
RAW CONTEXT (paste unedited): 
"""
${rawContextDump}
"""

INTERNAL EXTRACTION STEPS (follow silently; do NOT output these)
1) Scan RAW CONTEXT and segment into node candidates by looking for patterns like \`#\\d+\` / \`order:\` / a leading number line, followed by a **Title** line, followed by a paragraph block.
2) For each candidate, extract:
   - \`order\` (integer if present; else infer from appearance index),
   - \`title\` (strip UI labels),
   - \`text\` (the narrative body; strip UI controls/labels; preserve story sentences).
3) Deduplicate nodes by (title + normalized body). Keep the first instance.
4) Sort by \`order\` ascending; for ties, keep their original input order.
5) **EXPAND each node's content** by adding rich descriptions, character thoughts, sensory details, and emotional depth.
6) **Connect scenes smoothly** using the connection labels as natural transitions.
7) **Ensure the final story** meets the word count requirement of ${wordCountSettings.minWordCount}-${wordCountSettings.maxWordCount} words.

FINAL OUTPUT
- Print the **complete expanded story only**—no JSON, no node list, no commentary.
- **CRITICAL**: Your story MUST be between ${wordCountSettings.minWordCount} and ${wordCountSettings.maxWordCount} words.
- Use multiple paragraphs with proper spacing for readability.
- **EXPANSION TECHNIQUES** to reach the word count:
  * Add sensory details (sight, sound, smell, touch, taste)
  * Include character thoughts and emotions
  * Describe the environment and atmosphere
  * Add internal dialogue and reflections
  * Expand on the implications of each scene
  * Create smooth transitions between connected scenes
  * Develop the emotional journey of characters`;
}

function parsePublishedContent(text: string) {
  // The new narrative compiler approach returns just the story content
  // Clean up any potential formatting artifacts
  let cleanContent = text.trim();
  
  // Remove any remaining markdown symbols that might have been generated
  cleanContent = cleanContent
    .replace(/\*\*/g, '') // Remove bold markers
    .replace(/\*/g, '')   // Remove italic markers
    .replace(/#{1,6}\s*/g, '') // Remove heading markers
    .replace(/`/g, '')    // Remove code markers
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'); // Convert markdown links to text

  // Extract a title from the first few sentences if possible
  const firstSentence = cleanContent.split('.')[0];
  const title = firstSentence.length > 10 ? firstSentence.slice(0, 50) + '...' : 'Published Story';
  
  // Create a summary from the first paragraph
  const firstParagraph = cleanContent.split('\n\n')[0];
  const summary = firstParagraph.length > 100 ? firstParagraph.slice(0, 150) + '...' : firstParagraph;

  return {
    title,
    summary,
    content: cleanContent
  };
}
