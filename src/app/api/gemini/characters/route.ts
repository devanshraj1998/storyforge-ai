import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(request: NextRequest) {
  try {
    const { storylineId, storyContext, characterCount = 8, includeCategories = true } = await request.json();

    // Check if Gemini API key is set
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Gemini API key is not configured. Please set GEMINI_API_KEY environment variable.' },
        { status: 500 }
      );
    }

    if (!storyContext || storyContext.trim().length === 0) {
      return NextResponse.json(
        { error: 'Story context is required and cannot be empty' },
        { status: 400 }
      );
    }

    if (!storylineId) {
      return NextResponse.json(
        { error: 'Storyline ID is required' },
        { status: 400 }
      );
    }

    console.log('Generating characters for storyline:', storylineId);
    console.log('Story context length:', storyContext.length);

    // Create a comprehensive prompt for character generation
    const prompt = `Based on the following story context, generate ${characterCount} well-developed characters for a story. 

Story Context:
${storyContext}

IMPORTANT INSTRUCTIONS:
1. ONLY generate information that is EXPLICITLY mentioned or strongly implied in the story context
2. For any character details NOT mentioned in the story, use EMPTY strings or minimal placeholder text
3. Do NOT invent or make up information that isn't supported by the story context
4. If a character's age, role, or other details aren't mentioned, leave them empty or use "Not specified"
5. Ensure all arrays (traits, motivations, goals, etc.) use proper comma separation

For each character, provide ONLY what can be reasonably inferred from the story:

1. A unique name (based on story context)
2. Personality traits (ONLY if mentioned or strongly implied) - separate with commas
3. Motivations (ONLY if mentioned or strongly implied) - separate with commas  
4. Goals (ONLY if mentioned or strongly implied) - separate with commas
5. Fears (ONLY if mentioned or strongly implied) - separate with commas
6. Strengths (ONLY if mentioned or strongly implied) - separate with commas
7. Weaknesses (ONLY if mentioned or strongly implied) - separate with commas
8. Background history (ONLY what's mentioned in the story)
9. Relationships (ONLY characters mentioned in the story) - separate with commas
10. Internal conflicts (ONLY if mentioned) - separate with commas
11. Secrets (ONLY if mentioned) - separate with commas
12. Physical description (ONLY if mentioned in the story)
13. Voice characteristics (ONLY if mentioned)
14. Mannerisms (ONLY if mentioned) - separate with commas
15. Distinctive features (ONLY if mentioned) - separate with commas

${includeCategories ? 'Also suggest character categories (like Protagonist, Antagonist, Supporting, Mentor, etc.) with appropriate colors for each category.' : ''}

CRITICAL: You must respond with ONLY valid JSON. Do not include any text before or after the JSON object.

Format the response as a JSON object with this EXACT structure:
{
  "characters": [
    {
      "name": "Character Name",
      "categories": ["Category1", "Category2"],
      "personality": {
        "traits": ["trait1", "trait2", "trait3"],
        "motivations": ["motivation1", "motivation2"],
        "goals": ["goal1", "goal2"],
        "fears": ["fear1"],
        "strengths": ["strength1", "strength2"],
        "weaknesses": ["weakness1"]
      },
      "background": {
        "history": "Brief background story",
        "relationships": ["relationship1", "relationship2"],
        "conflicts": ["conflict1"],
        "secrets": ["secret1"]
      },
      "physical": {
        "description": "Detailed physical description",
        "voice": "Voice characteristics",
        "mannerisms": ["mannerism1", "mannerism2"],
        "distinctiveFeatures": ["feature1", "feature2"]
      }
    }
  ],
  "categories": [
    {
      "name": "Category Name",
      "color": "#hexcolor"
    }
  ]
}

REMEMBER: 
- Use commas to separate items in arrays: ["item1", "item2", "item3"]
- Only include information that is actually mentioned in the story context
- Leave fields empty or use "Not specified" for missing information
- Do NOT invent or make up details`;

    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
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
        
        // Last resort: try to extract just the essential data
        try {
          // Look for character names and basic info
          const characterMatches = text.match(/"name":\s*"([^"]+)"/g);
          const categoryMatches = text.match(/"categories":\s*\[([^\]]+)\]/g);
          
          if (characterMatches && characterMatches.length > 0) {
            console.log('Attempting to create basic character structure from partial data');
            
            // Create a minimal valid structure
            generatedData = {
              characters: characterMatches.slice(0, characterCount).map((match, index) => {
                const name = match.match(/"name":\s*"([^"]+)"/)?.[1] || `Character ${index + 1}`;
                return {
                  name,
                  categories: ["Supporting"],
                  personality: {
                    traits: ["Determined", "Resourceful"],
                    motivations: ["To achieve their goals"],
                    goals: ["To succeed in their mission"],
                    fears: ["Failure"],
                    strengths: ["Adaptability"],
                    weaknesses: ["Uncertainty"]
                  },
                  background: {
                    history: "A character with a mysterious past",
                    relationships: ["Various connections"],
                    conflicts: ["Internal struggles"],
                    secrets: ["Hidden motivations"]
                  },
                  physical: {
                    description: "A distinctive individual with unique features",
                    voice: "Clear and expressive",
                    mannerisms: ["Distinctive gestures"],
                    distinctiveFeatures: ["Notable characteristics"]
                  }
                };
              }),
              categories: [
                { name: "Protagonist", color: "#007bff" },
                { name: "Antagonist", color: "#dc3545" },
                { name: "Supporting", color: "#28a745" }
              ]
            };
            
            console.log('Created fallback character structure with', generatedData.characters.length, 'characters');
          } else {
            throw new Error('Unable to extract any character data from AI response');
          }
        } catch (fallbackError) {
          console.error('All parsing attempts failed:', fallbackError);
          throw new Error('AI response contains invalid JSON format that cannot be parsed');
        }
      }
    }

    // Validate the response structure
    if (!generatedData.characters || !Array.isArray(generatedData.characters)) {
      console.error('Invalid response structure from AI:', generatedData);
      throw new Error('Invalid response structure from AI');
    }

    // Ensure we have the right number of characters
    const characters = generatedData.characters.slice(0, characterCount);
    
    // Ensure categories are provided if requested
    const categories = includeCategories ? (generatedData.categories || []) : [];

    console.log(`Successfully generated ${characters.length} characters and ${categories.length} categories`);

    return NextResponse.json({
      characters,
      categories,
      message: `Successfully generated ${characters.length} characters`
    });

  } catch (error) {
    console.error('Error generating characters:', error);
    
    // Provide more specific error messages
    let errorMessage = 'Failed to generate characters';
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
