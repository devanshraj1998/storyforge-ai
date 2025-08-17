import { NextRequest, NextResponse } from 'next/server';
import { ForkOption, StoryContext } from '@/types';
import { GoogleGenerativeAI } from '@google/generative-ai';

type GenreTemplate = {
  elements: string[];
  atmosphere: string;
  conflicts: string;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { storyId, sceneId, genres, storyContext } = body;

    // Validate required fields
    if (!storyId || !sceneId) {
      return NextResponse.json(
        { message: 'Missing required fields: storyId or sceneId' },
        { status: 400 }
      );
    }

    // If Gemini API key is available, use it
    if (process.env.GEMINI_API_KEY) {
      try {
        const geminiOptions = await callGeminiAPI(storyContext, genres);
        return NextResponse.json({ options: geminiOptions });
      } catch (error) {
        console.error('Gemini API call failed, falling back to mock:', error);
        // Fall back to mock if Gemini fails
        const mockOptions: ForkOption[] = generateStoryAwareForks(storyContext, genres);
        return NextResponse.json({ options: mockOptions });
      }
    } else {
      // Generate deterministic mock options with story context awareness
      const mockOptions: ForkOption[] = generateStoryAwareForks(storyContext, genres);
      return NextResponse.json({ options: mockOptions });
    }
  } catch (error) {
    console.error('Gemini branches generation error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function callGeminiAPI(storyContext: StoryContext | undefined, genres?: string[]): Promise<ForkOption[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('No Gemini API key available');

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

  const selectedGenres = genres && genres.length > 0 ? genres : ['Sci-Fi', 'Thriller', 'Fantasy', 'Mystery', 'Drama'];
  
  // Build comprehensive prompt for Gemini
  const prompt = buildGeminiPrompt(storyContext, selectedGenres);
  
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const generatedText = response.text();
    
    if (!generatedText) {
      throw new Error('No content generated from Gemini');
    }

    // Parse Gemini's response into structured options
    return parseGeminiResponse(generatedText, selectedGenres);
  } catch (error) {
    console.error('Gemini API call failed:', error);
    throw error;
  }
}

function buildGeminiPrompt(storyContext: StoryContext | undefined, genres: string[]): string {
  const context = storyContext || {
    currentScene: 'the current story situation',
    allScenes: [],
    storyArc: { beginning: '', middle: '', current: '', totalScenes: 0 },
    characters: ['the protagonist'],
    setting: 'this world',
    themes: ['personal growth']
  };

  // Enhanced context analysis
  const sceneCount = context.storyArc.totalScenes;
  const storyPhase = sceneCount <= 3 ? 'early' : sceneCount <= 6 ? 'middle' : 'late';
  
  // Extract key story elements for better continuity
  const keyElements = context.allScenes
    .slice(-3) // Last 3 scenes for recent context
    .map(scene => scene.text.slice(0, 100))
    .join(' | ');

  return `You are a master storyteller using Gemini 2.0 Pro, creating 5 branching story directions for an existing narrative. Your task is to CONTINUE the story seamlessly, maintaining perfect continuity with what has already been established.

STORY ANALYSIS:
- Story Phase: ${storyPhase} (${sceneCount} scenes completed)
- Current Scene: ${context.currentScene}
- Recent Context: ${keyElements}
- Characters: ${context.characters.join(', ')}
- Setting: ${context.setting}
- Themes: ${context.themes.join(', ')}

STORY ARC CONTEXT:
- Beginning: ${context.storyArc.beginning.slice(0, 300)}...
- Middle: ${context.storyArc.middle.slice(0, 300)}...
- Current: ${context.storyArc.current.slice(0, 300)}...

CRITICAL REQUIREMENTS:
1. Generate exactly 5 story directions
2. Each direction must CONTINUE DIRECTLY from the current scene - do NOT start over or introduce new characters/settings unless they naturally emerge from the current situation
3. Use ONLY the existing characters: ${context.characters.join(', ')}
4. Maintain the established setting: ${context.setting}
5. Each direction should be in one of these genres: ${genres.join(', ')}
6. Make each direction substantial (200-300 words) with actual story content
7. Ensure perfect continuity - the reader should feel like this is the natural next chapter, not a new story
8. Reference specific elements from the current scene to maintain connection
9. Consider the story phase (${storyPhase}) - early stories build foundation, middle stories develop conflicts, late stories resolve tensions

PROMPT ENGINEERING BEST PRACTICES:
- Use the "Chain of Thought" approach: think through each direction step by step
- Maintain consistent tone and style with the existing narrative
- Create meaningful choices that advance the plot and character development
- Ensure each direction feels like a natural evolution, not a random tangent

FORMAT YOUR RESPONSE EXACTLY LIKE THIS:
===DIRECTION 1===
TITLE: [Creative title that relates to the current scene]
GENRE: [Genre name]
LOGLINE: [One sentence summary that continues from the current situation]
HOOK: [Engaging hook that builds on what just happened]
STORY_CHUNK: [200-300 word story continuation that directly follows from the current scene, using the same characters, setting, and maintaining the established tone and style]

===DIRECTION 2===
[Repeat format for all 5 directions]

Remember: You are continuing an existing story, not starting a new one. Every word should feel like the natural next step in the narrative journey. Use Gemini 2.0 Pro's advanced reasoning to create coherent, engaging continuations that honor the established story world.`;
}

