'use client';

import React from 'react';
import { Story } from '@/types';
import StoryCard from './StoryCard';

interface StoryGridProps {
  stories: Story[];
  viewMode: 'grid' | 'list';
  onStoryClick?: (story: Story) => void;
  onDeleteStory?: (storyId: string) => void;
}

export default function StoryGrid({ stories, viewMode, onStoryClick, onDeleteStory }: StoryGridProps) {
  if (stories.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <h3 className="text-2xl font-semibold text-white mb-2">No stories yet</h3>
        <p className="text-white/60 mb-6">Create your first story to get started with StoryForge AI</p>
        <button
          onClick={() => document.getElementById('hero-input')?.focus()}
          className="inline-flex items-center space-x-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white font-medium transition-all duration-200"
        >
          <span>Start Writing</span>
        </button>
      </div>
    );
  }

  if (viewMode === 'list') {
    return (
      <div className="space-y-4">
        {stories.map((story) => (
          <StoryCard 
            key={story.id} 
            story={story} 
            onStoryClick={onStoryClick}
            onDeleteStory={onDeleteStory}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {stories.map((story) => (
        <StoryCard 
          key={story.id} 
          story={story} 
          onStoryClick={onStoryClick}
          onDeleteStory={onDeleteStory}
        />
      ))}
    </div>
  );
}
