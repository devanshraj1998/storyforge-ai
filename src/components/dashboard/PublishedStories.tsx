'use client';

import React, { useState } from 'react';
import { BookOpen, Eye, Copy, Download } from 'lucide-react';
import { useDashboardStore } from '@/lib/store';
import { PublishedStory } from '@/lib/store';

export default function PublishedStories() {
  const { publishedStories, setSelectedPublishedStory } = useDashboardStore();
  const [selectedStory, setSelectedStory] = useState<PublishedStory | null>(null);

  const handleViewStory = (story: PublishedStory) => {
    setSelectedStory(story);
  };

  const handleOpenInOverview = (story: PublishedStory) => {
    setSelectedPublishedStory(story);
    setSelectedStory(null); // Close the modal
  };

  const handleCopyStory = async (story: PublishedStory) => {
    try {
      await navigator.clipboard.writeText(story.content);
      // You could add a toast notification here
      console.log('Story copied to clipboard');
    } catch (error) {
      console.error('Failed to copy story:', error);
    }
  };

  const handleDownloadStory = (story: PublishedStory) => {
    const blob = new Blob([story.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${story.title}-${story.version}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (publishedStories.length === 0) {
    return (
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
          <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
          Published Stories
        </h3>
        <div className="text-center py-8 text-gray-500">
          <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-sm">No published stories yet</p>
          <p className="text-xs text-gray-400 mt-1">
            Use the publish button to create your first published story
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
        <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
        Published Stories ({publishedStories.length})
      </h3>
      
      <div className="space-y-3">
        {publishedStories.map((story) => (
          <div
            key={story.id}
            className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-md transition-shadow cursor-pointer group"
            onClick={() => handleViewStory(story)}
          >
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-medium text-gray-800 text-sm line-clamp-2">
                {story.title}
              </h4>
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                {story.version}
              </span>
            </div>
            
            <p className="text-xs text-gray-600 mb-2 line-clamp-2">
              {story.summary}
            </p>
            
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>{story.wordCount} words</span>
              <span>{new Date(story.publishedAt).toLocaleDateString()}</span>
            </div>
            
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
              <div className="flex items-center space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopyStory(story);
                  }}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Copy to clipboard"
                >
                  <Copy className="w-3 h-3" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownloadStory(story);
                  }}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Download as text file"
                >
                  <Download className="w-3 h-3" />
                </button>
              </div>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenInOverview(story);
                }}
                className="px-3 py-1 text-xs bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors font-medium"
                title="Read full story in overview"
              >
                📖 Read
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Story Viewer Modal */}
      {selectedStory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-800">{selectedStory.title}</h2>
                <p className="text-sm text-gray-600">
                  {selectedStory.version} • {selectedStory.wordCount} words • 
                  {new Date(selectedStory.publishedAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedStory(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-600 italic mb-4">{selectedStory.summary}</p>
                <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                  {selectedStory.content}
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 border-t border-gray-200 bg-gray-50">
              <div className="flex space-x-2">
                <button
                  onClick={() => handleOpenInOverview(selectedStory)}
                  className="px-4 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium flex items-center space-x-2"
                >
                  <span>📖</span>
                  <span>Read Full Story</span>
                </button>
                <button
                  onClick={() => handleCopyStory(selectedStory)}
                  className="px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                  Copy to Clipboard
                </button>
                <button
                  onClick={() => handleDownloadStory(selectedStory)}
                  className="px-3 py-2 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                >
                  Download
                </button>
              </div>
              <button
                onClick={() => setSelectedStory(null)}
                className="px-4 py-2 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
