import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { dashboardService } from '@/lib/firebaseServices';
import { Story } from '@/types';

// Basic types for now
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

export type User = {
  id: string;
  name: string;
  email: string;
};

export type PanelNode = {
  id: string;
  title: string;
  text: string;
  order: number;
  storylineId: string | null;
  position: { x: number; y: number };
  coverImageUrl?: string | null;
};

export type LinkEdge = {
  id: string;
  source: string;
  target: string;
  label: string;
};

// Character Management Types
export type CharacterCategory = {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
  storylineId: string;
  createdAt: number;
  updatedAt: number;
};

export type Character = {
  id: string;
  name: string;
  categories: string[];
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
  avatarStatus?: 'idle' | 'generating' | 'error';
  storylineId: string;
  createdAt: number;
  updatedAt: number;
};

export type PublishedStory = {
  id: string;
  version: string;
  title: string;
  content: string;
  summary: string;
  wordCount: number;
  publishedAt: string;
  storylineId: string;
};

// Dashboard store (updated with all required properties)
interface DashboardState {
  nodes: PanelNode[];
  edges: LinkEdge[];
  workbooks: Workbook[];
  storylines: Storyline[];
  user: User;
  selectedWorkbookId: string | null;
  selectedStorylineId: string | null;
  popover: {
    visible: boolean;
    x: number;
    y: number;
    nodeId: string | null;
  };
  characters: Character[];
  characterCategories: CharacterCategory[];
  publishedStories: PublishedStory[];
  selectedPublishedStory: PublishedStory | null;
  
  // Undo functionality
  history: {
    nodes: PanelNode[];
    edges: LinkEdge[];
    workbooks: Workbook[];
    storylines: Storyline[];
    characters: Character[];
    characterCategories: CharacterCategory[];
  }[];
  historyIndex: number;
  maxHistorySize: number;
  
  // Actions
  addNode: (node: PanelNode) => void;
  updateNode: (id: string, updates: Partial<PanelNode>) => void;
  deleteNode: (id: string) => void;
  addEdge: (edge: LinkEdge) => void;
  updateEdge: (id: string, updates: Partial<LinkEdge>) => void;
  updateEdgeLabel: (id: string, newLabel: string) => void;
  deleteEdge: (id: string) => void;
  addWorkbook: (workbook: Workbook) => void;
  updateWorkbook: (id: string, updates: Partial<Workbook>) => void;
  deleteWorkbook: (id: string) => void;
  addStoryline: (storyline: Storyline) => void;
  updateStoryline: (id: string, updates: Partial<Storyline>) => void;
  deleteStoryline: (id: string) => void;
  setSelectedWorkbook: (id: string | null) => void;
  setSelectedStoryline: (id: string | null) => void;
  setPopover: (popover: { visible: boolean; x: number; y: number; nodeId: string | null }) => void;
  createNodeWithGemini: (fromNodeId: string, context: string) => Promise<void>;
  
  // Character management actions
  addCharacter: (character: Character) => void;
  updateCharacter: (id: string, updates: Partial<Character>) => void;
  deleteCharacter: (id: string) => void;
  addCharacterCategory: (category: CharacterCategory) => void;
  updateCharacterCategory: (id: string, updates: Partial<CharacterCategory>) => void;
  deleteCharacterCategory: (id: string) => void;
  generateCharactersWithAI: (storylineId: string) => Promise<void>;
  generateCharacterAvatar: (characterId: string) => Promise<void>;
  generateSceneCover: (nodeId: string) => Promise<void>;
  applyCustomPrompt: (nodeId: string, prompt: string) => Promise<void>;
  createFork: (fromNodeId: string, genre: string) => Promise<void>;
  
  // Node Regeneration
  regenerateNode: (nodeId: string) => Promise<void>;
  
  // Story Publishing
  publishStory: (storylineId: string, wordCountSettings?: { minWordCount: number; maxWordCount: number }) => Promise<void>;
  addPublishedStory: (story: PublishedStory) => void;
  setSelectedPublishedStory: (story: PublishedStory | null) => void;
  
