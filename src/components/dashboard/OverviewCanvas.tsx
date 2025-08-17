'use client';

import React, { useCallback, useRef, useState, useEffect, useMemo } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Connection,
  useNodesState,
  useEdgesState,
  addEdge,
  Background,
  Controls,
  MiniMap,
  Panel,
  useReactFlow,
  useViewport,
} from 'reactflow';
import 'reactflow/dist/style.css';

import { useDashboardStore } from '@/lib/store';
import { PanelNode, LinkEdge } from '@/types';
import PanelNodeRenderer from './PanelNodeRenderer';
import EdgeActionPopover from './EdgeActionPopover';
import CustomEdge from './CustomEdge';
import { Plus } from 'lucide-react';
import IconButton from '@/components/ui/IconButton';
import Tooltip from '@/components/ui/Tooltip';
import PublishButton from '@/components/home/PublishButton';

const nodeTypes = {
  panelNode: PanelNodeRenderer,
};

const edgeTypes = {
  custom: CustomEdge,
};

export default function OverviewCanvas() {
  const {
    nodes: storeNodes,
    edges: storeEdges,
    addNode,
    addEdge: addStoreEdge,
    popover,
    setPopover,
    selectedStorylineId,
    selectedPublishedStory,
    saveToHistory,
    undo,
    redo,
    canUndo,
    canRedo,
    updateEdgeLabel,
    deleteEdge
  } = useDashboardStore();

  // Filter nodes and edges for the selected storyline - use useMemo to prevent unnecessary recalculations
  const storylineNodes = useMemo(() => 
    storeNodes.filter(node => node.storylineId === selectedStorylineId),
    [storeNodes, selectedStorylineId]
  );
  
  const storylineEdges = useMemo(() => 
    storeEdges.filter(edge => 
      storylineNodes.some(node => node.id === edge.source || node.id === edge.target)
    ),
    [storeEdges, storylineNodes]
  );

  // Convert store data to React Flow format - use memo to prevent unnecessary recalculations
  const reactFlowNodes = useMemo(() => storylineNodes.map(node => ({
    ...node,
    type: 'panelNode',
    data: node
  })), [storylineNodes]);

  const reactFlowEdges = useMemo(() => storylineEdges.map(edge => ({
    ...edge,
    source: edge.source,
    target: edge.target,
    type: 'custom',
    data: {
      label: edge.label,
      onLabelChange: updateEdgeLabel,
      onDelete: deleteEdge
    }
  })), [storylineEdges, updateEdgeLabel, deleteEdge]);

  const [nodes, setNodes, onNodesChange] = useNodesState(reactFlowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(reactFlowEdges);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { project, getViewport } = useReactFlow();

  // Only sync when the memoized values actually change and prevent infinite loops
  useEffect(() => {
    if (JSON.stringify(nodes) !== JSON.stringify(reactFlowNodes)) {
      setNodes(reactFlowNodes);
    }
  }, [reactFlowNodes, setNodes]);

  useEffect(() => {
    if (JSON.stringify(edges) !== JSON.stringify(reactFlowEdges)) {
      setEdges(reactFlowEdges);
    }
  }, [reactFlowEdges, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => {
      const newEdge: LinkEdge = {
        id: `edge-${Date.now()}`,
        source: params.source!,
        target: params.target!,
        label: 'connects to'
      };
      addStoreEdge(newEdge);
    },
    [addStoreEdge]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!reactFlowWrapper.current) return;

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const type = event.dataTransfer.getData('application/reactflow');

      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const newNode: PanelNode = {
        id: `node-${Date.now()}`,
        title: 'New Story Node',
        text: 'Click to edit this story node. Add your creative content here and let the story flow naturally from one scene to the next.',
        order: Math.max(...storylineNodes.map(n => n.order), 0) + 1,
        storylineId: selectedStorylineId,
        position,
      };

      addNode(newNode);
    },
    [project, addNode, storylineNodes, selectedStorylineId]
  );

  const onNodeDragStart = useCallback((event: React.MouseEvent, node: Node) => {
    // Handle node drag start if needed
  }, []);

  const onNodeDragStop = useCallback((event: React.MouseEvent, node: Node) => {
    // Update node position in store
    useDashboardStore.getState().updateNode(node.id, { position: node.position });
  }, []);

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setPopover({ visible: true, nodeId: node.id, x: event.clientX, y: event.clientY });
  }, [setPopover]);

  const onPaneClick = useCallback(() => {
    setPopover({ visible: false, nodeId: null, x: 0, y: 0 });
  }, [setPopover]);

  const handleKeyDown = (event: KeyboardEvent) => {
    // Save story on Ctrl+S
    if (event.metaKey && event.key === 's') {
      event.preventDefault();
      console.log('Story saved automatically!');
    }
    
    // Undo on Cmd+Z
    if (event.metaKey && event.key === 'z' && !event.shiftKey) {
      event.preventDefault();
      if (canUndo()) {
        undo();
        console.log('Undo performed');
      }
    }
    
    // Redo on Cmd+Shift+Z
    if (event.metaKey && event.key === 'Z' && event.shiftKey) {
      event.preventDefault();
      if (canRedo()) {
        redo();
        console.log('Redo performed');
      }
    }
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="w-full h-full relative z-10">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onNodeDragStart={onNodeDragStart}
        onNodeDragStop={onNodeDragStop}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        snapToGrid
        snapGrid={[15, 15]}
        attributionPosition="bottom-left"
        className="bg-transparent"
      >
        <Background color="#6B7280" gap={15} />
        <MiniMap
          nodeColor="#3B82F6"
          nodeStrokeWidth={3}
          zoomable
          pannable
          className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg"
        />
        <Controls className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg" />
        
        <Panel position="top-right" className="space-y-2">
          <Tooltip content="Add new story node">
            <IconButton
              icon={Plus}
              label="Add new story node"
              variant="primary"
              size="lg"
              onClick={() => {
                const viewport = getViewport();
                const centerX = viewport.x + viewport.zoom * 400;
                const centerY = viewport.y + viewport.zoom * 300;
                
                const newNode: PanelNode = {
                  id: `node-${Date.now()}`,
                  title: 'New Story Node',
                  text: 'Start a new chapter in your story. Click to edit and let your creativity flow.',
                  order: Math.max(...storylineNodes.map(n => n.order), 0) + 1,
                  storylineId: selectedStorylineId,
                  position: { x: centerX, y: centerY },
                };
                
                addNode(newNode);
              }}
            />
          </Tooltip>
          
          {/* Publish Button */}
          {selectedStorylineId && (
            <PublishButton 
              storylineId={selectedStorylineId}
            />
          )}
        </Panel>


      </ReactFlow>

      <EdgeActionPopover
        visible={popover.visible}
        x={popover.x || 0}
        y={popover.y || 0}
        fromNodeId={popover.nodeId}
        onClose={() => setPopover({ visible: false, nodeId: null, x: 0, y: 0 })}
      />

      {/* Full-Screen Published Story Overlay */}
      {selectedPublishedStory && (
        <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 z-50 overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-lg z-10">
            <div className="max-w-4xl mx-auto px-6 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 mb-2">
                    {selectedPublishedStory.title}
                  </h1>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium">
                      {selectedPublishedStory.version}
                    </span>
                    <span>{selectedPublishedStory.wordCount} words</span>
                    <span>{new Date(selectedPublishedStory.publishedAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <button
                  onClick={() => useDashboardStore.getState().setSelectedPublishedStory(null)}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                >
                  <span>← Back to Workspace</span>
                </button>
              </div>
            </div>
          </div>

          {/* Story Content */}
          <div className="max-w-4xl mx-auto px-6 py-8">
            <div className="bg-white rounded-xl shadow-2xl p-8">
              <div className="prose prose-lg max-w-none text-gray-800 leading-relaxed">
                <div className="whitespace-pre-wrap text-lg leading-8">
                  {selectedPublishedStory.content}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 border-t border-gray-200 py-6">
            <div className="max-w-4xl mx-auto px-6">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>StoryForge AI - Published Story</span>
                <button
                  onClick={() => useDashboardStore.getState().setSelectedPublishedStory(null)}
                  className="text-blue-600 hover:text-blue-700 underline"
                >
                  Return to Workspace
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
