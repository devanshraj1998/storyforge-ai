'use client';

import React, { useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/lib/authStore';
import { useToast } from '@/components/ui/Toast';
import { useRouter } from 'next/navigation';
import { storyService } from '@/lib/firebaseServices';

export default function Hero() {
  const [inputValue, setInputValue] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const { user } = useAuthStore();
  const { showToast } = useToast();
  const router = useRouter();

  const handleCreateStory = async () => {
    if (!inputValue.trim()) return;
    
    if (!user) {
      showToast('Please sign in to create a story', 'error');
      return;
    }
    
    setIsCreating(true);
    try {
      const storyData = {
        title: inputValue.trim(),
        summary: inputValue.trim(),
        content: inputValue.trim(),
        coverImageUrl: null,
        coverStatus: 'idle' as const,
        visibility: 'private' as const
      };

      console.log('Creating new story in Firebase for user:', user.uid);
      
      // Create in Firebase
      const newStory = await storyService.createStory(user.uid, storyData);
      
      showToast('Your new story has been created successfully!', 'success');
      setInputValue('');
      
      console.log('New story created successfully:', newStory.id);
      
      // Navigate to the story dashboard
      router.push(`/story/${newStory.id}`);
    } catch (error) {
      console.error('Error creating new story:', error);
      showToast('Failed to create story. Please try again.', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleCreateStory();
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-8 md:p-10 rounded-3xl bg-gradient-to-r from-amber-200 via-rose-200 to-fuchsia-200 dark:from-indigo-500/40 dark:via-purple-500/30 dark:to-pink-500/30 backdrop-blur-sm border border-white/20 shadow-[0_20px_60px_rgba(0,0,0,0.1)]">
      <div className="text-center space-y-6">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white">
          What do you want to brainstorm on?
        </h1>
        
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="relative">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe your challenge, idea, or story concept..."
              className="w-full p-4 text-lg border-0 rounded-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200"
              rows={3}
              disabled={isCreating}
            />
            <div className="absolute right-3 bottom-3">
              <Sparkles className="w-5 h-5 text-purple-500" />
            </div>
          </div>
          
          <button
            onClick={handleCreateStory}
            disabled={!inputValue.trim() || isCreating}
            className="inline-flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-lg rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-lg"
          >
            <Plus className="w-5 h-5" />
            <span>
              {isCreating ? 'Creating...' : 'Create Story'}
            </span>
          </button>
        </div>
        
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Press Enter to create, or click the button above
        </p>
      </div>
    </div>
  );
}