  // AI Story Generation
  generateStoryNodesWithAI: (storylineId: string, storySynopsis: string, nodeCount?: number) => Promise<void>;
  
  // Firebase sync actions
  syncFromFirebase: (userId: string) => Promise<void>;
  setUser: (user: User) => void;
  
  // Undo actions
  saveToHistory: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      // Initialize with empty data - no more mock data!
      nodes: [],
      edges: [],
      workbooks: [],
      storylines: [],
      user: {
        id: '',
        name: '',
        email: ''
      },
      selectedWorkbookId: null,
      selectedStorylineId: null,
      popover: {
        visible: false,
        x: 0,
        y: 0,
        nodeId: null
      },
      // Character management state
      characters: [],
      characterCategories: [],
      publishedStories: [],
      selectedPublishedStory: null,
      
      // Undo functionality
      history: [
        {
          nodes: [],
          edges: [],
          workbooks: [],
          storylines: [],
          characters: [],
          characterCategories: []
        }
      ],
      historyIndex: 0,
      maxHistorySize: 10,
      
      // Actions
      addNode: (node) => set((state) => {
        const newState = { nodes: [...state.nodes, node] };
        // Save to history for undo
        setTimeout(() => get().saveToHistory(), 0);
        return newState;
      }),
      updateNode: (id, patch) => set((state) => {
        const newState = {
          nodes: state.nodes.map(node =>
            node.id === id ? { ...node, ...patch } : node
          )
        };
        // Save to history for undo
        setTimeout(() => get().saveToHistory(), 0);
        return newState;
      }),
      deleteNode: (id) => set((state) => {
        const newState = {
          nodes: state.nodes.filter(node => node.id !== id),
          edges: state.edges.filter(edge => edge.source !== id && edge.target !== id)
        };
        // Save to history for undo
        setTimeout(() => get().saveToHistory(), 0);
        return newState;
      }),
      addEdge: (edge) => set((state) => ({ edges: [...state.edges, edge] })),
      updateEdge: (id, updates) => set((state) => ({
        edges: state.edges.map(edge => edge.id === id ? { ...edge, ...updates } : edge)
      })),
      updateEdgeLabel: (edgeId: string, newLabel: string) => set((state) => ({
        edges: state.edges.map(edge => 
          edge.id === edgeId ? { ...edge, label: newLabel } : edge
        )
      })),
      deleteEdge: (id: string) => set((state) => ({
        edges: state.edges.filter(edge => edge.id !== id)
      })),
      addWorkbook: (workbook) => set((state) => ({ workbooks: [...state.workbooks, workbook] })),
      updateWorkbook: (id, updates) => set((state) => ({
        workbooks: state.workbooks.map(workbook => 
          workbook.id === id ? { ...workbook, ...updates, updatedAt: Date.now() } : workbook
        )
      })),
      deleteWorkbook: (id) => set((state) => ({
        workbooks: state.workbooks.filter(workbook => workbook.id !== id),
        storylines: state.storylines.filter(storyline => storyline.workbookId !== id),
        nodes: state.nodes.map(node => 
          state.storylines.some(s => s.id === node.storylineId && s.workbookId === id) 
            ? { ...node, storylineId: null } 
            : node
        )
      })),
      addStoryline: (storyline) => set((state) => ({ storylines: [...state.storylines, storyline] })),
      updateStoryline: (id, updates) => set((state) => ({
        storylines: state.storylines.map(storyline => 
          storyline.id === id ? { ...storyline, ...updates, updatedAt: Date.now() } : storyline
        )
      })),
      deleteStoryline: (id) => set((state) => ({
        storylines: state.storylines.filter(storyline => storyline.id !== id),
        nodes: state.nodes.map(node => 
          node.storylineId === id ? { ...node, storylineId: null } : node
        )
      })),
      setSelectedWorkbook: (id) => set({ selectedWorkbookId: id, selectedStorylineId: null }),
      setSelectedStoryline: (id) => set({ selectedStorylineId: id }),
      setPopover: (popover) => set({ popover }),
      
