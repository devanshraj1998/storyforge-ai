import { NextRequest, NextResponse } from 'next/server';

interface CoverRequest {
  storyId: string;
  title: string;
  summary?: string;
  content?: string;
}

// In-memory guard to prevent duplicate generation
const generatingStories = new Set<string>();

export async function POST(request: NextRequest) {
  try {
    const body: CoverRequest = await request.json();
    
    // Validate request
    if (!body.storyId || !body.title) {
      return NextResponse.json(
        { error: 'Missing required fields: storyId, title' },
        { status: 400 }
      );
    }
    
    // Check if already generating
    if (generatingStories.has(body.storyId)) {
      return NextResponse.json(
        { error: 'Cover generation already in progress for this story' },
        { status: 429 }
      );
    }
    
    // Add to generating set
    generatingStories.add(body.storyId);
    
    try {
      let dataUrl: string;
      
      // Try Gemini if API key exists
      if (process.env.GOOGLE_API_KEY) {
        try {
          dataUrl = await generateGeminiCover(body);
        } catch (error) {
          console.warn('Gemini cover generation failed, falling back to SVG:', error);
          dataUrl = generateFallbackCover(body);
        }
      } else {
        // Generate fallback SVG
        dataUrl = generateFallbackCover(body);
      }
      
      // Remove from generating set
      generatingStories.delete(body.storyId);
      
      return NextResponse.json({ dataUrl });
      
    } catch (error) {
      // Remove from generating set on error
      generatingStories.delete(body.storyId);
      throw error;
    }
    
  } catch (error) {
    console.error('Cover generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function generateGeminiCover(request: CoverRequest): Promise<string> {
  // This is a minimal implementation - you can expand this based on your needs
  const prompt = `Generate a cover image for a story titled "${request.title}". ${request.summary ? `Summary: ${request.summary}` : ''} ${request.content ? `Content: ${request.content.substring(0, 200)}...` : ''} The image should be artistic, engaging, and suitable for a story cover.`;
  
  // For now, return the fallback since we don't have the full Gemini image generation setup
  // You would typically call the Google Generative AI API here
  console.log('Gemini prompt:', prompt);
  
  // Placeholder - replace with actual Gemini API call
  throw new Error('Gemini image generation not fully implemented');
}

function generateFallbackCover(request: CoverRequest): string {
  // Generate deterministic colors from story ID
  let hash = 0;
  for (let i = 0; i < request.storyId.length; i++) {
    hash = request.storyId.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const hue1 = Math.abs(hash) % 360;
  const hue2 = (hue1 + 60) % 360;
  const hue3 = (hue1 + 120) % 360;
  
  const today = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
  
  const svg = `
    <svg width="1280" height="720" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:hsl(${hue1},70%,60%);stop-opacity:1" />
          <stop offset="50%" style="stop-color:hsl(${hue2},70%,60%);stop-opacity:1" />
          <stop offset="100%" style="stop-color:hsl(${hue3},70%,60%);stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#grad)"/>
      <rect x="40" y="40" width="1200" height="640" rx="20" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
      
      <!-- Title -->
      <text x="640" y="280" font-family="Arial, sans-serif" font-size="48" font-weight="bold" text-anchor="middle" fill="white" filter="drop-shadow(2px 2px 4px rgba(0,0,0,0.5))">
        ${request.title}
      </text>
      
      <!-- Subtitle with date -->
      <text x="640" y="340" font-family="Arial, sans-serif" font-size="24" text-anchor="middle" fill="rgba(255,255,255,0.8)" filter="drop-shadow(1px 1px 2px rgba(0,0,0,0.5))">
        ${today}
      </text>
      
      <!-- Decorative elements -->
      <circle cx="200" cy="200" r="80" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
      <circle cx="1080" cy="520" r="60" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
    </svg>
  `;
  
  // Convert to data URL
  const base64 = btoa(unescape(encodeURIComponent(svg)));
  return `data:image/svg+xml;base64,${base64}`;
}
