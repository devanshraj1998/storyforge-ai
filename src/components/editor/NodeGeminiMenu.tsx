'use client';

import React, { useState, useEffect } from 'react';
import { X, Pencil, GitBranch, ImagePlus } from 'lucide-react';
import { PanelNode } from '@/types';
import CustomPromptPanel from './CustomPromptPanel';
import ForkPanel from './ForkPanel';
import CoverPanel from './CoverPanel';

interface NodeGeminiMenuProps {
  node: PanelNode;
  onClose: () => void;
}

type TabType = 'custom' | 'fork' | 'cover';

export default function NodeGeminiMenu({ node, onClose }: NodeGeminiMenuProps) {
  const [activeTab, setActiveTab] = useState<TabType>('custom');
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    description: true,
    whatWillHappen: true
  });

  const tabs = [
    { id: 'custom' as TabType, label: 'Custom Prompt', icon: Pencil },
    { id: 'fork' as TabType, label: 'Fork — 5 directions', icon: GitBranch },
    { id: 'cover' as TabType, label: 'Cover Image', icon: ImagePlus }
  ];

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white/95 backdrop-blur-sm border border-gray-200 rounded-xl shadow-2xl w-full max-w-md max-h-[70vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-fuchsia-50">
          <h3 className="text-lg font-semibold text-gray-800">Generate with Gemini</h3>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center space-x-2 px-3 py-3 text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-white text-indigo-600 border-b-2 border-indigo-500'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'custom' && (
            <CustomPromptPanel node={node} onClose={onClose} />
          )}
          {activeTab === 'fork' && (
            <ForkPanel 
              node={node} 
              onClose={onClose}
              expandedSections={expandedSections}
              onToggleSection={toggleSection}
            />
          )}
          {activeTab === 'cover' && (
            <CoverPanel node={node} onClose={onClose} />
          )}
        </div>
      </div>
    </div>
  );
}