      createNodeWithGemini: async (fromNodeId, context) => {
        console.log('Creating node with Gemini:', { fromNodeId, context });
      },

      // Character Management actions
      addCharacter: (character) => set((state) => ({ 
        characters: [...state.characters, character] 
      })),
      
      updateCharacter: async (id, patch) => {
        const { characters } = get();
        const character = characters.find(c => c.id === id);
        if (!character) return;
        
        const updatedCharacter = { ...character, ...patch, updatedAt: Date.now() };
        set((state) => ({
          characters: state.characters.map(c => c.id === id ? updatedCharacter : c)
        }));
      },
      
      deleteCharacter: (id) => set((state) => ({
        characters: state.characters.filter(c => c.id !== id)
      })),
      
      // Character Category actions
      addCharacterCategory: (category) => set((state) => ({ 
        characterCategories: [...state.characterCategories, category] 
      })),
      
      updateCharacterCategory: (id, updates) => set((state) => ({
        characterCategories: state.characterCategories.map(cat => 
          cat.id === id ? { ...cat, ...updates, updatedAt: Date.now() } : cat
        )
      })),
      
      deleteCharacterCategory: (id) => set((state) => ({
        characterCategories: state.characterCategories.filter(cat => cat.id !== id),
        characters: state.characters.map(char => ({
          ...char,
          categories: char.categories.filter(catId => catId !== id)
        }))
      })),
      