function parseGeminiResponse(response: string, genres: string[]): ForkOption[] {
  try {
    const directions = response.split('===').filter(dir => dir.trim().length > 0);
    const options: ForkOption[] = [];
    
    let currentIndex = 0;
    
    for (const direction of directions) {
      if (currentIndex >= 5) break; // Ensure only 5 options
      
      const lines = direction.split('\n').map(line => line.trim()).filter(line => line.length > 0);
      
      let title = '';
      let genre = '';
      let logline = '';
      let hook = '';
      let storyChunk = '';
      
      for (const line of lines) {
        if (line.startsWith('TITLE:')) title = line.replace('TITLE:', '').trim();
        else if (line.startsWith('GENRE:')) genre = line.replace('GENRE:', '').trim();
        else if (line.startsWith('LOGLINE:')) logline = line.replace('LOGLINE:', '').trim();
        else if (line.startsWith('HOOK:')) hook = line.replace('HOOK:', '').trim();
        else if (line.startsWith('STORY_CHUNK:')) storyChunk = line.replace('STORY_CHUNK:', '').trim();
        else if (storyChunk === '' && title && genre && logline && hook) {
          // This is part of the story chunk content
          storyChunk += (storyChunk ? '\n' : '') + line;
        }
      }
      
      if (title && genre && logline && hook && storyChunk) {
        options.push({
          id: (currentIndex + 1).toString(),
          title,
          genre,
          logline,
          hook,
          storyChunk
        });
        currentIndex++;
      }
    }
    
    // If parsing failed, fall back to mock generation
    if (options.length < 5) {
      console.warn('Failed to parse Gemini response, falling back to mock generation');
      return generateStoryAwareForks(undefined, genres);
    }
    
    return options;
  } catch (error) {
    console.error('Failed to parse Gemini response:', error);
    return generateStoryAwareForks(undefined, genres);
  }
}

function generateStoryAwareForks(storyContext: StoryContext | undefined, genres?: string[]): ForkOption[] {
  const defaultGenres = ['Sci-Fi', 'Thriller', 'Fantasy', 'Mystery', 'Drama'];
  const selectedGenres = genres && genres.length > 0 ? genres : defaultGenres;
  
  // Generate genre-specific story chunks with proper context
  const genreTemplates: Record<string, GenreTemplate> = {
    'Sci-Fi': {
      elements: ['advanced technology', 'futuristic setting', 'scientific discovery', 'space exploration', 'AI consciousness'],
      atmosphere: 'technological wonder with underlying tension',
      conflicts: 'ethical dilemmas of progress, human vs machine, unknown frontiers'
    },
    'Thriller': {
      elements: ['suspense', 'danger', 'race against time', 'hidden motives', 'high stakes'],
      atmosphere: 'edge-of-seat tension with constant threat',
      conflicts: 'survival, betrayal, moral choices under pressure'
    },
    'Fantasy': {
      elements: ['magical powers', 'mythical creatures', 'ancient prophecies', 'enchanted realms', 'heroic quests'],
      atmosphere: 'wonder and mysticism with epic scale',
      conflicts: 'good vs evil, destiny vs free will, power and corruption'
    },
    'Mystery': {
      elements: ['clues', 'hidden truths', 'investigation', 'red herrings', 'logical deduction'],
      atmosphere: 'intrigue and suspicion with intellectual challenge',
      conflicts: 'truth vs deception, justice vs corruption, past vs present'
    },
    'Drama': {
      elements: ['emotional depth', 'character relationships', 'personal growth', 'moral choices', 'human conflict'],
      atmosphere: 'intimate and emotionally charged',
      conflicts: 'internal struggles, relationship dynamics, societal pressures'
    }
  };

  return selectedGenres.map((genre: string, index: number) => {
    const template = genreTemplates[genre] || genreTemplates['Drama'];
    
    return {
      id: (index + 1).toString(),
      title: generateGenreTitle(genre, storyContext),
      genre,
      logline: generateGenreLogline(genre, template, storyContext),
      hook: generateGenreHook(genre, template, storyContext),
      storyChunk: generateStoryChunk(genre, template, storyContext)
    };
  });
}

