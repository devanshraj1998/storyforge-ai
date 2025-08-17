'use client';

import React, { useState } from 'react';
import { BookOpen, AlertCircle } from 'lucide-react';
import { useDashboardStore } from '@/lib/store';
import IconButton from '@/components/ui/IconButton';
import Tooltip from '@/components/ui/Tooltip';

interface PublishButtonProps {
  storylineId: string;
  className?: string;
}

export default function PublishButton({ storylineId, className = '' }: PublishButtonProps) {
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishProgress, setPublishProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showWordCountModal, setShowWordCountModal] = useState(false);
  const [minWordCount, setMinWordCount] = useState(800);
  const [maxWordCount, setMaxWordCount] = useState(1500);
  const { publishStory, nodes, edges, storylines } = useDashboardStore();

  const handlePublish = async () => {
    if (isPublishing) return;
    
    setIsPublishing(true);
    setPublishProgress(0);
    setError(null);
    
    // Simulate progress updates
    const progressInterval = setInterval(() => {
      setPublishProgress(prev => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 15;
      });
    }, 300);
    
    try {
      // Check if nodes are connected
      const storylineNodes = nodes.filter(n => n.storylineId === storylineId);
      const storylineEdges = edges.filter(e => 
        storylineNodes.some(n => n.id === e.source || n.id === e.target)
      );
      
      // Find unconnected nodes
      const connectedNodeIds = new Set<string>();
      storylineEdges.forEach(edge => {
        connectedNodeIds.add(edge.source);
        connectedNodeIds.add(edge.target);
      });
      
      const unconnectedNodes = storylineNodes.filter(node => !connectedNodeIds.has(node.id));
      
      if (unconnectedNodes.length > 0) {
        setError(`Please connect all nodes before publishing. Unconnected: ${unconnectedNodes.map(n => n.title).join(', ')}`);
        setPublishProgress(0);
        setIsPublishing(false);
        clearInterval(progressInterval);
        return;
      }
      
      await publishStory(storylineId, { minWordCount, maxWordCount });
      setPublishProgress(100);
      
      // Reset progress after a short delay
      setTimeout(() => {
        setPublishProgress(0);
        setIsPublishing(false);
      }, 1500);
      
    } catch (error) {
      console.error('Failed to publish story:', error);
      setError(error instanceof Error ? error.message : 'Failed to publish story');
      setPublishProgress(0);
      setIsPublishing(false);
    } finally {
      clearInterval(progressInterval);
    }
  };

  const storyline = storylines.find(s => s.id === storylineId);
  const storylineNodes = nodes.filter(n => n.storylineId === storylineId);
  const storylineEdges = edges.filter(e => 
    storylineNodes.some(n => n.id === e.source || n.id === e.target)
  );

  // Check if nodes are connected
  const connectedNodeIds = new Set<string>();
  storylineEdges.forEach(edge => {
    connectedNodeIds.add(edge.source);
    connectedNodeIds.add(edge.target);
  });
  
  const unconnectedNodes = storylineNodes.filter(node => !connectedNodeIds.has(node.id));
  const canPublish = storylineNodes.length > 0 && unconnectedNodes.length === 0;

  return (
    <div className={`relative ${className}`}>
      <Tooltip content={canPublish ? "Publish Story" : "Connect all nodes to publish"}>
        <IconButton
          icon={BookOpen}
          label="Publish Story"
          variant="primary"
          size="sm"
          onClick={() => setShowWordCountModal(true)}
          disabled={!canPublish || isPublishing}
          className={`bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 ${!canPublish ? 'cursor-not-allowed' : ''}`}
        />
      </Tooltip>

      {/* Publishing Progress Bar */}
      {isPublishing && (
        <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg z-50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-green-300 font-medium">Publishing Story...</span>
            <span className="text-xs text-green-400">{Math.round(publishProgress)}%</span>
          </div>
          <div className="w-full bg-green-500/20 rounded-full h-2">
            <div 
              className="bg-green-400 h-2 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${publishProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg z-50">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <span className="text-sm text-red-300">{error}</span>
          </div>
        </div>
      )}

      {/* Connection Status */}
      {!canPublish && storylineNodes.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg z-50">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-yellow-400" />
            <span className="text-xs text-yellow-300">
              {unconnectedNodes.length} node{unconnectedNodes.length !== 1 ? 's' : ''} need{unconnectedNodes.length !== 1 ? '' : 's'} connection
            </span>
          </div>
        </div>
      )}

      {/* Word Count Settings Modal */}
      {showWordCountModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 border border-gray-600 rounded-lg p-6 w-96 max-w-md">
            <h3 className="text-lg font-semibold text-white mb-4">Story Length Settings</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Minimum Word Count
                </label>
                <input
                  type="number"
                  value={minWordCount}
                  onChange={(e) => setMinWordCount(parseInt(e.target.value) || 800)}
                  min="200"
                  max="5000"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Maximum Word Count
                </label>
                <input
                  type="number"
                  value={maxWordCount}
                  onChange={(e) => setMaxWordCount(parseInt(e.target.value) || 1500)}
                  min="400"
                  max="10000"
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              
              <div className="text-xs text-gray-400">
                <p>• Min: 200-5000 words</p>
                <p>• Max: 400-10000 words</p>
                <p>• Recommended: 800-1500 words</p>
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowWordCountModal(false)}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowWordCountModal(false);
                  handlePublish();
                }}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-500 transition-colors"
              >
                Publish Story
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
