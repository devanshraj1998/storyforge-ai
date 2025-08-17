'use client';

import React from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { useHomeStore } from '@/lib/store';
import { getGreeting } from '@/lib/format';

export default function StoriesToolbar() {
  const { user, viewMode, setViewMode } = useHomeStore();
  const greeting = getGreeting();

  return (
    <div className="flex items-center justify-between py-6">
      <div className="flex items-center space-x-3">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {greeting}, {user?.name || 'Writer'}.
        </h2>
      </div>
      
      <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-1">
        <button
          onClick={() => setViewMode('grid')}
          className={`p-2 rounded-lg transition-all duration-200 ${
            viewMode === 'grid'
              ? 'bg-white/20 text-white shadow-sm'
              : 'text-white/70 hover:text-white hover:bg-white/10'
          }`}
          aria-label="Grid view"
        >
          <LayoutGrid className="w-5 h-5" />
        </button>
        <button
          onClick={() => setViewMode('list')}
          className={`p-2 rounded-lg transition-all duration-200 ${
            viewMode === 'list'
              ? 'bg-white/20 text-white shadow-sm'
              : 'text-white/70 hover:text-white hover:bg-white/10'
          }`}
          aria-label="List view"
        >
          <List className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