      // AI Character Generation
      generateCharactersWithAI: async (storylineId: string) => {
        const { nodes, storylines, addCharacter, addCharacterCategory } = get();
        const storyline = storylines.find(s => s.id === storylineId);
        if (!storyline) return;
        
        try {
          // Gather all story content from the storyline
          const storylineNodes = nodes.filter(n => n.storylineId === storylineId);
          let storyContext = storylineNodes.map(n => n.text).join('\n\n');
          
          // If no story content exists, create a default context based on storyline name
          if (!storyContext.trim()) {
            storyContext = `This is a storyline called "${storyline.name}". Since no specific story content has been written yet, please generate HUMAN CHARACTERS ONLY (protagonists, supporting characters, mentors, etc.) that would be suitable for a general story in this storyline. Focus on people who can think, speak, and drive the narrative forward.`;
          }
          
          const response = await fetch('/api/gemini/characters', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              storylineId,
              storyContext,
              characterCount: 8,
              includeCategories: true
            })
          });
          
          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`Failed to generate characters: ${errorData.error || response.statusText}`);
          }
          
          const { characters, categories } = await response.json();
          
          // Add new categories if they don't exist
          if (categories && Array.isArray(categories)) {
            categories.forEach((cat: CharacterCategory) => {
              const existingCat = get().characterCategories.find(c => c.name === cat.name);
              if (!existingCat) {
                addCharacterCategory({
                  id: `cat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                  name: cat.name,
                  color: cat.color || `#${Math.floor(Math.random()*16777215).toString(16)}`,
                  isDefault: false,
                  storylineId,
                  createdAt: Date.now(),
                  updatedAt: Date.now()
                });
              }
            });
          }
          
          // Add generated characters
          if (characters && Array.isArray(characters)) {
            characters.forEach((char: Character) => {
              const categoryIds = (char.categories || []).map((catName: string) => {
                const cat = get().characterCategories.find(c => c.name === catName);
                return cat?.id || '';
              }).filter(Boolean);
              
              // Clean and validate character data
              const cleanPersonality = {
                traits: Array.isArray(char.personality?.traits) ? char.personality.traits : [],
                motivations: Array.isArray(char.personality?.motivations) ? char.personality.motivations : [],
                goals: Array.isArray(char.personality?.goals) ? char.personality.goals : [],
                fears: Array.isArray(char.personality?.fears) ? char.personality.fears : [],
                strengths: Array.isArray(char.personality?.strengths) ? char.personality.strengths : [],
                weaknesses: Array.isArray(char.personality?.weaknesses) ? char.personality.weaknesses : []
              };
              
              const cleanBackground = {
                history: char.background?.history || '',
                relationships: Array.isArray(char.background?.relationships) ? char.background.relationships : [],
                conflicts: Array.isArray(char.background?.conflicts) ? char.background.conflicts : [],
                secrets: Array.isArray(char.background?.secrets) ? char.background.secrets : []
              };
              
              const cleanPhysical = {
                description: char.physical?.description || '',
                voice: char.physical?.voice || '',
                mannerisms: Array.isArray(char.physical?.mannerisms) ? char.physical.mannerisms : [],
                distinctiveFeatures: Array.isArray(char.physical?.distinctiveFeatures) ? char.physical.distinctiveFeatures : []
              };
              
              addCharacter({
                id: `char-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                name: char.name || 'Unnamed Character',
                categories: categoryIds,
                personality: cleanPersonality,
                background: cleanBackground,
                physical: cleanPhysical,
                storylineId,
                createdAt: Date.now(),
                updatedAt: Date.now()
              });
            });
          }
          
        } catch (error) {
          console.error('Failed to generate characters with AI:', error);
          throw error;
        }
      },
      
      generateCharacterAvatar: async (characterId: string) => {
        const { characters, updateCharacter } = get();
        const character = characters.find(c => c.id === characterId);
        if (!character) return;
        
        try {
          updateCharacter(characterId, { avatarStatus: 'generating' });
          
          const response = await fetch('/api/gemini/avatar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              characterId,
              characterName: character.name,
              characterDescription: character.physical.description,
              personality: character.personality.traits.join(', ')
            })
          });
          
          if (!response.ok) throw new Error('Failed to generate avatar');
          
          const { dataUrl } = await response.json();
          
          updateCharacter(characterId, { 
            avatarUrl: dataUrl,
            avatarStatus: 'idle'
          });
          
        } catch (error) {
          console.error('Failed to generate character avatar:', error);
          updateCharacter(characterId, { avatarStatus: 'error' });
          throw error;
        }
      },

      generateSceneCover: async (nodeId: string) => {
        const { nodes, updateNode } = get();
        const node = nodes.find(n => n.id === nodeId);
        if (!node) return;
        
        try {
          const response = await fetch('/api/generate-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt: `Create a cinematic cover image for a story scene titled "${node.title}". The scene description: ${node.text.slice(0, 200)}. Style: cinematic, dramatic lighting, 16:9 aspect ratio, high quality, storybook illustration style.`,
              size: '1280x720'
            })
          });
          
          if (!response.ok) throw new Error('Failed to generate cover image');
          
          const { imageUrl } = await response.json();
          
          updateNode(nodeId, { coverImageUrl: imageUrl });
          
        } catch (error) {
          console.error('Failed to generate scene cover:', error);
          throw error;
        }
      },

      applyCustomPrompt: async (nodeId: string, prompt: string) => {
        const { nodes, updateNode } = get();
        const node = nodes.find(n => n.id === nodeId);
        if (!node) return;
        
        try {
          const response = await fetch('/api/gemini/text', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              nodeId,
              prompt,
              context: node.text
            })
          });
          
          if (!response.ok) throw new Error('Failed to apply custom prompt');
          
          const { generatedText } = await response.json();
          
          updateNode(nodeId, { text: generatedText });
          
        } catch (error) {
          console.error('Failed to apply custom prompt:', error);
          throw error;
        }
      },

      createFork: async (fromNodeId: string, genre: string) => {
        const { nodes, addNode, addEdge, storylines, selectedStorylineId } = get();
        const fromNode = nodes.find(n => n.id === fromNodeId);
        if (!fromNode) return;
        
        try {
          // Get the current storyline context
          const currentStoryline = storylines.find(s => s.id === selectedStorylineId);
          if (!currentStoryline) {
            throw new Error('No storyline selected');
          }
          
          // Get all nodes in the current storyline for context
          const storylineNodes = nodes.filter(n => n.storylineId === selectedStorylineId);
          
          // Get characters for this storyline
          const { characters } = get();
          const storylineCharacters = characters.filter(c => c.storylineId === selectedStorylineId);
          const characterNames = storylineCharacters.length > 0 
            ? storylineCharacters.map(c => c.name)
            : ['protagonist', 'supporting characters'];
          
          // Extract character details for richer context
          const characterDetails = storylineCharacters.map(char => ({
            name: char.name,
            personality: char.personality?.traits?.join(', ') || '',
            background: char.background?.history || '',
            role: char.role || 'supporting character'
          }));
          
          // Analyze story themes from existing content
          const allText = storylineNodes.map(n => n.text).join(' ');
          const commonThemes = extractThemes(allText);
          
          // Build story context from existing nodes
          const storyContext = {
            currentScene: fromNode.text,
            allScenes: storylineNodes.map(n => ({
              id: n.id,
              title: n.title,
              text: n.text,
              order: n.order,
              genre: null // PanelNode doesn't have genre property
            })),
            storyArc: {
              beginning: storylineNodes[0]?.text || '',
              middle: storylineNodes.length > 2 ? storylineNodes[Math.floor(storylineNodes.length / 2)]?.text || '' : '',
              current: fromNode.text,
              totalScenes: storylineNodes.length
            },
            characters: characterNames,
            characterDetails: characterDetails,
            setting: currentStoryline.name || 'this world',
            themes: commonThemes.length > 0 ? commonThemes : ['personal growth', 'adventure']
          };
          
          const response = await fetch('/api/gemini/branches', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              storyId: selectedStorylineId,
              sceneId: fromNodeId,
              genres: [genre],
              storyContext
            })
          });
          
          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`Failed to create fork: ${errorData.message || response.statusText}`);
          }
          
          const { options } = await response.json();
          
          if (!options || !Array.isArray(options) || options.length === 0) {
            throw new Error('No fork options generated');
          }
          
          // Create a new node from the first option
          const selectedOption = options[0];
          const newNode = {
            id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            text: selectedOption.storyChunk,
            title: selectedOption.title,
            storylineId: fromNode.storylineId,
            position: { x: fromNode.position.x + 200, y: fromNode.position.y + 100 },
            type: 'panel',
            order: storylineNodes.length + 1
          };
          
          addNode(newNode);
          
          // Add edge connecting the nodes
          const newEdge = {
            id: `edge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            source: fromNodeId,
            target: newNode.id,
            label: `Fork to ${selectedOption.genre}`
          };
          addEdge(newEdge);
          
        } catch (error) {
          console.error('Failed to create fork:', error);
          throw error;
        }
      },

      regenerateNode: async (nodeId: string) => {
        const { nodes, edges, updateNode, storylines, selectedStorylineId, characters } = get();
        const currentNode = nodes.find(n => n.id === nodeId);
        if (!currentNode) return;

        try {
          // Find the source node (node that connects to this one)
          const incomingEdge = edges.find(e => e.target === nodeId);
          if (!incomingEdge) {
            throw new Error('No incoming connection found for this node');
          }

          const sourceNode = nodes.find(n => n.id === incomingEdge.source);
          if (!sourceNode) {
            throw new Error('Source node not found');
          }

          // Get the current storyline context
          const currentStoryline = storylines.find(s => s.id === selectedStorylineId);
          if (!currentStoryline) {
            throw new Error('No storyline selected');
          }

          // Get all nodes in the current storyline for context
          const storylineNodes = nodes.filter(n => n.storylineId === selectedStorylineId);
          
          // Get characters for this storyline
          const storylineCharacters = characters.filter(c => c.storylineId === selectedStorylineId);
          const characterNames = storylineCharacters.length > 0 
            ? storylineCharacters.map(c => c.name)
            : ['protagonist', 'supporting characters'];

          // Extract character details for richer context
          const characterDetails = storylineCharacters.map(char => ({
            name: char.name,
            personality: char.personality?.traits?.join(', ') || '',
            background: char.background?.history || '',
            role: char.role || 'supporting character'
          }));

          // Analyze story themes from existing content
          const allText = storylineNodes.map(n => n.text).join(' ');
          const commonThemes = extractThemes(allText);

          // Build story context for regeneration
          const storyContext = {
            storylineName: currentStoryline.name,
            allNodes: storylineNodes.map(n => ({
              id: n.id,
              title: n.title,
              text: n.text,
              order: n.order
            })),
            characters: characterNames,
            setting: currentStoryline.name || 'this world',
            themes: commonThemes.length > 0 ? commonThemes : ['personal growth', 'adventure']
          };

          const response = await fetch('/api/gemini/regenerate-node', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              nodeId,
              currentNodeContent: currentNode.text,
              currentNodeTitle: currentNode.title,
              sourceNodeContent: sourceNode.text,
              sourceNodeTitle: sourceNode.title,
              connectionLabel: incomingEdge.label,
              storyContext
            })
          });

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`Failed to regenerate node: ${errorData.message || response.statusText}`);
          }

          const { updatedContent, updatedTitle, reasoning } = await response.json();

          // Update the current node with regenerated content
          updateNode(nodeId, {
            text: updatedContent,
            title: updatedTitle
          });

          console.log('Node regenerated successfully:', { reasoning });

        } catch (error) {
          console.error('Failed to regenerate node:', error);
          throw error;
        }
      },

      publishStory: async (storylineId: string, wordCountSettings?: { minWordCount: number; maxWordCount: number }) => {
        const { nodes, edges, storylines, characters } = get();
        const currentStoryline = storylines.find(s => s.id === storylineId);
        if (!currentStoryline) {
          throw new Error('Storyline not found');
        }

        try {
          // Get all nodes and edges for this storyline
          const storylineNodes = nodes.filter(n => n.storylineId === storylineId);
          const storylineEdges = edges.filter(e => 
            storylineNodes.some(n => n.id === e.source || n.id === e.target)
          );

          if (storylineNodes.length === 0) {
            throw new Error('No nodes found in storyline');
          }

          // Get characters for this storyline
          const storylineCharacters = characters.filter(c => c.storylineId === storylineId);
          const characterNames = storylineCharacters.length > 0 
            ? storylineCharacters.map(c => c.name)
            : ['protagonist', 'supporting characters'];

          // Analyze story themes from existing content
          const allText = storylineNodes.map(n => n.text).join(' ');
          const commonThemes = extractThemes(allText);

          // Build comprehensive story context for publishing
          const characterDetails = storylineCharacters.map(char => ({
            name: char.name,
            personality: char.personality?.traits?.join(', ') || '',
            background: char.background?.history || '',
            role: char.role || 'supporting character',
            motivations: char.personality?.motivations?.join(', ') || '',
            goals: char.personality?.goals?.join(', ') || '',
            fears: char.personality?.fears?.join(', ') || '',
            relationships: char.background?.relationships?.join(', ') || ''
          }));

          // Analyze story structure and pacing
          const storyStructure = {
            totalScenes: storylineNodes.length,
            beginning: storylineNodes[0]?.text || '',
            middle: storylineNodes.length > 2 ? storylineNodes[Math.floor(storylineNodes.length / 2)]?.text || '' : '',
            ending: storylineNodes[storylineNodes.length - 1]?.text || '',
            sceneVariety: storylineNodes.map(n => n.title).join(' → ')
          };

          const storyContext = {
            storylineName: currentStoryline.name,
            characters: characterNames,
            characterDetails: characterDetails,
            setting: currentStoryline.name || 'this world',
            themes: commonThemes.length > 0 ? commonThemes : ['personal growth', 'adventure'],
            storyStructure: storyStructure,
            totalWordCount: storylineNodes.reduce((total, node) => total + node.text.split(' ').length, 0)
          };

          const response = await fetch('/api/gemini/publish-story', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              storylineId,
              nodes: storylineNodes.map(n => ({
                id: n.id,
                title: n.title,
                text: n.text,
                order: n.order
              })),
              edges: storylineEdges,
              storyContext,
              wordCountSettings: wordCountSettings || { minWordCount: 800, maxWordCount: 1500 }
            })
          });

          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`Failed to publish story: ${errorData.message || response.statusText}`);
          }

          const { publishedStory } = await response.json();

          // Add to published stories
          get().addPublishedStory(publishedStory);

          return publishedStory;

        } catch (error) {
          console.error('Failed to publish story:', error);
          throw error;
        }
      },

      addPublishedStory: (story: PublishedStory) => set((state) => ({
        publishedStories: [...state.publishedStories, story]
      })),
      
      setSelectedPublishedStory: (story: PublishedStory | null) => set({ selectedPublishedStory: story }),
      
      // AI Story Generation
      generateStoryNodesWithAI: async (storylineId: string, storySynopsis: string, nodeCount?: number) => {
        const { addNode } = get();
        
        try {
          const response = await fetch('/api/gemini/story', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              storylineId,
              storySynopsis,
              nodeCount: nodeCount || 6
            })
          });
          
          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`Failed to generate story nodes: ${errorData.error || response.statusText}`);
          }
          
          const { storyNodes } = await response.json();
          
          // Add generated story nodes to the store
          if (storyNodes && Array.isArray(storyNodes)) {
            storyNodes.forEach((node: PanelNode) => {
              const newNode = {
                ...node,
                id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                storylineId: storylineId
              };
              addNode(newNode);
            });
          }
          
        } catch (error) {
          console.error('Failed to generate story nodes with AI:', error);
          throw error;
        }
      },
      
      // Firebase sync actions
      syncFromFirebase: async (userId: string) => {
        console.log('Syncing from Firebase for user:', userId);
        try {
          // Get workbooks first
          const workbooks = await dashboardService.getUserWorkbooks(userId);
          set({ workbooks });
          
          // Get storylines for each workbook
          let allStorylines: Storyline[] = [];
          for (const workbook of workbooks) {
            const storylines = await dashboardService.getStorylinesForWorkbook(userId, workbook.id);
            allStorylines = [...allStorylines, ...storylines];
          }
          set({ storylines: allStorylines });
          
          // Get nodes and edges for each storyline
          let allNodes: PanelNode[] = [];
          let allEdges: LinkEdge[] = [];
          for (const storyline of allStorylines) {
            const nodes = await dashboardService.getNodesForStoryline(userId, storyline.id);
            const edges = await dashboardService.getEdgesForStoryline(userId, storyline.id);
            allNodes = [...allNodes, ...nodes];
            allEdges = [...allEdges, ...edges];
          }
          set({ nodes: allNodes, edges: allEdges });
          
          // For now, characters and categories are empty arrays
          set({ characters: [], characterCategories: [] });
          
          console.log('Firebase sync complete.');
        } catch (error) {
          console.error('Failed to sync from Firebase:', error);
          throw error;
        }
      },
      setUser: (user: User) => set({ user }),
      
      // Undo actions
      saveToHistory: () => {
        const state = get();
        const currentState = {
          nodes: [...state.nodes],
          edges: [...state.edges],
          workbooks: [...state.workbooks],
          storylines: [...state.storylines],
          characters: [...state.characters],
          characterCategories: [...state.characterCategories]
        };
        
        set((state) => ({
          history: [...state.history, currentState],
          historyIndex: state.historyIndex + 1
        }));
        
        // Limit history size
        const { history } = get();
        if (history.length > state.maxHistorySize) {
          set((state) => ({
            history: state.history.slice(-state.maxHistorySize),
            historyIndex: Math.min(state.historyIndex, state.maxHistorySize - 1)
          }));
        }
      },
      undo: () => {
        const { history, historyIndex } = get();
        if (historyIndex > 0) {
          const previousState = history[historyIndex - 1];
          set({
            nodes: previousState.nodes,
            edges: previousState.edges,
            workbooks: previousState.workbooks,
            storylines: previousState.storylines,
            characters: previousState.characters,
            characterCategories: previousState.characterCategories,
            historyIndex: historyIndex - 1
          });
        }
      },
      redo: () => {
        const { history, historyIndex } = get();
        if (historyIndex < history.length - 1) {
          const nextState = history[historyIndex + 1];
          set({
            nodes: nextState.nodes,
            edges: nextState.edges,
            workbooks: nextState.workbooks,
            storylines: nextState.storylines,
            characters: nextState.characters,
            characterCategories: nextState.characterCategories,
            historyIndex: historyIndex + 1
          });
        }
      },
      canUndo: () => get().historyIndex > 0,
      canRedo: () => get().historyIndex < get().history.length - 1
    }),
    {
      name: 'storyforge-dashboard-storage',
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
        workbooks: state.workbooks,
        storylines: state.storylines,
        selectedWorkbookId: state.selectedWorkbookId,
        selectedStorylineId: state.selectedStorylineId,
        characters: state.characters,
        characterCategories: state.characterCategories
      })
    }
  )
);

