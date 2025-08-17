'use client';

import React, { useState } from 'react';
import { useDashboardStore } from '@/lib/store';
import { Storyline } from '@/types';
import { Plus, Edit3, Trash2, Wand2 } from 'lucide-react';
import { nanoid } from 'nanoid';

const WorkbookPane: React.FC = () => {
  const {
    workbooks,
    storylines,
    selectedWorkbookId,
    selectedStorylineId,
    addStoryline,
    setSelectedStoryline
  } = useDashboardStore();

  const [isAddingStoryline, setIsAddingStoryline] = useState(false);
  const [newStorylineName, setNewStorylineName] = useState('');
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiInput, setAiInput] = useState('');

  const selectedWorkbook = workbooks.find(w => w.id === selectedWorkbookId);
  const workbookStorylines = storylines.filter(storyline => storyline.workbookId === selectedWorkbookId);

  const handleAddStoryline = () => {
    if (newStorylineName.trim() && selectedWorkbookId) {
      const newStoryline: Storyline = {
        id: `storyline-${nanoid()}`,
        name: newStorylineName.trim(),
        color: `#${Math.floor(Math.random()*16777215).toString(16)}`,
        workbookId: selectedWorkbookId,
        order: workbookStorylines.length + 1,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      addStoryline(newStoryline);
      setNewStorylineName('');
      setIsAddingStoryline(false);
      setSelectedStoryline(newStoryline.id);
    }
  };

  const handleStorylineClick = (storylineId: string) => {
    setSelectedStoryline(storylineId);
  };

  const handleGenerateAI = async () => {
    if (!aiInput.trim() || !selectedWorkbookId) return;

    try {
      const response = await fetch('/api/gemini/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiInput,
          workbookId: selectedWorkbookId
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Generated story:', data);
        setShowAIModal(false);
        setAiInput('');
      }
    } catch (error) {
      console.error('Error generating story:', error);
    }
  };

  if (!selectedWorkbook) {
    return (
      <div className="h-full overflow-y-auto p-6">
        <div className="text-center py-8 text-white/50">
          <div className="text-4xl mb-2">📁</div>
          <p>No workbook selected</p>
          <p className="text-sm">Select a workbook from the sidebar to view its storylines</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">{selectedWorkbook.name}</h2>
          <p className="text-sm text-white/60">{selectedWorkbook.description}</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowAIModal(true)}
            className="inline-flex items-center justify-center rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed p-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10 h-9 w-9 bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white hover:from-indigo-600 hover:to-fuchsia-600"
            aria-label="Generate new story"
          >
            <Wand2 className="h-4 w-4" />
            <span className="sr-only">Generate new story</span>
          </button>
        </div>
      </div>

      {/* Storylines Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-white">Storylines</h3>
          <button
            onClick={() => setIsAddingStoryline(true)}
            className="inline-flex items-center justify-center rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed p-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10 h-8 w-8"
            aria-label="Add storyline"
          >
            <Plus className="h-4 w-4" />
            <span className="sr-only">Add storyline</span>
          </button>
        </div>

        {/* Add New Storyline */}
        {isAddingStoryline && (
          <div className="p-4 bg-white/10 rounded-lg border border-white/20">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={newStorylineName}
                onChange={(e) => setNewStorylineName(e.target.value)}
                placeholder="Enter storyline name..."
                className="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-md text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyPress={(e) => e.key === 'Enter' && handleAddStoryline()}
                autoFocus
              />
              <button
                onClick={handleAddStoryline}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => {
                  setIsAddingStoryline(false);
                  setNewStorylineName('');
                }}
                className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Storylines List */}
        <div className="space-y-2">
          {workbookStorylines.length === 0 ? (
            <div className="text-center py-8 text-white/50">
              <div className="text-4xl mb-2">📁</div>
              <p>No storylines in this workbook</p>
              <p className="text-sm">Create your first storyline to start writing</p>
            </div>
          ) : (
            workbookStorylines.map((storyline) => (
              <div
                key={storyline.id}
                className={`group flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all duration-200 border ${
                  selectedStorylineId === storyline.id
                    ? 'bg-white/30 border-white/40'
                    : 'bg-white/10 hover:bg-white/20 border-white/20'
                }`}
                onClick={() => handleStorylineClick(storyline.id)}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full border-2 border-white/30"
                    style={{ backgroundColor: storyline.color }}
                  />
                  <span className="text-white font-medium">{storyline.name}</span>
                </div>
                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // TODO: Implement AI generation for storyline
                    }}
                    className="inline-flex items-center justify-center rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed p-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10 h-8 w-8 text-indigo-300 hover:text-indigo-200 hover:bg-indigo-500/20"
                    aria-label="Generate using AI"
                  >
                    <Wand2 className="h-4 w-4" />
                    <span className="sr-only">Generate using AI</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // TODO: Implement edit storyline
                    }}
                    className="inline-flex items-center justify-center rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed p-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10 h-8 w-8"
                    aria-label="Edit storyline"
                  >
                    <Edit3 className="h-4 w-4" />
                    <span className="sr-only">Edit storyline</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // TODO: Implement delete storyline
                    }}
                    className="inline-flex items-center justify-center rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed p-2 rounded-md bg-red-50/10 hover:bg-red-500/10 text-red-600 border border-red-500/30 h-8 w-8"
                    aria-label="Delete storyline"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete storyline</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* AI Generation Modal */}
      {showAIModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg w-96 max-w-full mx-4">
            <h3 className="text-lg font-semibold text-white mb-4">Generate Story with AI</h3>
            <textarea
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder="Describe your story idea..."
              className="w-full h-32 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => {
                  setShowAIModal(false);
                  setAiInput('');
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerateAI}
                className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
              >
                Generate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Help Section */}
      <div className="mt-8 p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl">
        <h4 className="text-sm font-medium text-white mb-2">How to use Storylines</h4>
        <ul className="text-sm text-white/70 space-y-1">
          <li>• Create storylines to organize your story into themes or chapters</li>
          <li>• Select a storyline to filter nodes and focus on specific content</li>
          <li>• Use AI generation to automatically create story structure</li>
          <li>• Drag nodes between storylines to reorganize your story</li>
          <li>• Use colors to visually distinguish different story elements</li>
        </ul>
      </div>
    </div>
  );
};

export default WorkbookPane;
