'use client';

import React, { useState } from 'react';
import { Loader2, ImagePlus, Image as ImageIcon, ChevronDown, ChevronUp } from 'lucide-react';
import { PanelNode } from '@/types';
import { useDashboardStore } from '@/lib/store';
import { useToast } from '@/components/ui/Toast';

interface CoverPanelProps {
  node: PanelNode;
  onClose: () => void;
}

export default function CoverPanel({ node, onClose }: CoverPanelProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  
  const { generateSceneCover } = useDashboardStore();
  const { showToast } = useToast();

  const handleGenerateCover = async () => {
    if (isGenerating) return;

    setIsGenerating(true);
    try {
      await generateSceneCover(node.id);
      showToast('Cover generated successfully!', 'success');
      onClose();
    } catch (error) {
      console.error('Failed to generate cover:', error);
      showToast('Failed to generate cover. Please try again.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const excerpt = node.text.slice(0, 300);
  const hasCover = node.coverImageUrl;

  return (
    <div className="space-y-4">
      {/* Current Cover Preview */}
      {hasCover ? (
        <div className="bg-gray-50 rounded-lg p-3">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Current Cover</h4>
          <div className="relative">
            <img
              src={node.coverImageUrl!}
              alt={`Cover for ${node.title}`}
              className="w-full h-32 object-cover rounded-lg"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-lg" />
            <div className="absolute bottom-2 left-2 text-white text-xs">
              Current cover image
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 rounded-lg p-3">
          <h4 className="text-sm font-medium text-gray-700 mb-3">No Cover Yet</h4>
          <div className="w-full h-32 bg-gradient-to-br from-indigo-100 to-fuchsia-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
            <ImageIcon className="w-8 h-8 text-gray-400" />
          </div>
        </div>
      )}

      {/* Scene Information - Collapsible */}
      <div className="bg-gray-50 rounded-lg p-3">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="flex items-center justify-between w-full text-left"
        >
          <h4 className="text-sm font-medium text-gray-700">Scene Information</h4>
          {showDetails ? (
            <ChevronUp className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          )}
        </button>
        {showDetails && (
          <div className="space-y-2 text-sm text-gray-600 mt-2">
            <div>
              <span className="font-medium">Title:</span> {node.title}
            </div>
            <div>
              <span className="font-medium">Excerpt:</span> {excerpt}
              {excerpt.length < node.text.length && (
                <span className="text-gray-400">...</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* What Will Happen - Collapsible */}
      <div className="bg-gradient-to-r from-indigo-50 to-fuchsia-50 rounded-lg p-3 border border-indigo-200">
        <h4 className="text-sm font-medium text-gray-700 mb-2">What Will Happen</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• A 16:9 cover image will be generated (1280×720)</li>
          <li>• The image will be saved to this scene node</li>
          <li>• If the story has no cover, this will become the story cover</li>
          <li>• The cover will appear on the Home card</li>
        </ul>
      </div>

      {/* Generate Button - Always Visible */}
      <div className="pt-2">
        <button
          onClick={handleGenerateCover}
          disabled={isGenerating}
          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white rounded-lg font-medium hover:translate-y-[-1px] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Generating Cover...</span>
            </>
          ) : (
            <>
              <ImagePlus className="w-4 h-4" />
              <span>{hasCover ? 'Regenerate Cover' : 'Generate Cover'}</span>
            </>
          )}
        </button>
      </div>

      {/* Note */}
      <p className="text-xs text-gray-500 text-center">
        The cover will be generated using AI based on the scene title and content.
      </p>
    </div>
  );
}
