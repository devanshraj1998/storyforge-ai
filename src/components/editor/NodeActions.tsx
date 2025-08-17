'use client';

import React, { useState } from 'react';
import { Wand2, Pencil, Copy, Video, Link2, Trash2 } from 'lucide-react';
import { PanelNode } from '@/types';
import IconButton from '@/components/ui/IconButton';
import Tooltip from '@/components/ui/Tooltip';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import NodeGeminiMenu from './NodeGeminiMenu';
import VideoSceneModal from './VideoSceneModal';
import { useDashboardStore } from '@/lib/store';

interface NodeActionsProps {
  node: PanelNode;
  onEditTitle: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

export default function NodeActions({ node, onEditTitle, onDuplicate, onDelete }: NodeActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showGeminiMenu, setShowGeminiMenu] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [regenerationProgress, setRegenerationProgress] = useState(0);
  const { regenerateNode } = useDashboardStore();

  const handleRegenerate = async () => {
    if (isRegenerating) return;
    
    setIsRegenerating(true);
    setRegenerationProgress(0);
    
    // Simulate progress updates
    const progressInterval = setInterval(() => {
      setRegenerationProgress(prev => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 20;
      });
    }, 200);
    
    try {
      await regenerateNode(node.id);
      setRegenerationProgress(100);
      
      // Reset progress after a short delay
      setTimeout(() => {
        setRegenerationProgress(0);
        setIsRegenerating(false);
      }, 1000);
      
    } catch (error) {
      console.error('Failed to regenerate node:', error);
      setRegenerationProgress(0);
      setIsRegenerating(false);
    } finally {
      clearInterval(progressInterval);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/20">
        <div className="flex items-center space-x-1">
          <Tooltip content="Generate with Gemini">
            <IconButton
              icon={Wand2}
              label="Generate with Gemini"
              variant="primary"
              size="sm"
              onClick={() => setShowGeminiMenu(true)}
              className="bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white hover:translate-y-[-1px] transition-transform"
            />
          </Tooltip>
          
          <Tooltip content="Rename">
            <IconButton
              icon={Pencil}
              label="Rename"
              variant="ghost"
              size="sm"
              onClick={onEditTitle}
            />
          </Tooltip>
          
          <Tooltip content="Duplicate">
            <IconButton
              icon={Copy}
              label="Duplicate"
              variant="ghost"
              size="sm"
              onClick={onDuplicate}
            />
          </Tooltip>
          
          <Tooltip content="Generate Video Scene">
            <IconButton
              icon={Video}
              label="Generate Video Scene"
              variant="ghost"
              size="sm"
              onClick={() => setShowVideoModal(true)}
            />
          </Tooltip>
        </div>
        
        <div className="flex items-center space-x-1">
          <Tooltip content="Regenerate with AI">
            <IconButton
              icon={Link2}
              label="Regenerate with AI"
              variant="ghost"
              size="sm"
              onClick={handleRegenerate}
              disabled={isRegenerating}
              className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 disabled:opacity-50"
            />
          </Tooltip>
          
          <Tooltip content="Delete">
            <IconButton
              icon={Trash2}
              label="Delete"
              variant="danger"
              size="sm"
              onClick={() => setShowDeleteDialog(true)}
              aria-describedby="delete-description"
            />
          </Tooltip>
        </div>
      </div>

      {/* Regeneration Progress Bar */}
      {isRegenerating && (
        <div className="mt-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-blue-300 font-medium">Regenerating Node...</span>
            <span className="text-xs text-blue-400">{Math.round(regenerationProgress)}%</span>
          </div>
          <div className="w-full bg-blue-500/20 rounded-full h-2">
            <div 
              className="bg-blue-400 h-2 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${regenerationProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Gemini Menu */}
      {showGeminiMenu && (
        <NodeGeminiMenu
          node={node}
          onClose={() => setShowGeminiMenu(false)}
        />
      )}

      {/* Video Scene Modal */}
      {showVideoModal && (
        <VideoSceneModal
          node={node}
          onClose={() => setShowVideoModal(false)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Story Node"
        description={`Are you sure you want to delete "${node.title}"? This action cannot be undone.`}
        confirmText="Delete Node"
        onConfirm={onDelete}
        danger={true}
      />
    </>
  );
}
