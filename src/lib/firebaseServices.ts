import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Story, Workbook, Storyline, PanelNode, LinkEdge } from '@/types';

// Stories collection reference
const getStoriesCollection = (userId: string) => collection(db, 'users', userId, 'stories');

// Dashboard collections
const getWorkbooksCollection = (userId: string) => collection(db, 'users', userId, 'workbooks');
const getStorylinesCollection = (userId: string, workbookId: string) => collection(db, 'users', userId, 'workbooks', workbookId, 'storylines');
const getNodesCollection = (userId: string, storylineId: string) => collection(db, 'users', userId, 'storylines', storylineId, 'nodes');
const getEdgesCollection = (userId: string, storylineId: string) => collection(db, 'users', userId, 'storylines', storylineId, 'edges');

// Story CRUD operations
export const storyService = {
  // Get all stories for a user
  async getUserStories(userId: string): Promise<Story[]> {
    try {
      const storiesRef = getStoriesCollection(userId);
      const q = query(storiesRef, orderBy('updatedAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      const stories: Story[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        stories.push({
          id: doc.id,
          title: data.title,
          summary: data.summary,
          content: data.content,
          coverImageUrl: data.coverImageUrl,
          coverStatus: data.coverStatus || 'idle',
          visibility: data.visibility || 'private',
          updatedAt: data.updatedAt?.toMillis() || Date.now(),
          createdAt: data.createdAt?.toMillis() || Date.now()
        });
      });
      
      console.log(`Fetched ${stories.length} stories for user ${userId}`);
      return stories;
    } catch (error) {
      console.error('Error fetching user stories:', error);
      throw new Error('Failed to fetch stories');
    }
  },

  // Get a single story
  async getStory(userId: string, storyId: string): Promise<Story | null> {
    try {
      const storyRef = doc(db, 'users', userId, 'stories', storyId);
      const storyDoc = await getDoc(storyRef);
      
      if (!storyDoc.exists()) {
        return null;
      }
      
      const data = storyDoc.data();
      return {
        id: storyDoc.id,
        title: data.title,
        summary: data.summary,
        content: data.content,
        coverImageUrl: data.coverImageUrl,
        coverStatus: data.coverStatus || 'idle',
        visibility: data.visibility || 'private',
        updatedAt: data.updatedAt?.toMillis() || Date.now(),
        createdAt: data.createdAt?.toMillis() || Date.now()
      };
    } catch (error) {
      console.error('Error fetching story:', error);
      throw new Error('Failed to fetch story');
    }
  },

  // Create a new story
  async createStory(userId: string, storyData: Omit<Story, 'id' | 'createdAt' | 'updatedAt'>): Promise<Story> {
    try {
      const storiesRef = getStoriesCollection(userId);
      const newStory = {
        ...storyData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      const docRef = await addDoc(storiesRef, newStory);
      console.log(`Created story ${docRef.id} for user ${userId}`);
      
      return {
        id: docRef.id,
        ...storyData,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
    } catch (error) {
      console.error('Error creating story:', error);
      throw new Error('Failed to create story');
    }
  },

  // Update a story
  async updateStory(userId: string, storyId: string, updates: Partial<Story>): Promise<void> {
    try {
      const storyRef = doc(db, 'users', userId, 'stories', storyId);
      await updateDoc(storyRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
      console.log(`Updated story ${storyId} for user ${userId}`);
    } catch (error) {
      console.error('Error updating story:', error);
      throw new Error('Failed to update story');
    }
  },

  // Delete a story
  async deleteStory(userId: string, storyId: string): Promise<void> {
    try {
      const storyRef = doc(db, 'users', userId, 'stories', storyId);
      await deleteDoc(storyRef);
      console.log(`Deleted story ${storyId} for user ${userId}`);
    } catch (error) {
      console.error('Error deleting story:', error);
      throw new Error('Failed to delete story');
    }
  },

  // Delete all stories for a user (cleanup)
  async deleteAllUserStories(userId: string): Promise<void> {
    try {
      const storiesRef = getStoriesCollection(userId);
      const querySnapshot = await getDocs(storiesRef);
      
      const batch = writeBatch(db);
      querySnapshot.forEach((doc) => {
        batch.delete(doc.ref);
      });
      
      await batch.commit();
      console.log(`Deleted all stories for user ${userId}`);
    } catch (error) {
      console.error('Error deleting all stories:', error);
      throw new Error('Failed to delete all stories');
    }
  }
};

// Dashboard CRUD operations
export const dashboardService = {
  // Workbooks
  async getUserWorkbooks(userId: string): Promise<Workbook[]> {
    try {
      const workbooksRef = getWorkbooksCollection(userId);
      const q = query(workbooksRef, orderBy('updatedAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      const workbooks: Workbook[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        workbooks.push({
          id: doc.id,
          name: data.name,
          description: data.description,
          color: data.color,
          createdAt: data.createdAt?.toMillis() || Date.now(),
          updatedAt: data.updatedAt?.toMillis() || Date.now()
        });
      });
      
      console.log(`Fetched ${workbooks.length} workbooks for user ${userId}`);
      return workbooks;
    } catch (error) {
      console.error('Error fetching user workbooks:', error);
      return []; // Return empty array for new users
    }
  },

  async createWorkbook(userId: string, workbookData: Omit<Workbook, 'id' | 'createdAt' | 'updatedAt'>): Promise<Workbook> {
    try {
      const workbooksRef = getWorkbooksCollection(userId);
      const newWorkbook = {
        ...workbookData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      const docRef = await addDoc(workbooksRef, newWorkbook);
      console.log(`Created workbook ${docRef.id} for user ${userId}`);
      
      return {
        id: docRef.id,
        ...workbookData,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
    } catch (error) {
      console.error('Error creating workbook:', error);
      throw new Error('Failed to create workbook');
    }
  },

  // Storylines
  async getStorylinesForWorkbook(userId: string, workbookId: string): Promise<Storyline[]> {
    try {
      const storylinesRef = getStorylinesCollection(userId, workbookId);
      const q = query(storylinesRef, orderBy('order', 'asc'));
      const querySnapshot = await getDocs(q);
      
      const storylines: Storyline[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        storylines.push({
          id: doc.id,
          name: data.name,
          color: data.color,
          workbookId: data.workbookId,
          order: data.order,
          createdAt: data.createdAt?.toMillis() || Date.now(),
          updatedAt: data.updatedAt?.toMillis() || Date.now()
        });
      });
      
      console.log(`Fetched ${storylines.length} storylines for workbook ${workbookId}`);
      return storylines;
    } catch (error) {
      console.error('Error fetching storylines:', error);
      return [];
    }
  },

  async createStoryline(userId: string, workbookId: string, storylineData: Omit<Storyline, 'id' | 'createdAt' | 'updatedAt'>): Promise<Storyline> {
    try {
      const storylinesRef = getStorylinesCollection(userId, workbookId);
      const newStoryline = {
        ...storylineData,
        workbookId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      
      const docRef = await addDoc(storylinesRef, newStoryline);
      console.log(`Created storyline ${docRef.id} for workbook ${workbookId}`);
      
      return {
        id: docRef.id,
        ...storylineData,
        workbookId,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
    } catch (error) {
      console.error('Error creating storyline:', error);
      throw new Error('Failed to create storyline');
    }
  },

  // Nodes
  async getNodesForStoryline(userId: string, storylineId: string): Promise<PanelNode[]> {
    try {
      const nodesRef = getNodesCollection(userId, storylineId);
      const q = query(nodesRef, orderBy('order', 'asc'));
      const querySnapshot = await getDocs(q);
      
      const nodes: PanelNode[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        nodes.push({
          id: doc.id,
          title: data.title,
          text: data.text,
          order: data.order,
          storylineId: data.storylineId,
          position: data.position
        });
      });
      
      console.log(`Fetched ${nodes.length} nodes for storyline ${storylineId}`);
      return nodes;
    } catch (error) {
      console.error('Error fetching nodes:', error);
      return [];
    }
  },

  async createNode(userId: string, storylineId: string, nodeData: Omit<PanelNode, 'id'>): Promise<PanelNode> {
    try {
      const nodesRef = getNodesCollection(userId, storylineId);
      const newNode = {
        ...nodeData,
        storylineId
      };
      
      const docRef = await addDoc(nodesRef, newNode);
      console.log(`Created node ${docRef.id} for storyline ${storylineId}`);
      
      return {
        id: docRef.id,
        ...newNode
      };
    } catch (error) {
      console.error('Error creating node:', error);
      throw new Error('Failed to create node');
    }
  },

  // Edges
  async getEdgesForStoryline(userId: string, storylineId: string): Promise<LinkEdge[]> {
    try {
      const edgesRef = getEdgesCollection(userId, storylineId);
      const querySnapshot = await getDocs(edgesRef);
      
      const edges: LinkEdge[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        edges.push({
          id: doc.id,
          source: data.source,
          target: data.target,
          label: data.label
        });
      });
      
      console.log(`Fetched ${edges.length} edges for storyline ${storylineId}`);
      return edges;
    } catch (error) {
      console.error('Error fetching edges:', error);
      return [];
    }
  },

  async createEdge(userId: string, storylineId: string, edgeData: Omit<LinkEdge, 'id'>): Promise<LinkEdge> {
    try {
      const edgesRef = getEdgesCollection(userId, storylineId);
      const newEdge = {
        ...edgeData
      };
      
      const docRef = await addDoc(edgesRef, newEdge);
      console.log(`Created edge ${docRef.id} for storyline ${storylineId}`);
      
      return {
        id: docRef.id,
        ...newEdge
      };
    } catch (error) {
      console.error('Error creating edge:', error);
      throw new Error('Failed to create edge');
    }
  }
};
