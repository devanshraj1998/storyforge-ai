'use client';

import React, { useState } from 'react';
import { Wand2, Pencil, Copy, Video, Link2, Trash2 } from 'lucide-react';
import { PanelNode } from '@/types';
import IconButton from '@/components/ui/IconButton';
import Tooltip from '@/components/ui/Tooltip';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import NodeGeminiMenu from './NodeGeminiMenu';
import VideoSceneModal from './VideoSceneModal';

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
          <Tooltip content="Connect">
            <IconButton
              icon={Link2}
              label="Connect"
              variant="ghost"
              size="sm"
              onClick={() => console.log('Connect clicked')}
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

      {/* Gemini Menu */}
      {showGeminiMenu && (
        <NodeGeminiMenu
          node={node}
          onClose={() => setShowGeminiMenu(false)}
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

      {/* Video Scene Modal */}
      {showVideoModal && (
        <VideoSceneModal
          node={node}
          onClose={() => setShowVideoModal(false)}
        />
      )}
    </>
  );
}
