export const PROMPTS = {
  // Continue scene prompts (150-250 tokens)
  continueScene: {
    default: "Continue the story from where it left off, maintaining the established tone and style. Add depth to the characters and advance the plot naturally.",
    mystery: "Continue the mystery, dropping subtle clues while maintaining suspense. Keep the reader guessing about what will happen next.",
    adventure: "Continue the adventure with action and discovery. Include sensory details and make the stakes feel real and immediate.",
    romance: "Continue the romantic tension, building emotional connection between characters. Focus on internal thoughts and subtle gestures.",
    fantasy: "Continue the fantasy world-building, introducing magical elements or expanding on the mystical aspects of the story."
  },

  // Branch options (3 choices)
  branchOptions: {
    default: [
      "Take a dramatic turn that raises the stakes",
      "Explore a character's internal conflict",
      "Introduce a new element that changes everything"
    ],
    mystery: [
      "Reveal a surprising clue that changes the investigation",
      "Introduce a new suspect with a compelling motive",
      "Create a red herring that misleads the protagonist"
    ],
    adventure: [
      "Present an immediate physical challenge or obstacle",
      "Reveal a hidden location or ancient secret",
      "Introduce an ally or enemy that changes the mission"
    ]
  },

  // Connector scene prompts (≤150 tokens)
  connectorScene: {
    default: "Create a brief transitional scene that bridges the previous events to the next major plot point. Keep it concise but meaningful.",
    timePassage: "Show the passage of time in a creative way, perhaps through changing seasons, character growth, or environmental shifts.",
    locationChange: "Describe the journey or transition to a new location, using sensory details to make the movement feel real.",
    emotionalTransition: "Show the character's emotional state changing, perhaps through internal reflection or subtle behavioral changes."
  },

  // Safety classifier
  safetyClassifier: {
    content: "Ensure the generated content is appropriate for general audiences. Avoid graphic violence, explicit content, or harmful stereotypes. Focus on creative storytelling that inspires and entertains.",
    tone: "Maintain a positive, constructive tone that encourages creativity and imagination. Even in darker stories, find moments of hope or growth.",
    diversity: "Represent diverse perspectives and experiences authentically. Avoid harmful stereotypes and ensure all characters are treated with respect and dignity."
  },

  // Gemini cover prompt (16:9, modern illustration)
  geminiCover: {
    prompt: "Create a modern, artistic cover illustration for a story titled '{title}'. The image should be 16:9 aspect ratio (1280x720), PNG format, with no text overlay. Use soft gradients and modern illustration style. The focal subject should be engaging and genre-appropriate. The image should convey the story's mood and themes through visual storytelling. Avoid any text, letters, or written words in the image itself.",
    style: "Modern digital illustration with soft gradients, clean lines, and atmospheric lighting. The style should be suitable for a book cover or digital publication.",
    technical: "1280x720 pixels, PNG format, 16:9 aspect ratio, high quality, no text or writing visible, artistic illustration style"
  }
};

export function getPrompt(type: keyof typeof PROMPTS, variant?: string): string {
  const promptGroup = PROMPTS[type];
  
  if (typeof promptGroup === 'string') {
    return promptGroup;
  }
  
  if (variant && promptGroup[variant as keyof typeof promptGroup]) {
    const variantValue = promptGroup[variant as keyof typeof promptGroup];
    // Handle both string and string[] types
    if (Array.isArray(variantValue)) {
      return variantValue[0] || '';
    }
    return variantValue as string;
  }
  
  // Return default or first available variant
  if (typeof promptGroup === 'object') {
    // Check if the object has a 'default' property
    if ('default' in promptGroup && promptGroup.default) {
      const defaultValue = promptGroup.default;
      // Handle both string and string[] types
      if (Array.isArray(defaultValue)) {
        return defaultValue[0] || '';
      }
      return defaultValue as string;
    }
    // Fall back to first available value
    const firstValue = Object.values(promptGroup)[0];
    if (Array.isArray(firstValue)) {
      return firstValue[0] || '';
    }
    return typeof firstValue === 'string' ? firstValue : '';
  }
  
  return '';
}

export function formatPrompt(template: string, variables: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    return variables[key] || match;
  });
}
