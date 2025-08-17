'use client';

import React, { useState, useRef, useEffect } from 'react';
import { BaseEdge, EdgeLabelRenderer, getBezierPath, Position } from 'reactflow';
import { ChevronDown, Edit3, Trash2 } from 'lucide-react';

interface CustomEdgeProps {
  id: string;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  sourcePosition?: Position;
  targetPosition?: Position;
  data?: {
    label: string;
    onLabelChange?: (edgeId: string, newLabel: string) => void;
    onDelete?: (edgeId: string) => void;
  };
}

const connectionOptions = [
  'connects to',
  'leads to',
  'causes',
  'results in',
  'triggers',
  'enables',
  'prevents',
  'influences',
  'depends on',
  'relates to',
  'follows',
  'precedes',
  'parallels',
  'conflicts with',
  'supports',
  'challenges'
];

export default function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data
}: CustomEdgeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [currentLabel, setCurrentLabel] = useState(data?.label || 'connects to');
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowOptions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLabelChange = (newLabel: string) => {
    setCurrentLabel(newLabel);
    setShowOptions(false);
    setIsEditing(false);
    
    // Call the callback to update the store
    if (data?.onLabelChange) {
      data.onLabelChange(id, newLabel);
    }
  };

  const handleEditClick = () => {
    setIsEditing(true);
    setShowOptions(true);
  };

  return (
    <>
      <BaseEdge path={edgePath} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            fontSize: 12,
            pointerEvents: 'all',
          }}
          className="nodrag nopan"
        >
          <div className="relative">
            {isEditing ? (
              <div className="flex items-center space-x-1 bg-gray-800 border border-gray-600 rounded-lg px-2 py-1">
                <input
                  type="text"
                  value={currentLabel}
                  onChange={(e) => setCurrentLabel(e.target.value)}
                  className="bg-transparent text-white text-xs border-none outline-none min-w-[80px]"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleLabelChange(currentLabel);
                    } else if (e.key === 'Escape') {
                      setIsEditing(false);
                      setCurrentLabel(data?.label || 'connects to');
                    }
                  }}
                  onBlur={() => handleLabelChange(currentLabel)}
                  autoFocus
                />
                <button
                  onClick={() => handleLabelChange(currentLabel)}
                  className="text-green-400 hover:text-green-300 text-xs"
                >
                  ✓
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setShowOptions(!showOptions)}
                  className="flex items-center space-x-1 bg-gray-800/80 backdrop-blur-sm border border-gray-600 rounded-lg px-2 py-1 text-white text-xs hover:bg-gray-700/80 transition-colors"
                >
                  <span>{currentLabel}</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
                <button
                  onClick={handleEditClick}
                  className="p-1 bg-gray-700/80 hover:bg-gray-600/80 rounded text-gray-300 hover:text-white transition-colors"
                >
                  <Edit3 className="w-3 h-3" />
                </button>
                <button
                  onClick={() => {
                    if (data?.onDelete) {
                      data.onDelete(id);
                    }
                  }}
                  className="p-1 bg-red-600/80 hover:bg-red-500/80 rounded text-white transition-colors"
                  title="Delete connection"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Dropdown Options */}
            {showOptions && !isEditing && (
              <div
                ref={dropdownRef}
                className="absolute top-full left-0 mt-1 bg-gray-800 border border-gray-600 rounded-lg shadow-lg z-50 min-w-[150px] max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800"
              >
                {connectionOptions.map((option) => (
                  <button
                    key={option}
                    onClick={() => handleLabelChange(option)}
                    className="w-full text-left px-3 py-2 text-white text-xs hover:bg-gray-700 transition-colors first:rounded-t-lg last:rounded-b-lg"
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