// Home store (simplified)
interface HomeState {
  user: User | null;
  stories: Story[];
  viewMode: 'grid' | 'list';
  generatingCovers: Set<string>;
  
  setUser: (user: User) => void;
  loadStories: () => Promise<void>;
  createStory: (title: string, summary?: string) => Promise<string>;
  updateStory: (storyId: string, patch: Partial<Story>) => Promise<void>;
  deleteStory: (storyId: string) => Promise<void>;
  generateCover: (storyId: string) => Promise<void>;
  setViewMode: (mode: 'grid' | 'list') => void;
  renameStory: (storyId: string, newTitle: string) => Promise<void>;
  toggleStoryVisibility: (storyId: string) => Promise<void>;
}

export const useHomeStore = create<HomeState>()(
  (set, get) => ({
    user: null,
    stories: [],
    viewMode: 'grid',
    generatingCovers: new Set(),
    
    setUser: (user: User) => set({ user }),
    loadStories: async () => {},
    createStory: async () => 'story-id',
    updateStory: async () => {},
    deleteStory: async () => {},
    generateCover: async () => {},
    setViewMode: (mode) => set({ viewMode: mode }),
    renameStory: async () => {},
    toggleStoryVisibility: async () => {}
  })
);

// Helper function to extract themes from story text
function extractThemes(text: string): string[] {
  const themeKeywords = {
    'personal growth': ['growth', 'change', 'learn', 'develop', 'transform', 'evolve'],
    'adventure': ['adventure', 'journey', 'quest', 'explore', 'discover', 'venture'],
    'mystery': ['mystery', 'secret', 'clue', 'investigate', 'solve', 'puzzle'],
    'romance': ['love', 'romance', 'relationship', 'heart', 'passion', 'affection'],
    'conflict': ['conflict', 'struggle', 'battle', 'fight', 'challenge', 'obstacle'],
    'friendship': ['friend', 'friendship', 'bond', 'companion', 'ally', 'support'],
    'family': ['family', 'parent', 'child', 'sibling', 'home', 'heritage'],
    'redemption': ['redemption', 'forgiveness', 'second chance', 'repent', 'heal'],
    'power': ['power', 'strength', 'ability', 'control', 'influence', 'authority'],
    'freedom': ['freedom', 'liberty', 'choice', 'independence', 'escape', 'liberation']
  };

  const foundThemes: string[] = [];
  const lowerText = text.toLowerCase();

  for (const [theme, keywords] of Object.entries(themeKeywords)) {
    const matchCount = keywords.filter(keyword => lowerText.includes(keyword)).length;
    if (matchCount >= 2) { // Require at least 2 keyword matches
      foundThemes.push(theme);
    }
  }

  return foundThemes.length > 0 ? foundThemes : ['personal growth', 'adventure'];
}
