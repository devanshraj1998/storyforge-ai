import { Story } from '@/types';

// In-memory storage with localStorage persistence
class LocalStoriesRepo {
  private stories: Map<string, Story[]> = new Map();
  private readonly STORAGE_KEY = 'storyforge_stories';
  private initialized = false;

  constructor() {
    // Don't initialize in constructor to avoid SSR issues
  }

  private initialize() {
    if (this.initialized) return;
    
    console.log('Initializing LocalStoriesRepo...');
    if (typeof window !== 'undefined') {
      console.log('Window is defined, loading from storage...');
      this.loadFromStorage();
      this.initialized = true;
      console.log('LocalStoriesRepo initialized');
    } else {
      console.log('Window is not defined (SSR)');
    }
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.stories = new Map(Object.entries(parsed));
      }
    } catch (error) {
      console.warn('Failed to load stories from localStorage:', error);
    }
  }

  private saveToStorage() {
    try {
      const obj = Object.fromEntries(this.stories);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(obj));
    } catch (error) {
      console.warn('Failed to save stories to localStorage:', error);
    }
  }

  async getStories(userId: string): Promise<Story[]> {
    this.initialize();
    const userStories = this.stories.get(userId) || [];
    
    // Seed with example stories if none exist
    if (userStories.length === 0) {
      const seedStories = this.createSeedStories(userId);
      this.stories.set(userId, seedStories);
      this.saveToStorage();
      return seedStories;
    }
    
    return userStories;
  }

  async createStory(userId: string, partial: Partial<Story>): Promise<Story> {
    this.initialize();
    const userStories = this.stories.get(userId) || [];
    const now = Date.now();
    
    const story: Story = {
      id: `story-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: partial.title || 'Untitled Story',
      summary: partial.summary || '',
      content: partial.content || '',
      coverImageUrl: null,
      coverStatus: 'idle',
      visibility: partial.visibility || 'private',
      updatedAt: now,
      createdAt: now,
      ...partial
    };
    
    userStories.push(story);
    this.stories.set(userId, userStories);
    this.saveToStorage();
    
    return story;
  }

  async updateStory(userId: string, storyId: string, patch: Partial<Story>): Promise<void> {
    this.initialize();
    const userStories = this.stories.get(userId) || [];
    const storyIndex = userStories.findIndex(s => s.id === storyId);
    
    if (storyIndex !== -1) {
      userStories[storyIndex] = {
        ...userStories[storyIndex],
        ...patch,
        updatedAt: Date.now()
      };
      this.stories.set(userId, userStories);
      this.saveToStorage();
    }
  }

  async deleteStory(userId: string, storyId: string): Promise<void> {
    this.initialize();
    const userStories = this.stories.get(userId) || [];
    const filtered = userStories.filter(s => s.id !== storyId);
    this.stories.set(userId, filtered);
    this.saveToStorage();
  }

  private createSeedStories(userId: string): Story[] {
    const now = Date.now();
    const twoWeeksAgo = now - (14 * 24 * 60 * 60 * 1000);
    
    return [
      {
        id: 'seed-1',
        title: 'The Quantum Garden',
        summary: 'A scientist discovers plants that exist in multiple dimensions simultaneously, leading to a journey through parallel realities.',
        content: 'Dr. Elena Chen stared at the impossible flower in her laboratory. Its petals shimmered with an otherworldly light, appearing to exist in multiple places at once. The quantum garden had begun...',
        coverImageUrl: null,
        coverStatus: 'idle',
        visibility: 'public',
        updatedAt: now - (2 * 24 * 60 * 60 * 1000), // 2 days ago
        createdAt: twoWeeksAgo + (2 * 24 * 60 * 60 * 1000)
      },
      {
        id: 'seed-2',
        title: 'Midnight in the Library',
        summary: 'When the clock strikes midnight, the library books come alive and share their stories with a young librarian.',
        content: 'Sarah had always loved the quiet of the library after hours. But tonight, as the grandfather clock chimed midnight, she heard the rustle of pages turning themselves...',
        coverImageUrl: null,
        coverStatus: 'idle',
        visibility: 'private',
        updatedAt: now - (5 * 24 * 60 * 60 * 1000), // 5 days ago
        createdAt: twoWeeksAgo + (5 * 24 * 60 * 60 * 1000)
      },
      {
        id: 'seed-3',
        title: 'The Last Lighthouse Keeper',
        summary: 'On a remote island, the last lighthouse keeper discovers messages from ships that sailed centuries ago.',
        content: 'Thomas had been the lighthouse keeper for thirty years, but nothing had prepared him for the night he found a message in a bottle dated 1847...',
        coverImageUrl: null,
        coverStatus: 'idle',
        visibility: 'public',
        updatedAt: now - (1 * 24 * 60 * 60 * 1000), // 1 day ago
        createdAt: twoWeeksAgo + (8 * 24 * 60 * 60 * 1000)
      }
    ];
  }
}

// Firestore implementation (placeholder for future use)
class FirestoreStoriesRepo {
  async getStories(userId: string): Promise<Story[]> {
    // TODO: Implement Firestore queries
    throw new Error('Firestore not implemented yet');
  }

  async createStory(userId: string, partial: Partial<Story>): Promise<Story> {
    // TODO: Implement Firestore create
    throw new Error('Firestore not implemented yet');
  }

  async updateStory(userId: string, storyId: string, patch: Partial<Story>): Promise<void> {
    // TODO: Implement Firestore update
    throw new Error('Firestore not implemented yet');
  }

  async deleteStory(userId: string, storyId: string): Promise<void> {
    // TODO: Implement Firestore delete
    throw new Error('Firestore not implemented yet');
  }
}

// Export the local implementation for now
export const repo = new LocalStoriesRepo();

// Uncomment to use Firestore instead:
// export const repo = new FirestoreStoriesRepo();
