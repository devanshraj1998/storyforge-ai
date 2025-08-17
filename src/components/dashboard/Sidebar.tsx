'use client';

import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  Edit3, 
  Trash2, 
  ChevronDown, 
  ChevronRight,
  Users,
  Sparkles,
  FileText
} from 'lucide-react';
import { useDashboardStore } from '@/lib/store';
import { dashboardService } from '@/lib/firebaseServices';
import { useAuthStore } from '@/lib/authStore';
import StoryGenerationModal from './StoryGenerationModal';
import ConfirmDialog from '../ui/ConfirmDialog';
import IconButton from '@/components/ui/IconButton';
import Tooltip from '@/components/ui/Tooltip';
import PublishedStories from './PublishedStories';

interface SidebarProps {
  activeTab: 'workbook' | 'characters';
  onTabChange: (tab: 'workbook' | 'characters') => void;
  isOpen?: boolean;
  onToggle?: () => void;
}

type SidebarTab = 'workbook' | 'characters';

export default function Sidebar({ activeTab, onTabChange, isOpen = true, onToggle }: SidebarProps) {
  const { user } = useAuthStore();
  const { 
    workbooks, 
    storylines, 
    selectedWorkbookId, 
    selectedStorylineId,
    addWorkbook, 
    updateWorkbook, 
    deleteWorkbook,
    addStoryline,
    updateStoryline,
    deleteStoryline,
    setSelectedWorkbook,
    setSelectedStoryline,
    generateCharactersWithAI
  } = useDashboardStore();

  const [isAddingWorkbook, setIsAddingWorkbook] = useState(false);
  const [isAddingStoryline, setIsAddingStoryline] = useState(false);
  const [newWorkbookName, setNewWorkbookName] = useState('');
  const [newStorylineName, setNewStorylineName] = useState('');
  const [editingWorkbookId, setEditingWorkbookId] = useState<string | null>(null);
  const [editingStorylineId, setEditingStorylineId] = useState<string | null>(null);
  const [editWorkbookName, setEditWorkbookName] = useState('');
  const [editStorylineName, setEditStorylineName] = useState('');
  const [showDeleteWorkbook, setShowDeleteWorkbook] = useState<string | null>(null);
  const [showDeleteStoryline, setShowDeleteStoryline] = useState<string | null>(null);
  const [expandedWorkbooks, setExpandedWorkbooks] = useState<Set<string>>(new Set(['workbook-1'])); // Default expanded
  const [showStoryGenerationModal, setShowStoryGenerationModal] = useState(false);
  const [selectedStorylineForGeneration, setSelectedStorylineForGeneration] = useState<{id: string, name: string} | null>(null);

  const handleCreateWorkbook = async () => {
    if (!user) {
      alert('Please sign in to create workbooks');
      return;
    }

    try {
      const newWorkbook = {
        name: `New Workbook ${workbooks.length + 1}`,
        description: 'A new workbook for your stories',
        color: '#3B82F6'
      };

      // Create in Firebase
      const createdWorkbook = await dashboardService.createWorkbook(user.uid, newWorkbook);
      
      // Add to local store
      addWorkbook(createdWorkbook);
      
      // Select the new workbook
      setSelectedWorkbook(createdWorkbook.id);
      
      setIsAddingWorkbook(false);
      setNewWorkbookName('');
      setExpandedWorkbooks(prev => new Set([...prev, createdWorkbook.id]));
    } catch (error) {
      console.error('Error creating workbook:', error);
      alert('Failed to create workbook. Please try again.');
    }
  };

  const handleCreateStoryline = async () => {
    if (!user || !selectedWorkbookId) {
      alert('Please select a workbook first');
      return;
    }

    try {
      const newStoryline = {
        name: `New Storyline ${storylines.filter(s => s.workbookId === selectedWorkbookId).length + 1}`,
        color: '#10B981',
        workbookId: selectedWorkbookId,
        order: storylines.filter(s => s.workbookId === selectedWorkbookId).length + 1
      };

      // Create in Firebase
      const createdStoryline = await dashboardService.createStoryline(user.uid, selectedWorkbookId, newStoryline);
      
      // Add to local store
      addStoryline(createdStoryline);
      
      // Select the new storyline
      setSelectedStoryline(createdStoryline.id);
      
      setIsAddingStoryline(false);
      setNewStorylineName('');
    } catch (error) {
      console.error('Error creating storyline:', error);
      alert('Failed to create storyline. Please try again.');
    }
  };

  const handleEditWorkbook = (id: string, currentName: string) => {
    setEditingWorkbookId(id);
    setEditWorkbookName(currentName);
  };

  const handleSaveWorkbookEdit = () => {
    if (editWorkbookName.trim() && editingWorkbookId) {
      updateWorkbook(editingWorkbookId, { name: editWorkbookName.trim() });
      setEditingWorkbookId(null);
      setEditWorkbookName('');
    }
  };

  const handleCancelWorkbookEdit = () => {
    setEditingWorkbookId(null);
    setEditWorkbookName('');
  };

  const handleEditStoryline = (id: string, currentName: string) => {
    setEditingStorylineId(id);
    setEditStorylineName(currentName);
  };

  const handleSaveStorylineEdit = () => {
    if (editStorylineName.trim() && editingStorylineId) {
      updateStoryline(editingStorylineId, { name: editStorylineName.trim() });
      setEditingStorylineId(null);
      setEditStorylineName('');
    }
  };

  const handleCancelStorylineEdit = () => {
    setEditingStorylineId(null);
    setEditStorylineName('');
  };

  const handleDeleteWorkbook = (id: string) => {
    deleteWorkbook(id);
    if (selectedWorkbookId === id) {
      setSelectedWorkbook(null);
    }
    setShowDeleteWorkbook(null);
  };

  const handleDeleteStoryline = (id: string) => {
    deleteStoryline(id);
    if (selectedStorylineId === id) {
      setSelectedStoryline(null);
    }
    setShowDeleteStoryline(null);
  };

  const toggleWorkbookExpansion = (workbookId: string) => {
    setExpandedWorkbooks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(workbookId)) {
        newSet.delete(workbookId);
      } else {
        newSet.add(workbookId);
      }
      return newSet;
    });
  };

  const handleOpenStoryGeneration = (storylineId: string, storylineName: string) => {
    setSelectedStorylineForGeneration({ id: storylineId, name: storylineName });
    setShowStoryGenerationModal(true);
  };

  const handleCloseStoryGeneration = () => {
    setShowStoryGenerationModal(false);
    setSelectedStorylineForGeneration(null);
  };

  const getStorylinesForWorkbook = (workbookId: string) => {
    return storylines
      .filter(storyline => storyline.workbookId === workbookId)
      .sort((a, b) => a.order - b.order);
  };

  return (
    <div className={`bg-white/10 backdrop-blur-md border-r border-white/20 w-80 flex flex-col transition-all duration-300 relative z-40 ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    } md:translate-x-0`}>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 bg-black/50 z-40" onClick={onToggle} />
      )}
      
      {/* Sidebar content */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-50 bg-white/10 backdrop-blur-md">
        {/* Logo */}
        <div className="p-6 border-b border-white/20">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="text-white font-semibold text-lg">StoryForge</span>
          </div>
        </div>

        {/* Navigation - Workbook and Characters */}
        <nav className="p-4 space-y-2">
          <button
            onClick={() => onTabChange('workbook')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === 'workbook'
                ? 'bg-white/20 text-white border border-white/30'
                : 'text-white/70 hover:text-white hover:bg-white/10'
            }`}
            aria-label="Workbook tab"
            aria-current={activeTab === 'workbook' ? 'page' : undefined}
          >
            <BookOpen className="w-5 h-5" />
            <span>Workbook</span>
          </button>
          
          <button
            onClick={() => onTabChange('characters')}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === 'characters'
                ? 'bg-white/20 text-white border border-white/30'
                : 'text-white/70 hover:text-white hover:bg-white/10'
            }`}
            aria-label="Characters tab"
            aria-current={activeTab === 'characters' ? 'page' : undefined}
          >
            <Users className="w-5 h-5" />
            <span>Characters</span>
          </button>
        </nav>

        {/* Create New Workbook Button */}
        <div className="p-4 border-t border-white/20">
          <Tooltip content="Create new workbook">
            <button
              onClick={() => setIsAddingWorkbook(true)}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white rounded-xl font-medium hover:from-indigo-600 hover:to-fuchsia-600 transition-all duration-200 hover:translate-y-[-1px] shadow-lg"
            >
              <Plus className="w-5 h-5" />
              <span>Create New Workbook</span>
            </button>
          </Tooltip>
        </div>

        {/* Workbook Content */}
        {activeTab === 'workbook' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-medium">Workbooks</h3>
            </div>

            {/* Add New Workbook */}
            {isAddingWorkbook && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={newWorkbookName}
                  onChange={(e) => setNewWorkbookName(e.target.value)}
                  placeholder="Workbook name"
                  className="w-full px-3 py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateWorkbook();
                    if (e.key === 'Escape') setIsAddingWorkbook(false);
                  }}
                  aria-label="New workbook name"
                />
                <div className="flex space-x-2">
                  <button
                    onClick={handleCreateWorkbook}
                    className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setIsAddingWorkbook(false)}
                    className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white text-sm rounded transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Workbooks List */}
            <div className="space-y-2">
              {workbooks.map((workbook) => {
                const isExpanded = expandedWorkbooks.has(workbook.id);
                const workbookStorylines = getStorylinesForWorkbook(workbook.id);
                const isSelected = selectedWorkbookId === workbook.id;
                
                return (
                  <div key={workbook.id} className="space-y-1">
                    {/* Workbook Header */}
                    <div
                      className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                        isSelected
                          ? 'bg-white/30 border border-white/40'
                          : 'bg-white/10 hover:bg-white/20'
                      }`}
                      onClick={() => setSelectedWorkbook(workbook.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWorkbookExpansion(workbook.id);
                          }}
                          className="text-white/70 hover:text-white transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                        
                        <div
                          className="w-4 h-4 rounded-full border-2 border-white/30"
                          style={{ backgroundColor: workbook.color }}
                        />
                        
                        <div className="flex-1">
                          {editingWorkbookId === workbook.id ? (
                            <input
                              type="text"
                              value={editWorkbookName}
                              onChange={(e) => setEditWorkbookName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveWorkbookEdit();
                                if (e.key === 'Escape') handleCancelWorkbookEdit();
                              }}
                              onBlur={handleSaveWorkbookEdit}
                              className="w-full px-2 py-1 bg-white/20 backdrop-blur-sm border border-white/30 rounded text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              autoFocus
                            />
                          ) : (
                            <span className="text-white font-medium">{workbook.name}</span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Tooltip content="Edit workbook">
                          <IconButton
                            icon={Edit3}
                            label="Edit workbook"
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditWorkbook(workbook.id, workbook.name);
                            }}
                          />
                        </Tooltip>
                        
                        <Tooltip content="Delete workbook">
                          <IconButton
                            icon={Trash2}
                            label="Delete workbook"
                            variant="danger"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowDeleteWorkbook(workbook.id);
                            }}
                          />
                        </Tooltip>
                      </div>
                    </div>

                    {/* Storylines under this workbook */}
                    {isExpanded && (
                      <div className="ml-6 space-y-1">
                        {/* Add New Storyline Button */}
                        {isSelected && (
                          <div className="mb-2">
                            {isAddingStoryline ? (
                              <div className="space-y-2">
                                <input
                                  type="text"
                                  value={newStorylineName}
                                  onChange={(e) => setNewStorylineName(e.target.value)}
                                  placeholder="Storyline name"
                                  className="w-full px-2 py-1 bg-white/20 backdrop-blur-sm border border-white/30 rounded text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleCreateStoryline();
                                    if (e.key === 'Escape') setIsAddingStoryline(false);
                                  }}
                                  autoFocus
                                />
                                <div className="flex space-x-2">
                                  <button
                                    onClick={handleCreateStoryline}
                                    className="px-2 py-1 bg-green-600 hover:bg-green-700 text-white text-xs rounded transition-colors"
                                  >
                                    Add
                                  </button>
                                  <button
                                    onClick={() => setIsAddingStoryline(false)}
                                    className="px-2 py-1 bg-gray-600 hover:bg-gray-700 text-white text-xs rounded transition-colors"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => setIsAddingStoryline(true)}
                                className="w-full flex items-center justify-center space-x-1 px-2 py-1 bg-white/10 hover:bg-white/20 text-white/70 hover:text-white rounded text-xs transition-colors"
                              >
                                <Plus className="w-3 h-3" />
                                <span>Add Storyline</span>
                              </button>
                            )}
                          </div>
                        )}

                        {/* Storylines List */}
                        {workbookStorylines.map((storyline) => (
                          <div
                            key={storyline.id}
                            className={`group flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all duration-200 ${
                              selectedStorylineId === storyline.id
                                ? 'bg-white/30 border border-white/40'
                                : 'bg-white/5 hover:bg-white/10'
                            }`}
                            onClick={() => setSelectedStoryline(storyline.id)}
                          >
                            <div className="flex items-center space-x-3">
                              <div
                                className="w-3 h-3 rounded-full border-2 border-white/30"
                                style={{ backgroundColor: storyline.color }}
                              />
                              <div className="flex-1">
                                {editingStorylineId === storyline.id ? (
                                  <input
                                    type="text"
                                    value={editStorylineName}
                                    onChange={(e) => setEditStorylineName(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') handleSaveStorylineEdit();
                                      if (e.key === 'Escape') handleCancelStorylineEdit();
                                    }}
                                    onBlur={handleSaveStorylineEdit}
                                    className="w-full px-2 py-1 bg-white/20 backdrop-blur-sm border border-white/30 rounded text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                    autoFocus
                                  />
                                ) : (
                                  <span className="text-white font-medium text-sm">{storyline.name}</span>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Tooltip content="Generate using AI">
                                <IconButton
                                  icon={Sparkles}
                                  label="Generate using AI"
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenStoryGeneration(storyline.id, storyline.name);
                                  }}
                                  className="text-indigo-300 hover:text-indigo-200 hover:bg-indigo-500/20"
                                />
                              </Tooltip>
                              
                              <Tooltip content="Edit storyline">
                                <IconButton
                                  icon={Edit3}
                                  label="Edit storyline"
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditStoryline(storyline.id, storyline.name);
                                  }}
                                />
                              </Tooltip>
                              
                              <Tooltip content="Delete storyline">
                                <IconButton
                                  icon={Trash2}
                                  label="Delete storyline"
                                  variant="danger"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setShowDeleteStoryline(storyline.id);
                                  }}
                                />
                              </Tooltip>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Characters Content */}
        {activeTab === 'characters' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-medium">Character Management</h3>
            </div>
            
            <div className="text-white/70 text-sm">
              Select a storyline to manage its characters
            </div>
            
            {/* Workbooks List for Character Management */}
            <div className="space-y-2">
              {workbooks.map((workbook) => {
                const workbookStorylines = getStorylinesForWorkbook(workbook.id);
                const isExpanded = expandedWorkbooks.has(workbook.id);
                
                return (
                  <div key={workbook.id} className="space-y-1">
                    {/* Workbook Header */}
                    <div
                      className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                        selectedWorkbookId === workbook.id
                          ? 'bg-white/30 border border-white/40'
                          : 'bg-white/10 hover:bg-white/20'
                      }`}
                      onClick={() => setSelectedWorkbook(workbook.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWorkbookExpansion(workbook.id);
                          }}
                          className="text-white/70 hover:text-white transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                        
                        <div
                          className="w-4 h-4 rounded-full border-2 border-white/30"
                          style={{ backgroundColor: workbook.color }}
                        />
                        <span className="text-white font-medium">{workbook.name}</span>
                      </div>
                    </div>

                    {/* Storylines under this workbook */}
                    {isExpanded && (
                      <div className="ml-6 space-y-1">
                        {workbookStorylines.map((storyline) => (
                          <div
                            key={storyline.id}
                            className={`group flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all duration-200 ${
                              selectedStorylineId === storyline.id
                                ? 'bg-white/30 border border-white/40'
                                : 'bg-white/5 hover:bg-white/10'
                            }`}
                            onClick={() => setSelectedStoryline(storyline.id)}
                          >
                            <div className="flex items-center space-x-3">
                              <div
                                className="w-3 h-3 rounded-full border-2 border-white/30"
                                style={{ backgroundColor: storyline.color }}
                              />
                              <span className="text-white font-medium text-sm">{storyline.name}</span>
                            </div>
                            
                            <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Tooltip content="Generate characters with AI">
                                <IconButton
                                  icon={Sparkles}
                                  label="Generate characters with AI"
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    generateCharactersWithAI(storyline.id);
                                  }}
                                  className="text-indigo-300 hover:text-indigo-200 hover:bg-indigo-500/20"
                                />
                              </Tooltip>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Published Stories Section - Always Visible */}
        <div className="border-t border-white/20">
          <div className="p-4">
            <h3 className="text-white font-medium mb-3 flex items-center">
              <BookOpen className="w-4 h-4 mr-2 text-blue-300" />
              Published Stories
            </h3>
            <PublishedStories />
          </div>
        </div>

        {/* Delete Workbook Confirmation */}
        {showDeleteWorkbook && (
          <ConfirmDialog
            open={!!showDeleteWorkbook}
            onOpenChange={() => setShowDeleteWorkbook(null)}
            title="Delete Workbook"
            description={`Are you sure you want to delete "${workbooks.find(w => w.id === showDeleteWorkbook)?.name}"? This will remove all associated storylines and cannot be undone.`}
            confirmText="Delete Workbook"
            danger={true}
            onConfirm={() => {
              if (showDeleteWorkbook) {
                handleDeleteWorkbook(showDeleteWorkbook);
              }
            }}
          />
        )}

        {/* Delete Storyline Confirmation */}
        {showDeleteStoryline && (
          <ConfirmDialog
            open={!!showDeleteStoryline}
            onOpenChange={() => setShowDeleteStoryline(null)}
            title="Delete Storyline"
            description={`Are you sure you want to delete "${storylines.find(s => s.id === showDeleteStoryline)?.name}"? This will remove all associated nodes and cannot be undone.`}
            confirmText="Delete Storyline"
            danger={true}
            onConfirm={() => {
              if (showDeleteStoryline) {
                handleDeleteStoryline(showDeleteStoryline);
              }
            }}
          />
        )}

        {/* Story Generation Modal */}
        {showStoryGenerationModal && selectedStorylineForGeneration && (
          <StoryGenerationModal
            isOpen={showStoryGenerationModal}
            onClose={handleCloseStoryGeneration}
            storylineId={selectedStorylineForGeneration.id}
            storylineName={selectedStorylineForGeneration.name}
          />
        )}
      </div>
    </div>
  );
}
