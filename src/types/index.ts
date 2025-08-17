export type Visibility = "private" | "public";

export type Story = {
  id: string;
  title: string;
  summary?: string;
  content?: string;            // concatenated scenes or synopsis
  coverImageUrl?: string | null;
  coverStatus?: "idle" | "generating" | "error";
  visibility: Visibility;
  updatedAt: number;           // epoch ms
  createdAt: number;
};

export type User = { 
  id: string; 
  name: string; 
  email?: string | null 
};

// Workbook and Storyline hierarchy
export type Workbook = {
  id: string;
  name: string;
  description?: string;
  color: string;
  createdAt: number;
  updatedAt: number;
};

export type Storyline = {
  id: string;
  name: string;
  color: string;
  workbookId: string; // Reference to parent workbook
  order: number;
  createdAt: number;
  updatedAt: number;
};

export type PanelNode = {
  id: string;
  title: string;
  text: string;
  order: number;
  storylineId: string | null;
  position: { x: number; y: number };
  coverImageUrl?: string | null;
  genre?: string | null;
};

export type LinkEdge = {
  id: string;
  source: string;
  target: string;
  label: string;
};

// New types for Gemini AI integration
export type ForkOption = {
  id: string;
  title: string;
  genre: string;
  logline: string;
  hook: string;
  storyChunk: string;
};

export type SceneNode = {
  id: string;
  title: string;
  text: string;
  order: number;
  coverImageUrl?: string | null;
  genre?: string | null;
  position: { x: number; y: number };
  updatedAt: number;
};

export type EdgeLink = { 
  id: string; 
  source: string; 
  target: string; 
  label?: string; 
  kind?: "fork" | "link" 
};

export type GeminiError = { 
  message: string 
};

// Story context types for AI generation
export type StoryContext = {
  currentScene: string;
  allScenes: Array<{
    id: string;
    title: string;
    text: string;
    order: number;
    genre?: string | null;
  }>;
  storyArc: {
    beginning: string;
    middle: string;
    current: string;
    totalScenes: number;
  };
  characters: string[];
  setting: string;
  themes: string[];
};

// New Character Management Types
export type CharacterCategory = {
  id: string;
  name: string;
  color: string;
  isDefault: boolean; // For Protagonist, Antagonist, Supporting
  storylineId: string;
  createdAt: number;
  updatedAt: number;
};

export type Character = {
  id: string;
  name: string;
  categories: string[]; // Array of category IDs
  age?: number;
  role?: string;
  personality: {
    traits: string[];
    motivations: string[];
    goals: string[];
    fears: string[];
    strengths: string[];
    weaknesses: string[];
  };
  background: {
    history: string;
    relationships: string[];
    conflicts: string[];
    secrets: string[];
  };
  physical: {
    description: string;
    voice: string;
    mannerisms: string[];
    distinctiveFeatures: string[];
  };
  avatarUrl?: string | null;
  avatarStatus?: "idle" | "generating" | "error";
  storylineId: string;
  createdAt: number;
  updatedAt: number;
};

export type CharacterGenerationRequest = {
  storylineId: string;
  storyContext: string;
  characterCount?: number;
  includeCategories?: boolean;
};

export type GeneratedCharacter = {
  name: string;
  category: string;
  personality: {
    traits: string[];
    motivations: string[];
    goals: string[];
    fears: string[];
    strengths: string[];
    weaknesses: string[];
  };
  background: {
    history: string;
    relationships: string[];
    conflicts: string[];
    secrets: string[];
  };
  physical: {
    description: string;
    voice: string;
    mannerisms: string[];
    distinctiveFeatures: string[];
  };
};
