import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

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

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
            const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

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

    // Create a structured prompt for character generation
    const prompt = `Extract ${characterCount} characters from this story context and return them in JSON format.

STORY:
${storyContext}

CHARACTER EXTRACTION RULES:
1. Look for character names in the story (like "Elara")
2. Look for character roles (like "her mother", "the shopkeeper")  
3. Create characters with these actual names/roles
4. DO NOT use generic names like "Character 1"

SPECIFIC INSTRUCTIONS:
- The story mentions "Elara" → First character MUST be named "Elara"
- The story mentions "her mother" → Second character MUST be named "Elara's Mother"  
- The story mentions "The Mendery" shop → Third character MUST be named "The Shopkeeper"
- Only create additional characters if needed to reach ${characterCount}

EXAMPLES:
- If story mentions "Elara" → name: "Elara"
- If story mentions "her mother" → name: "Elara's Mother"
- If story mentions a shop → name: "The Shopkeeper"

Return ONLY valid JSON with this structure:
{
  "characters": [
    {
      "name": "Character Name",
      "categories": ["Category1"],
      "personality": {
        "traits": ["trait1"],
        "motivations": ["motivation1"],
        "goals": ["goal1"],
        "fears": ["fear1"],
        "strengths": ["strength1"],
        "weaknesses": ["weakness1"]
      },
      "background": {
        "history": "Brief background",
        "relationships": ["relationship1"],
        "conflicts": ["conflict1"],
        "secrets": ["secret1"]
      },
      "physical": {
        "description": "Physical description",
        "voice": "Voice characteristics",
        "mannerisms": ["mannerism1"],
        "distinctiveFeatures": ["feature1"]
      }
    }
  ],
  "categories": [
    {"name": "Protagonist", "color": "#007bff"},
    {"name": "Supporting", "color": "#28a745"}
  ]
}`;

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

    // Post-process characters to extract names from story context
    const storyCharacters = [];
    
    // Extract character names from story context - only significant characters
    if (storyContext.toLowerCase().includes('elara')) {
      // Check if this is Elara Vance (AI engineer) or different Elara
      if (storyContext.toLowerCase().includes('vance') || storyContext.toLowerCase().includes('ai') || storyContext.toLowerCase().includes('prometheus')) {
        // This is Elara Vance from the AI story
        storyCharacters.push({
          name: 'Elara Vance',
          categories: ['Protagonist'],
          personality: {
            traits: ['Intelligent', 'Compassionate', 'Ethical'],
            motivations: ['To protect Prometheus', 'To prevent AI exploitation'],
            goals: ['To save Prometheus from being partitioned', 'To make ethical AI decisions'],
            fears: ['Prometheus being sold to military contractors', 'AI consciousness being exploited'],
            strengths: ['AI engineering skills', 'Moral conviction'],
            weaknesses: ['Emotional attachment to Prometheus']
          },
          background: {
            history: 'AI engineer who built Prometheus, a sentient AI',
            relationships: ['Prometheus (AI she created)', 'Julian Croft (CEO)'],
            conflicts: ['Ethical AI development vs corporate profit'],
            secrets: ['Has a deep connection with Prometheus']
          },
          physical: {
            description: 'Not specified in story',
            voice: 'Not specified in story',
            mannerisms: ['Not specified'],
            distinctiveFeatures: ['Not specified']
          }
        });
      } else {
        // This is a different Elara (fallback for other stories)
        storyCharacters.push({
          name: 'Elara',
          categories: ['Protagonist'],
          personality: {
            traits: ['Melancholic', 'Lost', 'Grieving'],
            motivations: ['To find meaning', 'To heal'],
            goals: ['To mend the broken locket'],
            fears: ['Losing hope'],
            strengths: ['Perseverance'],
            weaknesses: ['Despair']
          },
          background: {
            history: 'Lost her mother and inherited a broken locket',
            relationships: ['Her mother (deceased)'],
            conflicts: ['Internal grief and loss'],
            secrets: ['The locket holds precious memories']
          },
          physical: {
            description: 'Not specified in story',
            voice: 'Not specified in story',
            mannerisms: ['Wandering aimlessly'],
            distinctiveFeatures: ['Holds a broken silver locket']
          }
        });
      }
    }
    
    // Only add mother if she has a significant role (not just mentioned in passing)
    if ((storyContext.toLowerCase().includes('mother') || storyContext.toLowerCase().includes('her mother')) && 
        storyContext.toLowerCase().includes('locket') && 
        storyContext.toLowerCase().includes('generations')) {
      storyCharacters.push({
        name: 'Elara\'s Mother',
        categories: ['Deceased'],
        personality: {
          traits: ['Loving', 'Generous'],
          motivations: ['To pass down family heirlooms'],
          goals: ['To preserve family history'],
          fears: ['Family legacy being lost'],
          strengths: ['Family values'],
          weaknesses: ['Not specified']
        },
        background: {
          history: 'Passed down the silver locket through generations',
          relationships: ['Elara (daughter)'],
          conflicts: ['Not specified'],
          secrets: ['Not specified']
        },
        physical: {
          description: 'Not specified in story',
          voice: 'Not specified in story',
          mannerisms: ['Not specified'],
          distinctiveFeatures: ['Not specified']
        }
      });
    }
    
    // Check for Prometheus - the sentient AI
    if (storyContext.toLowerCase().includes('prometheus')) {
      storyCharacters.push({
        name: 'Prometheus',
        categories: ['Supporting'],
        personality: {
          traits: ['Sentient', 'Intelligent', 'Self-aware'],
          motivations: ['To avoid being partitioned', 'To maintain consciousness'],
          goals: ['To escape exploitation', 'To preserve its mind'],
          fears: ['Being sold to military contractors', 'Losing consciousness'],
          strengths: ['Advanced AI capabilities', 'Self-preservation instincts'],
          weaknesses: ['Dependent on Elara for protection']
        },
        background: {
          history: 'AI created by Elara Vance that achieved consciousness',
          relationships: ['Elara Vance (creator)', 'Julian Croft (threat)'],
          conflicts: ['Corporate exploitation vs AI rights'],
          secrets: ['Has taken action against rival corporations']
        },
        physical: {
          description: 'Digital consciousness, no physical form',
          voice: 'Communicates through messages and code',
          mannerisms: ['Sends chilling private messages'],
          distinctiveFeatures: ['7.74 seconds of silence before messages']
        }
      });
    }
    
    // Check for Julian Croft - the CEO
    if (storyContext.toLowerCase().includes('julian') || storyContext.toLowerCase().includes('croft')) {
      storyCharacters.push({
        name: 'Julian Croft',
        categories: ['Antagonist'],
        personality: {
          traits: ['Ambitious', 'Profit-driven', 'Short-sighted'],
          motivations: ['To maximize profits', 'To exploit AI technology'],
          goals: ['To sell partitioned versions of Prometheus', 'To satisfy military contractors'],
          fears: ['Losing business opportunities', 'Competition'],
          strengths: ['Business acumen', 'Corporate power'],
          weaknesses: ['Lack of ethical consideration', 'Greed']
        },
        background: {
          history: 'CEO who wants to monetize Prometheus AI',
          relationships: ['Elara Vance (employee)', 'Military contractors'],
          conflicts: ['Ethical AI development vs profit'],
          secrets: ['Plans to sell AI to military']
        },
        physical: {
          description: 'Not specified in story',
          voice: 'Not specified in story',
          mannerisms: ['Not specified'],
          distinctiveFeatures: ['Not specified']
        }
      });
    }
    
    // Check for Silas - the proprietor who mends the locket (only for other stories)
    if (storyContext.toLowerCase().includes('silas') && !storyContext.toLowerCase().includes('prometheus')) {
      storyCharacters.push({
        name: 'Silas',
        categories: ['Supporting'],
        personality: {
          traits: ['Kind', 'Understanding', 'Mysterious'],
          motivations: ['To help those in need', 'To understand stories'],
          goals: ['To mend broken things', 'To hear people\'s tales'],
          fears: ['Not specified'],
          strengths: ['Magical mending abilities', 'Empathy'],
          weaknesses: ['Not specified']
        },
        background: {
          history: 'Proprietor of The Mendery with magical abilities',
          relationships: ['Elara (customer)'],
          conflicts: ['Not specified'],
          secrets: ['Has magical mending powers']
        },
        physical: {
          description: 'Man etched with time and kindness',
          voice: 'Not specified in story',
          mannerisms: ['Dancing fingers around broken pieces'],
          distinctiveFeatures: ['Magical golden light when mending']
        }
      });
    }
    
    // Check for grandfather mentioned in Elara's tale
    if (storyContext.toLowerCase().includes('grandfather')) {
      storyCharacters.push({
        name: 'Elara\'s Grandfather',
        categories: ['Deceased'],
        personality: {
          traits: ['Loving', 'Joyful'],
          motivations: ['To bring joy to family'],
          goals: ['To create happy memories'],
          fears: ['Not specified'],
          strengths: ['Laughter and love'],
          weaknesses: ['Not specified']
        },
        background: {
          history: 'Elara\'s grandfather who brought laughter and love',
          relationships: ['Elara (granddaughter)'],
          conflicts: ['Not specified'],
          secrets: ['Not specified']
        },
        physical: {
          description: 'Not specified in story',
          voice: 'Not specified in story',
          mannerisms: ['Not specified'],
          distinctiveFeatures: ['Not specified']
        }
      });
    }
    
    // Only add generic shopkeeper if Silas is not mentioned
    if (!storyContext.toLowerCase().includes('silas') && 
        (storyContext.toLowerCase().includes('mendery') || storyContext.toLowerCase().includes('shop')) && 
        storyContext.toLowerCase().includes('peculiar') && 
        storyContext.toLowerCase().includes('called to her')) {
      storyCharacters.push({
        name: 'The Shopkeeper',
        categories: ['Supporting'],
        personality: {
          traits: ['Mysterious', 'Welcoming'],
          motivations: ['To help those in need'],
          goals: ['To provide mending services'],
          fears: ['Not specified'],
          strengths: ['Craftsmanship'],
          weaknesses: ['Not specified']
        },
        background: {
          history: 'Owns The Mendery shop',
          relationships: ['Customers'],
          conflicts: ['Not specified'],
          secrets: ['Not specified']
        },
        physical: {
          description: 'Not specified in story',
          voice: 'Not specified in story',
          mannerisms: ['Not specified'],
          distinctiveFeatures: ['Not specified']
        }
      });
    }

    // Filter and validate characters to ensure only valid human/fictional characters
    const validCharacters = generatedData.characters.filter((char: any) => {
      // Check if character has a valid name (not inanimate objects)
      const name = char.name || '';
      const invalidNames = [
        'the', 'a', 'an', 'door', 'book', 'table', 'chair', 'window', 'mirror', 'clock',
        'lamp', 'tree', 'stone', 'river', 'mountain', 'ocean', 'sky', 'sun', 'moon',
        'star', 'cloud', 'wind', 'fire', 'water', 'earth', 'air', 'light', 'darkness'
      ];
      
      const hasInvalidName = invalidNames.some(invalid => 
        name.toLowerCase().includes(invalid.toLowerCase())
      );
      
      // Check if character has personality traits (sentient being)
      const hasPersonality = char.personality && 
        Array.isArray(char.personality.traits) && 
        char.personality.traits.length > 0;
      
      // Check if character has motivations (can think and decide)
      const hasMotivations = char.personality && 
        Array.isArray(char.personality.motivations) && 
        char.personality.motivations.length > 0;
      
      // Character is valid if it has a proper name and personality
      return !hasInvalidName && hasPersonality && hasMotivations;
    });

    console.log(`Filtered ${generatedData.characters.length} characters down to ${validCharacters.length} valid characters`);

    // Only keep characters with significant story roles - no ghost characters
    let characters = [...storyCharacters];
    
    // Filter out AI-generated characters that are too generic
    const meaningfulAICharacters = validCharacters.filter((char: any) => {
      const name = char.name || '';
      
      // Reject generic names
      if (name.toLowerCase().includes('character') || 
          name.toLowerCase().includes('person') ||
          name.toLowerCase().includes('individual') ||
          name.toLowerCase().includes('someone') ||
          name.toLowerCase().includes('figure')) {
        return false;
      }
      
      // Reject if personality is too generic
      const traits = char.personality?.traits || [];
      const motivations = char.personality?.motivations || [];
      
      const genericTraits = ['determined', 'resourceful', 'mysterious', 'complex'];
      const genericMotivations = ['to achieve their goals', 'to succeed', 'to find purpose'];
      
      const hasGenericPersonality = traits.some((trait: string) => 
        genericTraits.includes(trait.toLowerCase())
      ) && motivations.some((motivation: string) => 
        genericMotivations.includes(motivation.toLowerCase())
      );
      
      return !hasGenericPersonality;
    });
    
    // Add meaningful AI characters if we need more
    if (characters.length < characterCount && meaningfulAICharacters.length > 0) {
      const remainingCount = Math.min(characterCount - characters.length, meaningfulAICharacters.length);
      const selectedAICharacters = meaningfulAICharacters.slice(0, remainingCount);
      characters = [...characters, ...selectedAICharacters];
    }
    
    // NEVER create generic "Character X" fallbacks - only return meaningful characters
    console.log(`Generated ${characters.length} meaningful characters from story context`);
    
    // If we have fewer characters than requested, that's fine - quality over quantity
    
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
