'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Handle, Position } from 'reactflow';
import { GripVertical } from 'lucide-react';
import { PanelNode } from '@/types';
import { useDashboardStore } from '@/lib/store';
import NodeActions from '@/components/editor/NodeActions';

interface PanelNodeRendererProps {
  data: PanelNode;
  selected: boolean;
}

export default function PanelNodeRenderer({ data, selected }: PanelNodeRendererProps) {
  const { updateNode, deleteNode, storylines, selectedStorylineId, edges } = useDashboardStore();
  const [isEditingOrder, setIsEditingOrder] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingContent, setIsEditingContent] = useState(false);
  const [editOrder, setEditOrder] = useState(data.order.toString());
  const [editTitle, setEditTitle] = useState(data.title);
  const [editContent, setEditContent] = useState(data.text);
  const orderInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const contentInputRef = useRef<HTMLTextAreaElement>(null);

  const storyline = storylines.find(s => s.id === data.storylineId);
  
  // Check if node is connected (has incoming or outgoing edges)
  const isConnected = edges.some(edge => edge.source === data.id || edge.target === data.id);
  
  // Node should be emphasized if it's connected OR if no storyline is selected OR if it matches the selected storyline
  const isEmphasized = isConnected || !selectedStorylineId || data.storylineId === selectedStorylineId;

  useEffect(() => {
    if (isEditingOrder && orderInputRef.current) {
      orderInputRef.current.focus();
      orderInputRef.current.select();
    }
  }, [isEditingOrder]);

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    if (isEditingContent && contentInputRef.current) {
      contentInputRef.current.focus();
      contentInputRef.current.select();
    }
  }, [isEditingContent]);

  const handleOrderSave = () => {
    const newOrder = parseInt(editOrder);
    if (!isNaN(newOrder) && newOrder > 0) {
      updateNode(data.id, { order: newOrder });
      setIsEditingOrder(false);
    }
  };

  const handleOrderCancel = () => {
    setEditOrder(data.order.toString());
    setIsEditingOrder(false);
  };

  const handleTitleSave = () => {
    if (editTitle.trim()) {
      updateNode(data.id, { title: editTitle.trim() });
      setIsEditingTitle(false);
    }
  };

  const handleTitleCancel = () => {
    setEditTitle(data.title);
    setIsEditingTitle(false);
  };

  const handleContentSave = () => {
    if (editContent.trim()) {
      updateNode(data.id, { text: editContent.trim() });
      setIsEditingContent(false);
    }
  };

  const handleContentCancel = () => {
    setEditContent(data.text);
    setIsEditingContent(false);
  };

  const handleOrderKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleOrderSave();
    } else if (e.key === 'Escape') {
      handleOrderCancel();
    }
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTitleSave();
    } else if (e.key === 'Escape') {
      handleTitleCancel();
    }
  };

  const handleContentKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleContentSave();
    } else if (e.key === 'Escape') {
      handleContentCancel();
    }
  };

  const handleDuplicate = () => {
    const newNode: PanelNode = {
      ...data,
      id: `node-${Date.now()}`,
      title: `${data.title} (Copy)`,
      position: { x: data.position.x + 20, y: data.position.y + 20 },
      order: data.order + 1
    };
    useDashboardStore.getState().addNode(newNode);
  };

  const handleDelete = () => {
    deleteNode(data.id);
  };

  return (
    <>
      <div
        className={`bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.15)] p-4 min-w-[280px] max-w-[320px] transition-all duration-200 ${
          selected ? 'ring-2 ring-blue-500 ring-offset-2' : ''
        } ${!isEmphasized ? 'opacity-30 grayscale' : 'opacity-100'}`}
        style={{
          borderLeftColor: storyline?.color || (isConnected ? '#10B981' : '#6B7280'),
          borderLeftWidth: '4px'
        }}
      >
        {/* Connection Status Badge */}
        <div className="flex justify-between items-center mb-3">
          {/* Order Pill */}
          <div className="flex items-center space-x-2">
            {isEditingOrder ? (
              <div className="flex items-center space-x-2">
                <input
                  ref={orderInputRef}
                  type="number"
                  value={editOrder}
                  onChange={(e) => setEditOrder(e.target.value)}
                  onKeyDown={handleOrderKeyDown}
                  onBlur={handleOrderSave}
                  className="w-16 px-2 py-1 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-white text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="1"
                  aria-label="Edit order"
                />
                <button
                  onClick={handleOrderSave}
                  className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
                >
                  ✓
                </button>
                <button
                  onClick={handleOrderCancel}
                  className="px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors"
                >
                  ✗
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsEditingOrder(true)}
                  className="px-3 py-1 bg-white/20 backdrop-blur-sm border border-white/30 rounded-full text-white text-sm font-medium hover:bg-white/30 transition-colors"
                >
                  #{data.order}
                </button>
                {!isConnected && (
                  <span 
                    className="px-2 py-1 bg-yellow-600/80 text-white text-xs rounded-full font-medium cursor-help"
                    title="This node is not connected to any other nodes. Connect it to make it part of your story flow."
                  >
                    Unconnected
                  </span>
                )}
                {isConnected && (
                  <span 
                    className="px-2 py-1 bg-green-600/80 text-white text-xs rounded-full font-medium cursor-help"
                    title="This node is connected to other nodes in your story flow."
                  >
                    Connected
                  </span>
                )}
              </div>
            )}
            
          </div>
          
          {storyline && (
            <div className="flex items-center space-x-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: storyline.color }}
              />
              <span className="text-white/70 text-xs">{storyline.name}</span>
            </div>
          )}
        </div>

        {/* Title - Inline Editable */}
        <div className="mb-3">
          <div className="flex items-center space-x-2 mb-2">
            <GripVertical className="w-4 h-4 text-white/60 cursor-grab" aria-label="Drag to reorder" />
            <span className="text-xs text-white/60">#{data.order}</span>
          </div>
          {isEditingTitle ? (
            <div className="flex items-center space-x-2">
              <input
                ref={titleInputRef}
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onKeyDown={handleTitleKeyDown}
                onBlur={handleTitleSave}
                className="flex-1 text-lg font-bold px-3 py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter title"
                aria-label="Edit title"
              />
              <button
                onClick={handleTitleSave}
                className="px-2 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded transition-colors"
                aria-label="Save title"
              >
                ✓
              </button>
              <button
                onClick={handleTitleCancel}
                className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded transition-colors"
                aria-label="Cancel title edit"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsEditingTitle(true)}
              className="w-full text-left text-lg font-bold text-white hover:text-blue-200 transition-colors cursor-pointer"
              aria-label="Edit title"
            >
              {data.title || 'Click to add title...'}
            </button>
          )}
        </div>

        {/* Content - Inline Editable */}
        <div className="mb-4">
          {isEditingContent ? (
            <div className="space-y-2">
              <textarea
                ref={contentInputRef}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                onKeyDown={handleContentKeyDown}
                onBlur={handleContentSave}
                rows={4}
                className="w-full px-3 py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-white/90 placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Enter story content..."
                aria-label="Edit content"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/60">Press Ctrl+Enter to save, Esc to cancel</span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleContentSave}
                    className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded transition-colors"
                    aria-label="Save content"
                  >
                    Save
                  </button>
                  <button
                    onClick={handleContentCancel}
                    className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded transition-colors"
                    aria-label="Cancel content edit"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsEditingContent(true)}
              className="w-full text-left text-white/90 text-sm leading-relaxed hover:text-white transition-colors cursor-pointer min-h-[4rem]"
              aria-label="Edit content"
            >
              {data.text || 'Click to add content...'}
            </button>
          )}
        </div>

        {/* Node Actions */}
        <NodeActions
          node={data}
          onEditTitle={() => setIsEditingTitle(true)}
          onDuplicate={handleDuplicate}
          onDelete={handleDelete}
        />

        {/* Handles */}
        <Handle
          type="target"
          position={Position.Left}
          className="w-3 h-3 bg-blue-500 border-2 border-white"
          aria-label="Input connection"
        />
        <Handle
          type="source"
          position={Position.Right}
          className="w-3 h-3 bg-green-500 border-2 border-white"
          aria-label="Output connection"
        />
      </div>
    </>
  );
}
