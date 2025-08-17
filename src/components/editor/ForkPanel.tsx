'use client';

import React, { useState } from 'react';
import { Loader2, GitBranch, ChevronDown, ChevronUp } from 'lucide-react';
import { PanelNode } from '@/types';
import { useDashboardStore } from '@/lib/store';
import { useToast } from '@/components/ui/Toast';

interface ForkPanelProps {
  node: PanelNode;
  onClose: () => void;
  expandedSections: Record<string, boolean>;
  onToggleSection: (section: string) => void;
}

const SUGGESTED_GENRES = ['Sci-Fi', 'Thriller', 'Fantasy', 'Mystery', 'Drama'];

export default function ForkPanel({ node, onClose, expandedSections, onToggleSection }: ForkPanelProps) {
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const { createFork } = useDashboardStore();
  const { showToast } = useToast();

  const toggleGenre = (genre: string) => {
    setSelectedGenres(prev => 
      prev.includes(genre) 
        ? prev.filter(g => g !== genre)
        : [...prev, genre]
    );
  };

  const handleGenerateFork = async () => {
    if (isGenerating) return;

    setIsGenerating(true);
    try {
      await createFork(node.id, selectedGenres.length > 0 ? selectedGenres[0] : 'general');
      showToast('Fork created successfully!', 'success');
      onClose();
    } catch (error) {
      console.error('Failed to create fork:', error);
      showToast('Failed to create fork. Please try again.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Description - Collapsible */}
      <div className="bg-gray-50 rounded-lg p-3">
        <button
          onClick={() => onToggleSection('description')}
          className="flex items-center justify-between w-full text-left"
        >
          <h4 className="text-sm font-medium text-gray-700">Generate 5 Story Directions</h4>
          {expandedSections.description ? (
            <ChevronUp className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          )}
        </button>
        {expandedSections.description && (
          <p className="text-sm text-gray-600 leading-relaxed mt-2">
            AI will analyze your entire story project, reading all scenes and context to generate substantial, 
            genre-specific story chunks that continue your narrative with proper continuity and genre elements.
          </p>
        )}
      </div>

      {/* Genre Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Suggested Genres (Optional)
        </label>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_GENRES.map((genre) => (
            <button
              key={genre}
              onClick={() => toggleGenre(genre)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                selectedGenres.includes(genre)
                  ? 'bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          {selectedGenres.length > 0 
            ? `Selected: ${selectedGenres.join(', ')}` 
            : 'No genres selected - AI will diversify across all genres'
          }
        </p>
      </div>

      {/* What Will Happen - Collapsible */}
      <div className="bg-gradient-to-r from-indigo-50 to-fuchsia-50 rounded-lg p-3 border border-indigo-200">
        <button
          onClick={() => onToggleSection('whatWillHappen')}
          className="flex items-center justify-between w-full text-left"
        >
          <h4 className="text-sm font-medium text-gray-700">What Will Happen</h4>
          {expandedSections.whatWillHappen ? (
            <ChevronUp className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          )}
        </button>
        {expandedSections.whatWillHappen && (
          <ul className="text-sm text-gray-600 space-y-1 mt-2">
            <li>• AI analyzes your entire story project (all scenes, characters, themes)</li>
            <li>• Generates 5 substantial story chunks (200-300 words each)</li>
            <li>• Each chunk incorporates genre-specific elements and tropes</li>
            <li>• Maintains story continuity and character consistency</li>
            <li>• Creates new nodes with rich content, not just outlines</li>
            <li>• Connects with &quot;fork&quot; edges showing genre labels</li>
          </ul>
        )}
      </div>

      {/* Generate Button - Always Visible */}
      <div className="pt-2">
        <button
          onClick={handleGenerateFork}
          disabled={isGenerating}
          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white rounded-lg font-medium hover:translate-y-[-1px] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Generating Fork...</span>
            </>
          ) : (
            <>
              <GitBranch className="w-4 h-4" />
              <span>Generate Fork</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
