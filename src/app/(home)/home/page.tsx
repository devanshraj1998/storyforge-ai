'use client';

import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/authStore';
import TopBar from '@/components/home/TopBar';
import Hero from '@/components/home/Hero';
import StoriesToolbar from '@/components/home/StoriesToolbar';
import StoryGrid from '@/components/home/StoryGrid';
import AuthModal from '@/components/auth/AuthModal';
import { Story } from '@/types';
import { User } from 'lucide-react';
import { storyService } from '@/lib/firebaseServices';

export default function HomePage() {
  const { user, isLoading: authLoading } = useAuthStore();
  const [stories, setStories] = useState<Story[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isLoading, setIsLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState<string>('/images/GeminiGenerated1.jpg');

  // Load stories from Firebase when user is authenticated
  useEffect(() => {
    const loadStoriesFromFirebase = async () => {
      if (user && !authLoading) {
        try {
          console.log('Loading stories from Firebase for user:', user.uid);
          const firebaseStories = await storyService.getUserStories(user.uid);
          setStories(firebaseStories);
          console.log(`Loaded ${firebaseStories.length} stories from Firebase`);
        } catch (error) {
          console.error('Error loading stories from Firebase:', error);
          // Don't fall back to mock stories - show empty state if Firebase fails
          setStories([]);
        }
      }
    };

    loadStoriesFromFirebase();
  }, [user, authLoading]);

  // Refresh stories when returning to the page (focus event)
  useEffect(() => {
    const handleFocus = () => {
      if (user && !authLoading) {
        console.log('Page focused, refreshing stories from Firebase');
        loadStoriesFromFirebase();
      }
    };

    const loadStoriesFromFirebase = async () => {
      try {
        const firebaseStories = await storyService.getUserStories(user!.uid);
        setStories(firebaseStories);
        console.log(`Refreshed ${firebaseStories.length} stories from Firebase`);
      } catch (error) {
        console.error('Error refreshing stories from Firebase:', error);
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [user, authLoading]);

  // Auto-initialize with demo user and stories if not authenticated
  useEffect(() => {
    const initializeApp = () => {
      console.log('Initializing app:', { user, authLoading, isLoading });
      
      if (authLoading) {
        // Still loading authentication state
        console.log('Auth still loading, waiting...');
        return;
      }
      
      // Auth loading is complete, set loading to false
      setIsLoading(false);
      
      if (!user) {
        console.log('No user authenticated, showing empty state');
        // UNAUTHENTICATED USERS SEE NO STORIES - SECURITY REQUIREMENT
        setStories([]);
      }
      // Stories are now loaded from Firebase in the separate useEffect above
    };

    initializeApp();
  }, [user, authLoading]);

  // Fallback timeout to prevent infinite loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isLoading) {
        console.log('Loading timeout reached, forcing loading state to false');
        setIsLoading(false);
      }
    }, 10000); // 10 second timeout

    return () => clearTimeout(timeout);
  }, [isLoading]);

  // CRITICAL: Clear stories when user signs out
  useEffect(() => {
    if (!user && !authLoading) {
      console.log('User signed out, clearing all story data for security');
      setStories([]);
      setIsLoading(false);
      
      // Clear any localStorage data that might contain story information
      if (typeof window !== 'undefined') {
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.includes('story') || key.includes('workbook') || key.includes('character'))) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach(key => {
          console.log('Clearing localStorage key for security:', key);
          localStorage.removeItem(key);
        });
        
        // Clear dashboard store data specifically
        if (localStorage.getItem('storyforge-dashboard-storage')) {
          console.log('Clearing dashboard store data for security');
          localStorage.removeItem('storyforge-dashboard-storage');
        }
      }
      // Note: Firebase data is secure and user-specific, no need to clear it
    }
  }, [user, authLoading]);

  const handleLoadStories = async () => {
    // TODO: Implement real story loading from Firebase
    console.log('Loading stories...');
  };

  const createNewStory = async () => {
    if (!user) {
      console.error('No user authenticated, cannot create story');
      return;
    }

    try {
      const storyData = {
        title: 'New Story',
        summary: 'A new story waiting to be written...',
        content: 'Start writing your story here...',
        coverImageUrl: null,
        coverStatus: 'idle' as const,
        visibility: 'private' as const
      };

      console.log('Creating new story in Firebase for user:', user.uid);
      
      // Create in Firebase
      const newStory = await storyService.createStory(user.uid, storyData);
      
      // Add to local state
      setStories(prevStories => [newStory, ...prevStories]);
      
      console.log('New story created successfully:', newStory.id);
      
      // Navigate to the story dashboard
      window.location.href = `/story/${newStory.id}`;
    } catch (error) {
      console.error('Error creating new story:', error);
      alert('Failed to create new story. Please try again.');
    }
  };

  const deleteStory = async (storyId: string) => {
    if (!user) {
      console.error('No user authenticated, cannot delete story');
      return;
    }

    try {
      console.log(`Deleting story ${storyId} from Firebase for user ${user.uid}`);
      
      // Delete from Firebase
      await storyService.deleteStory(user.uid, storyId);
      
      // Update local state
      setStories(prevStories => prevStories.filter(story => story.id !== storyId));
      
      console.log(`Story ${storyId} deleted successfully from Firebase`);
    } catch (error) {
      console.error('Error deleting story from Firebase:', error);
      // You could show a toast notification here
      alert('Failed to delete story. Please try again.');
    }
  };

  // Load background image on mount
  useEffect(() => {
    // Background image is now fixed to GeminiGenerated1
    setBackgroundImage('/images/GeminiGenerated1.jpg');
  }, []);

  // Debug effect to show current state
  useEffect(() => {
    console.log('State changed:', { user, storiesCount: stories.length, isLoading });
  }, [user, stories.length, isLoading]);

  console.log('HomePage render:', { user, stories: stories.length, isLoading });

  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading your stories...</p>
          <div className="mt-4 text-white text-sm">
            <p>User: {user ? `${user.displayName || user.email} (${user.uid})` : 'None'}</p>
            <p>Stories: {stories.length}</p>
            <p>Loading: {isLoading.toString()}</p>
            <p>Auth Loading: {authLoading.toString()}</p>
          </div>
          
          {/* Debug buttons */}
          <div className="mt-6 space-y-2">
            {user && (
              <button
                onClick={handleLoadStories}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Load Stories
              </button>
            )}
            
            {/* Force refresh button */}
            <button
              onClick={() => {
                setIsLoading(false);
                window.location.reload();
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 ml-2"
            >
              Force Refresh
            </button>
            
            {/* Debug: Force loading to false */}
            <button
              onClick={() => {
                console.log('Manually setting loading to false');
                setIsLoading(false);
              }}
              className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 ml-2"
            >
              Force Loading False
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900"
      style={{
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Background Overlay for better text readability */}
      {backgroundImage && (
        <div className="absolute inset-0 bg-black/40 pointer-events-none" />
      )}
      
      {/* Top Bar */}
      <TopBar onSignInClick={() => setShowAuthModal(true)} />
      
      <div className="container mx-auto px-6 py-8 relative z-10">
        {/* Hero Section */}
        <Hero />
        
        {/* Stories Section */}
        <div className="mt-16">
          {user ? (
            // Authenticated users see stories
            <>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Your Stories</h2>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={async () => {
                      if (user) {
                        try {
                          const firebaseStories = await storyService.getUserStories(user.uid);
                          setStories(firebaseStories);
                          console.log(`Manually refreshed ${firebaseStories.length} stories from Firebase`);
                        } catch (error) {
                          console.error('Error manually refreshing stories:', error);
                        }
                      }
                    }}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-all duration-200 hover:shadow-lg flex items-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>Refresh</span>
                  </button>
                  <button
                    onClick={createNewStory}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-lg transition-all duration-200 hover:shadow-lg"
                  >
                    + Create New Story
                  </button>

                </div>
              </div>
              <StoriesToolbar />
              <StoryGrid 
                stories={stories} 
                viewMode={viewMode} 
                onStoryClick={(story) => {
                  // Navigate to the story dashboard
                  window.location.href = `/story/${story.id}`;
                }}
                onDeleteStory={deleteStory}
              />
            </>
          ) : (
            // Unauthenticated users see sign-in prompt
            <div className="text-center py-16">
              <div className="max-w-md mx-auto">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <User className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-4">
                  Sign in to access your stories
                </h3>
                <p className="text-gray-300 mb-8">
                  Create, manage, and collaborate on your stories with AI-powered tools.
                </p>
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-lg transition-all duration-200 hover:shadow-lg"
                >
                  Get Started
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Auth Modal - Rendered at homepage level for proper positioning */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
    </div>
  );
}
