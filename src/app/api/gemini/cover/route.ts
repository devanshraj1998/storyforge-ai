import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { storyId, sceneId, title, excerpt, genre } = body;

    // Validate required fields
    if (!storyId || !sceneId || !title || !excerpt) {
      return NextResponse.json(
        { message: 'Missing required fields: storyId, sceneId, title, or excerpt' },
        { status: 400 }
      );
    }

    // If Gemini API key is available, use it
    if (process.env.GOOGLE_API_KEY) {
      // TODO: Implement actual Gemini image generation
      // For now, return mock SVG data URL
      const mockSvg = createMockCoverImage(title, genre || 'General');
      return NextResponse.json({ dataUrl: mockSvg });
    } else {
      // Generate deterministic mock cover image
      const mockSvg = createMockCoverImage(title, genre || 'General');
      return NextResponse.json({ dataUrl: mockSvg });
    }
  } catch (error) {
    console.error('Gemini cover generation error:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

function createMockCoverImage(title: string, genre: string): string {
  // Create a gradient-based SVG cover image
  const colors = {
    'Mystery': ['#1e3a8a', '#7c3aed'],
    'Drama': ['#dc2626', '#ea580c'],
    'Adventure': ['#059669', '#0d9488'],
    'Fantasy': ['#7c3aed', '#ec4899'],
    'Sci-Fi': ['#0ea5e9', '#06b6d4'],
    'General': ['#6366f1', '#8b5cf6']
  };

  const [color1, color2] = colors[genre as keyof typeof colors] || colors.General;
  
  const svg = `
    <svg width="1280" height="720" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${color1};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${color2};stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#grad)"/>
      <circle cx="960" cy="360" r="200" fill="rgba(255,255,255,0.1)"/>
      <circle cx="1000" cy="320" r="150" fill="rgba(255,255,255,0.05)"/>
      <text x="640" y="400" font-family="Arial, sans-serif" font-size="48" font-weight="bold" text-anchor="middle" fill="white" opacity="0.9">${title}</text>
      <text x="640" y="450" font-family="Arial, sans-serif" font-size="24" text-anchor="middle" fill="white" opacity="0.7">${genre}</text>
    </svg>
  `;

  return `data:image/svg+xml;base64,${btoa(svg)}`;
}