function generateGenreTitle(genre: string, storyContext: StoryContext | undefined): string {
  const baseTitles = {
    'Sci-Fi': ['Quantum Shift', 'Digital Frontier', 'Neural Nexus', 'Temporal Rift', 'Synthetic Dawn'],
    'Thriller': ['Deadly Pursuit', 'Silent Threat', 'Hidden Agenda', 'Fatal Choice', 'Desperate Measures'],
    'Fantasy': ['Ancient Awakening', 'Mystic Convergence', 'Ethereal Bond', 'Celestial Prophecy', 'Arcane Revelation'],
    'Mystery': ['Buried Truth', 'Veiled Intent', 'Silent Witness', 'Hidden Pattern', 'Forgotten Clue'],
    'Drama': ['Emotional Crossroads', 'Heart\'s Dilemma', 'Soul\'s Choice', 'Life\'s Turning Point', 'Moment of Truth']
  };
  
  const titles = baseTitles[genre as keyof typeof baseTitles] || baseTitles['Drama'];
  return titles[Math.floor(Math.random() * titles.length)];
}

function generateGenreLogline(genre: string, template: GenreTemplate, storyContext: StoryContext | undefined): string {
  const context = storyContext?.currentScene || 'the current situation';
  
  return `Building on ${context}, the story takes a ${genre.toLowerCase()} turn as ${template.elements[0]} becomes central to the unfolding events, creating ${template.atmosphere} that challenges the characters in unexpected ways.`;
}

function generateGenreHook(genre: string, template: GenreTemplate, storyContext: StoryContext | undefined): string {
  const hooks = {
    'Sci-Fi': 'But the technology they discover holds secrets that could change everything they thought they knew about reality.',
    'Thriller': 'However, every step forward reveals that the danger is far greater than anyone suspected.',
    'Fantasy': 'Yet the magic they unleash awakens forces that have been dormant for centuries.',
    'Mystery': 'But the deeper they dig, the more they realize that nothing is as it seems.',
    'Drama': 'Yet the choices they make now will have consequences that ripple through their lives forever.'
  };
  
  return hooks[genre as keyof typeof hooks] || hooks['Drama'];
}

function generateStoryChunk(genre: string, template: GenreTemplate, storyContext: StoryContext | undefined): string {
  const characters = storyContext?.characters || ['the protagonist', 'their companions'];
  const setting = storyContext?.setting || 'this world';
  
  const storyTemplates = {
    'Sci-Fi': `The air crackled with energy as ${characters[0]} approached the mysterious device. Its surface shimmered with an otherworldly light, pulsing in rhythm with their heartbeat. ${template.elements[0]} had always been theoretical, but here it was, tangible and humming with power. The implications were staggering - this could be the breakthrough that would propel ${setting} into a new era of technological advancement. Yet, as they reached out to touch it, a warning flashed through their mind: every great discovery comes with consequences no one can predict.`,
    
    'Thriller': `Time seemed to slow as ${characters[0]} realized they were being watched. The shadows in the corner of the room held a presence that made their skin crawl. ${template.elements[0]} had been building for hours, and now the moment of truth was upon them. Every instinct screamed to run, but they knew that ${template.elements[1]} was their only chance of survival. The stakes had never been higher, and failure meant more than just their own death - it meant the end of everything they were trying to protect.`,
    
    'Fantasy': `A whisper of ancient magic stirred the air as ${characters[0]} felt the power coursing through their veins. ${template.elements[0]} had chosen them, and the weight of that choice was both exhilarating and terrifying. The world around them seemed to shimmer with possibility, as if reality itself was bending to accommodate the forces they had unleashed. ${template.elements[1]} were awakening, drawn to the power that now resided within them. But power always comes with a price, and they were about to discover just how high that price would be.`,
    
    'Mystery': `The pieces of the puzzle were finally falling into place, but ${characters[0]} couldn't shake the feeling that they were missing something crucial. ${template.elements[0]} had been scattered throughout their investigation, each one leading them deeper into a web of deception that seemed to have no end. The truth was there, hidden in plain sight, but ${template.elements[1]} were clouding their judgment. Every answer they found only raised more questions, and time was running out to solve the mystery before it was too late.`,
    
    'Drama': `Emotions swirled like a storm within ${characters[0]} as they faced the most difficult decision of their life. ${template.elements[0]} had brought them to this moment, and now they had to choose between what was easy and what was right. The relationships they had built, the trust they had earned, all of it hung in the balance. ${template.elements[1]} had never felt so real, so immediate, and the weight of their choice would ripple through the lives of everyone they cared about. This was their moment of truth, and there was no turning back.`
  };
  
  return storyTemplates[genre as keyof typeof storyTemplates] || storyTemplates['Drama'];
}