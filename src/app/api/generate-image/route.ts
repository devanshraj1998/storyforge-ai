import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { prompt, style = 'cinematic', size = '1024x1024' } = await request.json();

    if (!prompt || prompt.trim().length === 0) {
      return NextResponse.json({ error: 'Image prompt is required.' }, { status: 400 });
    }

    // Check if we have a Replicate API key
    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json({ 
        error: 'Image generation not configured. Add REPLICATE_API_TOKEN to your environment variables.',
        setup: {
          steps: [
            '1. Sign up at replicate.com (free tier available)',
            '2. Get API token from account settings',
            '3. Add REPLICATE_API_TOKEN to .env.local'
          ],
          pricing: 'Very affordable: $0.01-0.05 per image, no monthly fees'
        }
      }, { status: 500 });
    }

    console.log('Generating image with prompt:', prompt.substring(0, 100) + '...');

    // Use Stable Diffusion XL for high-quality images
    const response = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${process.env.REPLICATE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        version: "39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b", // SDXL
        input: {
          prompt: `${prompt}, ${style} style, high quality, detailed, cinematic`,
          negative_prompt: "blurry, low quality, distorted, deformed, ugly, bad anatomy",
          width: parseInt(size.split('x')[0]),
          height: parseInt(size.split('x')[1]),
          num_inference_steps: 25,
          guidance_scale: 7.5,
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Replicate API error: ${errorData.error || response.statusText}`);
    }

    const prediction = await response.json();
    console.log('Image generation started, prediction ID:', prediction.id);

    // Return the prediction ID - the image will be generated asynchronously
    return NextResponse.json({
      success: true,
      predictionId: prediction.id,
      status: 'starting',
      message: 'Image generation started. Check status with the prediction ID.',
      prompt: prompt,
      style: style,
      size: size
    });

  } catch (error) {
    console.error('Error generating image:', error);
    let errorMessage = 'Failed to generate image';
    
    if (error instanceof Error) {
      if (error.message.includes('REPLICATE_API_TOKEN')) {
        errorMessage = 'Image generation not configured. Please add your API key.';
      } else if (error.message.includes('quota')) {
        errorMessage = 'API quota exceeded.';
      } else {
        errorMessage = error.message;
      }
    }
    
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

// Check the status of an image generation
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const predictionId = searchParams.get('id');

    if (!predictionId) {
      return NextResponse.json({ error: 'Prediction ID is required.' }, { status: 400 });
    }

    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json({ error: 'Replicate API not configured.' }, { status: 500 });
    }

    const response = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
      headers: {
        'Authorization': `Token ${process.env.REPLICATE_API_TOKEN}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to check prediction status: ${response.statusText}`);
    }

    const prediction = await response.json();
    
    return NextResponse.json({
      success: true,
      id: prediction.id,
      status: prediction.status,
      output: prediction.output,
      error: prediction.error,
      logs: prediction.logs
    });

  } catch (error) {
    console.error('Error checking prediction status:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Failed to check status' 
    }, { status: 500 });
  }
}
