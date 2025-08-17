'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, Wand2, Image, Users, X, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useDashboardStore } from '@/lib/store';
import { Character, CharacterCategory } from '@/types';
import IconButton from '@/components/ui/IconButton';
import Tooltip from '@/components/ui/Tooltip';
import ConfirmDialog from '@/components/ui/ConfirmDialog';

interface CharacterManagementProps {
  storylineId: string;
}

export default function CharacterManagement({ storylineId }: CharacterManagementProps) {
  const { 
    characters, 
    characterCategories, 
    addCharacter, 
    updateCharacter, 
    deleteCharacter, 
    addCharacterCategory, 
    deleteCharacterCategory,
    generateCharactersWithAI,
    generateCharacterAvatar
  } = useDashboardStore();

  const [isAddingCharacter, setIsAddingCharacter] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [editingCharacterId, setEditingCharacterId] = useState<string | null>(null);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [showDeleteCharacter, setShowDeleteCharacter] = useState<string | null>(null);
  const [showDeleteCategory, setShowDeleteCategory] = useState<string | null>(null);
  const [showDeleteAllCharacters, setShowDeleteAllCharacters] = useState(false);
  const [showDeleteAllCategories, setShowDeleteAllCategories] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState<string>('');
  const [generationStatus, setGenerationStatus] = useState<'idle' | 'generating' | 'success' | 'error'>('idle');
  const [generationMessage, setGenerationMessage] = useState<string>('');
  
  // Form states
  const [newCharacter, setNewCharacter] = useState({
    name: '',
    age: '',
    role: '',
    personality: { traits: '', motivations: '', goals: '', fears: '', strengths: '', weaknesses: '' },
    background: { history: '', relationships: '', conflicts: '', secrets: '' },
    physical: { description: '', voice: '', mannerisms: '', distinctiveFeatures: '' },
    categories: [] as string[]
  });
  
  const [newCategory, setNewCategory] = useState({
    name: '',
    color: '#3B82F6'
  });
  
  const [editCharacter, setEditCharacter] = useState<Partial<Character>>({});
  const [editCategory, setEditCategory] = useState<Partial<CharacterCategory>>({});
  
  // Editable sections state
  const [editingSections, setEditingSections] = useState<{[key: string]: boolean}>({});
  const [sectionValues, setSectionValues] = useState<{[key: string]: string}>({});

  // Filter characters and categories for this storyline
  const storylineCharacters = characters.filter(char => char.storylineId === storylineId);
  const storylineCategories = characterCategories.filter(cat => cat.storylineId === storylineId);

  // Simple toast function for now
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    console.log(`${type.toUpperCase()}: ${message}`);
    // TODO: Replace with proper toast component
  };

  // Section editing functions
  const startEditingSection = (characterId: string, sectionKey: string, currentValue: string) => {
    setEditingSections(prev => ({ ...prev, [`${characterId}-${sectionKey}`]: true }));
    setSectionValues(prev => ({ ...prev, [`${characterId}-${sectionKey}`]: currentValue }));
  };

  const saveSectionEdit = (characterId: string, sectionKey: string) => {
    const value = sectionValues[`${characterId}-${sectionKey}`];
    if (value !== undefined) {
      // Update the character with the new section value
      const character = characters.find(c => c.id === characterId);
      if (character) {
        const updates: Partial<Character> = {};
        if (sectionKey.startsWith('personality.')) {
          const field = sectionKey.split('.')[1];
          updates.personality = { ...character.personality, [field]: value };
        } else if (sectionKey.startsWith('background.')) {
          const field = sectionKey.split('.')[1];
          updates.background = { ...character.background, [field]: value };
        } else if (sectionKey.startsWith('physical.')) {
          const field = sectionKey.split('.')[1];
          updates.physical = { ...character.physical, [field]: value };
        } else if (sectionKey === 'age') {
          // Handle age field specifically - convert string to number
          updates.age = value ? parseInt(value, 10) : undefined;
        } else {
          // For other fields, use type assertion to avoid TypeScript errors
          (updates as Record<string, unknown>)[sectionKey] = value;
        }
        updateCharacter(characterId, updates);
      }
    }
    setEditingSections(prev => ({ ...prev, [`${characterId}-${sectionKey}`]: false }));
  };

  const cancelSectionEdit = (characterId: string, sectionKey: string) => {
    setEditingSections(prev => ({ ...prev, [`${characterId}-${sectionKey}`]: false }));
  };

  // AI Generation Progress Simulation
  const simulateProgress = () => {
    const steps = [
      'Analyzing storyline content...',
      'Identifying character archetypes...',
      'Generating personality traits...',
      'Creating background stories...',
      'Designing physical descriptions...',
      'Finalizing character relationships...',
      'Almost done...'
    ];
    
    let currentStep = 0;
    const progressInterval = setInterval(() => {
      if (currentStep < steps.length) {
        setGenerationProgress(steps[currentStep]);
        currentStep++;
      } else {
        clearInterval(progressInterval);
      }
    }, 1500);
    
    return progressInterval;
  };

  const handleGenerateWithAI = async () => {
    if (!storylineId) return;
    
    try {
      setIsGenerating(true);
      setGenerationStatus('generating');
      setGenerationProgress('Starting AI generation...');
      setGenerationMessage('');
      
      // Start progress simulation
      const progressInterval = simulateProgress();
      
      // Call the AI generation function
      await generateCharactersWithAI(storylineId);
      
      // Clear progress interval and show success
      clearInterval(progressInterval);
      setGenerationStatus('success');
      setGenerationProgress('Generation complete!');
      setGenerationMessage('Characters have been successfully generated and added to your storyline.');
      
      // Show success toast
      showToast('Characters generated successfully!', 'success');
      
      // Reset status after a delay
      setTimeout(() => {
        setGenerationStatus('idle');
        setGenerationProgress('');
        setGenerationMessage('');
      }, 3000);
      
    } catch (error) {
      console.error('Failed to generate characters:', error);
      
      // Clear any progress interval
      setGenerationStatus('error');
      setGenerationProgress('Generation failed');
      
      // Provide user-friendly error messages
      let errorMessage = 'Failed to generate characters';
      if (error instanceof Error) {
        if (error.message.includes('API key')) {
          errorMessage = 'Gemini API key not configured. Please check the setup guide.';
        } else if (error.message.includes('Failed to generate characters')) {
          errorMessage = 'AI generation failed. Please try again or check your internet connection.';
        } else if (error.message.includes('JSON format')) {
          errorMessage = 'AI response format error. Please try again.';
        } else {
          errorMessage = error.message;
        }
      }
      
      setGenerationMessage(errorMessage);
      showToast(errorMessage, 'error');
      
      // Reset status after a delay
      setTimeout(() => {
        setGenerationStatus('idle');
        setGenerationProgress('');
        setGenerationMessage('');
      }, 5000);
      
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddCharacter = () => {
    if (newCharacter.name.trim()) {
      const character: Character = {
        id: `char-${Date.now()}`,
        name: newCharacter.name.trim(),
        age: newCharacter.age ? parseInt(newCharacter.age) : undefined,
        role: newCharacter.role.trim() || undefined,
        categories: newCharacter.categories,
        personality: {
          traits: newCharacter.personality.traits ? newCharacter.personality.traits.split(',').map(t => t.trim()).filter(Boolean) : [],
          motivations: newCharacter.personality.motivations ? newCharacter.personality.motivations.split(',').map(m => m.trim()).filter(Boolean) : [],
          goals: newCharacter.personality.goals ? newCharacter.personality.goals.split(',').map(g => g.trim()).filter(Boolean) : [],
          fears: newCharacter.personality.fears ? newCharacter.personality.fears.split(',').map(f => f.trim()).filter(Boolean) : [],
          strengths: newCharacter.personality.strengths ? newCharacter.personality.strengths.split(',').map(s => s.trim()).filter(Boolean) : [],
          weaknesses: newCharacter.personality.weaknesses ? newCharacter.personality.weaknesses.split(',').map(w => w.trim()).filter(Boolean) : []
        },
        background: {
          history: newCharacter.background.history.trim(),
          relationships: newCharacter.background.relationships ? newCharacter.background.relationships.split(',').map(r => r.trim()).filter(Boolean) : [],
          conflicts: newCharacter.background.conflicts ? newCharacter.background.conflicts.split(',').map(c => c.trim()).filter(Boolean) : [],
          secrets: newCharacter.background.secrets ? newCharacter.background.secrets.split(',').map(s => s.trim()).filter(Boolean) : []
        },
        physical: {
          description: newCharacter.physical.description.trim(),
          voice: newCharacter.physical.voice.trim(),
          mannerisms: newCharacter.physical.mannerisms ? newCharacter.physical.mannerisms.split(',').map(m => m.trim()).filter(Boolean) : [],
          distinctiveFeatures: newCharacter.physical.distinctiveFeatures ? newCharacter.physical.distinctiveFeatures.split(',').map(f => f.trim()).filter(Boolean) : []
        },
        storylineId,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      
      addCharacter(character);
      setIsAddingCharacter(false);
      setNewCharacter({
        name: '',
        age: '',
        role: '',
        personality: { traits: '', motivations: '', goals: '', fears: '', strengths: '', weaknesses: '' },
        background: { history: '', relationships: '', conflicts: '', secrets: '' },
        physical: { description: '', voice: '', mannerisms: '', distinctiveFeatures: '' },
        categories: []
      });
    }
  };

  const handleAddCategory = () => {
    if (newCategory.name.trim()) {
      const category = {
        id: `cat-${Date.now()}`,
        name: newCategory.name.trim(),
        color: newCategory.color,
        isDefault: false,
        storylineId,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      
      addCharacterCategory(category);
      setNewCategory({ name: '', color: '#3B82F6' });
      setIsAddingCategory(false);
    }
  };

  const handleGenerateAvatar = async (characterId: string) => {
    try {
      await generateCharacterAvatar(characterId);
    } catch (error) {
      console.error('Failed to generate avatar:', error);
    }
  };

  const handleDeleteCategory = (categoryId: string) => {
    deleteCharacterCategory(categoryId);
    setShowDeleteCategory(null);
  };

  const handleDeleteAllCharacters = () => {
    // Delete all characters for this storyline
    characters.forEach(character => {
      deleteCharacter(character.id);
    });
    setShowDeleteAllCharacters(false);
    showToast('All characters deleted successfully!', 'success');
  };

  const handleDeleteAllCategories = () => {
    // Delete all categories for this storyline
    characterCategories.forEach(category => {
      deleteCharacterCategory(category.id);
    });
    setShowDeleteAllCategories(false);
    showToast('All categories deleted successfully!', 'success');
  };

  const getCategoryLabel = (categoryIds: string[]) => {
    if (categoryIds.length === 0) return '';
    if (categoryIds.length === 1) {
      const cat = storylineCategories.find(c => c.id === categoryIds[0]);
      return cat?.name.charAt(0).toUpperCase() || '';
    }
    return `+${categoryIds.length}`;
  };

  const getCategoryColor = (categoryIds: string[]) => {
    if (categoryIds.length === 0) return '#6B7280';
    const cat = storylineCategories.find(c => c.id === categoryIds[0]);
    return cat?.color || '#6B7280';
  };

  return (
    <div className="h-full flex flex-col">
      {/* AI Generation Status */}
      {generationStatus !== 'idle' && (
        <div className="mb-6 p-4 rounded-lg border border-white/20 bg-white/10 backdrop-blur-sm">
          <div className="flex items-center space-x-3 mb-3">
            {generationStatus === 'generating' && (
              <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
            )}
            {generationStatus === 'success' && (
              <CheckCircle className="w-5 h-5 text-green-400" />
            )}
            {generationStatus === 'error' && (
              <AlertCircle className="w-5 h-5 text-red-400" />
            )}
            
            <h3 className="text-lg font-medium text-white">
              {generationStatus === 'generating' && 'Generating Characters with AI...'}
              {generationStatus === 'success' && 'Generation Complete!'}
              {generationStatus === 'error' && 'Generation Failed'}
            </h3>
          </div>
          
          {generationProgress && (
            <p className="text-white/80 mb-2">{generationProgress}</p>
          )}
          
          {generationMessage && (
            <p className={`text-sm ${
              generationStatus === 'success' ? 'text-green-300' : 
              generationStatus === 'error' ? 'text-red-300' : 
              'text-white/70'
            }`}>
              {generationMessage}
            </p>
          )}
          
          {generationStatus === 'generating' && (
            <div className="mt-3">
              <div className="w-full bg-white/20 rounded-full h-2">
                <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full animate-pulse"></div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Header with AI Generation Button */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Character Management</h2>
        
        <div className="flex items-center space-x-3">
          <Tooltip content="Add new character manually">
            <IconButton
              icon={Plus}
              label="Add Character"
              variant="primary"
              size="lg"
              onClick={() => setIsAddingCharacter(true)}
            />
          </Tooltip>
          
          <Tooltip content="Add new category">
            <IconButton
              icon={Plus}
              label="Add Category"
              variant="ghost"
              size="lg"
              onClick={() => setIsAddingCategory(true)}
            />
          </Tooltip>

          <Tooltip content="Generate characters using AI">
            <IconButton
              icon={Wand2}
              label="Generate with AI"
              variant="primary"
              size="lg"
              onClick={handleGenerateWithAI}
              disabled={isGenerating}
              className={isGenerating ? 'opacity-50 cursor-not-allowed' : ''}
            />
          </Tooltip>

          {/* Delete All Buttons */}
          {(characters.length > 0 || characterCategories.length > 0) && (
            <div className="flex items-center space-x-2 ml-4 pl-4 border-l border-white/20">
              {characters.length > 0 && (
                <Tooltip content={`Delete all ${storylineCharacters.length} characters`}>
                  <IconButton
                    icon={Trash2}
                    label={`Delete All (${storylineCharacters.length})`}
                    variant="ghost"
                    size="lg"
                    onClick={() => setShowDeleteAllCharacters(true)}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/20 border border-red-500/30"
                  />
                </Tooltip>
              )}

              {characterCategories.length > 0 && (
                <Tooltip content={`Delete all ${storylineCategories.length} categories`}>
                  <IconButton
                    icon={Trash2}
                    label={`Delete All (${storylineCategories.length})`}
                    variant="ghost"
                    size="lg"
                    onClick={() => setShowDeleteAllCategories(true)}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/20 border border-red-500/30"
                  />
                </Tooltip>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Categories Section */}
      <div className="p-6 border-b border-white/20">
        <h2 className="text-lg font-semibold text-white mb-4">Character Categories</h2>
        <div className="flex flex-wrap gap-3">
          {storylineCategories.map((category) => (
            <div
              key={category.id}
              className="flex items-center space-x-2 px-3 py-2 rounded-lg"
              style={{ backgroundColor: `${category.color}20`, border: `1px solid ${category.color}40` }}
            >
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: category.color }}
              />
              <span className="text-white font-medium">{category.name}</span>
              
              {!category.isDefault && (
                <div className="flex items-center space-x-1 ml-2">
                  <Tooltip content="Edit category">
                    <IconButton
                      icon={Edit3}
                      label="Edit"
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingCategoryId(category.id)}
                    />
                  </Tooltip>
                  
                  <Tooltip content="Delete category">
                    <IconButton
                      icon={Trash2}
                      label="Delete"
                      variant="danger"
                      size="sm"
                      onClick={() => setShowDeleteCategory(category.id)}
                    />
                  </Tooltip>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Characters Grid */}
      <div className="flex-1 p-6 overflow-y-auto max-h-[calc(100vh-400px)]">
        <h2 className="text-lg font-semibold text-white mb-4">Characters</h2>
        
        {storylineCharacters.length === 0 ? (
          <div className="text-center text-white/70 py-12">
            <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-medium mb-2">No Characters Yet</h3>
            <p className="text-sm mb-4">Start by adding characters manually or generate them with AI</p>
            <div className="flex items-center justify-center space-x-3">
              <IconButton
                icon={Plus}
                label="Add Character"
                variant="primary"
                size="md"
                onClick={() => setIsAddingCharacter(true)}
              />
              <IconButton
                icon={Wand2}
                label="Generate with AI"
                variant="ghost"
                size="md"
                onClick={handleGenerateWithAI}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {storylineCharacters.map((character) => (
              <div
                key={character.id}
                className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-6 transition-all duration-200 hover:bg-white/20 hover:border-white/30"
              >
                {/* Character Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      {/* Editable Name */}
                      {editingSections[`${character.id}-name`] ? (
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={sectionValues[`${character.id}-name`] || character.name}
                            onChange={(e) => setSectionValues(prev => ({ ...prev, [`${character.id}-name`]: e.target.value }))}
                            className="text-lg font-semibold bg-white/20 border border-white/30 rounded px-2 py-1 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveSectionEdit(character.id, 'name');
                              if (e.key === 'Escape') cancelSectionEdit(character.id, 'name');
                            }}
                            onBlur={() => saveSectionEdit(character.id, 'name')}
                            autoFocus
                          />
                          <button
                            onClick={() => saveSectionEdit(character.id, 'name')}
                            className="text-green-400 hover:text-green-300"
                          >
                            ✓
                          </button>
                        </div>
                      ) : (
                        <h3 
                          className="text-lg font-semibold text-white cursor-pointer hover:text-blue-200"
                          onClick={() => startEditingSection(character.id, 'name', character.name)}
                        >
                          {character.name}
                        </h3>
                      )}
                      
                      {/* Editable Age */}
                      {editingSections[`${character.id}-age`] ? (
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={sectionValues[`${character.id}-age`] || character.age || ''}
                            onChange={(e) => setSectionValues(prev => ({ ...prev, [`${character.id}-age`]: e.target.value }))}
                            className="text-sm bg-white/20 border border-white/30 rounded px-2 py-1 text-white/70 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveSectionEdit(character.id, 'age');
                              if (e.key === 'Escape') cancelSectionEdit(character.id, 'age');
                            }}
                            onBlur={() => saveSectionEdit(character.id, 'age')}
                            autoFocus
                          />
                          <button
                            onClick={() => saveSectionEdit(character.id, 'age')}
                            className="text-green-400 hover:text-green-300 text-xs"
                          >
                            ✓
                          </button>
                        </div>
                      ) : (
                        <span 
                          className="text-sm text-white/70 cursor-pointer hover:text-white"
                          onClick={() => startEditingSection(character.id, 'age', String(character.age || ''))}
                        >
                          {character.age ? `(${character.age})` : '(Click to add age)'}
                        </span>
                      )}
                    </div>
                    
                    {/* Editable Role */}
                    {editingSections[`${character.id}-role`] ? (
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={sectionValues[`${character.id}-role`] || character.role || ''}
                          onChange={(e) => setSectionValues(prev => ({ ...prev, [`${character.id}-role`]: e.target.value }))}
                          className="text-sm bg-white/20 border border-white/30 rounded px-2 py-1 text-white/70 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveSectionEdit(character.id, 'role');
                            if (e.key === 'Escape') cancelSectionEdit(character.id, 'role');
                          }}
                          onBlur={() => saveSectionEdit(character.id, 'role')}
                          autoFocus
                        />
                        <button
                          onClick={() => saveSectionEdit(character.id, 'role')}
                          className="text-green-400 hover:text-green-300 text-xs"
                        >
                          ✓
                        </button>
                      </div>
                    ) : (
                      <p 
                        className="text-sm text-white/70 cursor-pointer hover:text-white"
                        onClick={() => startEditingSection(character.id, 'role', character.role || '')}
                      >
                        {character.role || 'Click to add role...'}
                      </p>
                    )}
                  </div>
                  
                  {/* Category Labels */}
                  <div className="flex items-center space-x-1">
                    {character.categories.map((catId) => {
                      const cat = storylineCategories.find(c => c.id === catId);
                      if (!cat) return null;
                      
                      return (
                        <div
                          key={catId}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                          style={{ backgroundColor: cat.color }}
                          title={cat.name}
                        >
                          {cat.name.charAt(0).toUpperCase()}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Character Avatar */}
                <div className="mb-4">
                  {character.avatarUrl ? (
                    <img
                      src={character.avatarUrl}
                      alt={character.name}
                      className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-white/20"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full mx-auto bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <Users className="w-8 h-8 text-white" />
                    </div>
                  )}
                  
                  <div className="flex justify-center mt-2">
                    <Tooltip content="Generate avatar with AI">
                      <IconButton
                        icon={Image}
                        label="Generate Avatar"
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGenerateAvatar(character.id);
                        }}
                        disabled={character.avatarStatus === 'generating'}
                      />
                    </Tooltip>
                  </div>
                </div>

                {/* Character Details */}
                <div className="space-y-3">
                  {/* Personality Section */}
                  <div>
                    <h4 className="text-sm font-medium text-white/90 mb-2">Personality</h4>
                    <div className="space-y-2">
                      {/* Editable Personality Fields */}
                      {Object.entries(character.personality).map(([key, value]) => (
                        <div key={key} className="text-xs">
                          <span className="text-white/60 capitalize">{key}: </span>
                          {editingSections[`${character.id}-personality.${key}`] ? (
                            <div className="flex items-center space-x-1 mt-1">
                              <input
                                type="text"
                                value={sectionValues[`${character.id}-personality.${key}`] || (Array.isArray(value) ? value.join(', ') : value)}
                                onChange={(e) => setSectionValues(prev => ({ ...prev, [`${character.id}-personality.${key}`]: e.target.value }))}
                                className="flex-1 bg-white/20 border border-white/30 rounded px-2 py-1 text-white/70 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') saveSectionEdit(character.id, `personality.${key}`);
                                  if (e.key === 'Escape') cancelSectionEdit(character.id, `personality.${key}`);
                                }}
                                onBlur={() => saveSectionEdit(character.id, `personality.${key}`)}
                                autoFocus
                              />
                              <button
                                onClick={() => saveSectionEdit(character.id, `personality.${key}`)}
                                className="text-green-400 hover:text-green-300 text-xs"
                              >
                                ✓
                              </button>
                            </div>
                          ) : (
                            <span 
                              className="text-white/70 cursor-pointer hover:text-white bg-white/10 px-2 py-1 rounded block"
                              onClick={() => startEditingSection(character.id, `personality.${key}`, Array.isArray(value) ? value.join(', ') : value)}
                            >
                              {Array.isArray(value) && value.length > 0 ? value.join(', ') : 'Click to add...'}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Background Section */}
                  <div>
                    <h4 className="text-sm font-medium text-white/90 mb-2">Background</h4>
                    <div className="space-y-2">
                      {Object.entries(character.background).map(([key, value]) => (
                        <div key={key} className="text-xs">
                          <span className="text-white/60 capitalize">{key}: </span>
                          {editingSections[`${character.id}-background.${key}`] ? (
                            <div className="flex items-center space-x-1 mt-1">
                              <textarea
                                value={sectionValues[`${character.id}-background.${key}`] || (Array.isArray(value) ? value.join(', ') : value)}
                                onChange={(e) => setSectionValues(prev => ({ ...prev, [`${character.id}-background.${key}`]: e.target.value }))}
                                rows={2}
                                className="flex-1 bg-white/20 border border-white/30 rounded px-2 py-1 text-white/70 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' && e.ctrlKey) saveSectionEdit(character.id, `background.${key}`);
                                  if (e.key === 'Escape') cancelSectionEdit(character.id, `background.${key}`);
                                }}
                                onBlur={() => saveSectionEdit(character.id, `background.${key}`)}
                                autoFocus
                              />
                              <button
                                onClick={() => saveSectionEdit(character.id, `background.${key}`)}
                                className="text-green-400 hover:text-green-300 text-xs"
                              >
                                ✓
                              </button>
                            </div>
                          ) : (
                            <span 
                              className="text-white/70 cursor-pointer hover:text-white bg-white/10 px-2 py-1 rounded block line-clamp-2"
                              onClick={() => startEditingSection(character.id, `background.${key}`, Array.isArray(value) ? value.join(', ') : value)}
                            >
                              {Array.isArray(value) && value.length > 0 ? value.join(', ') : 'Click to add...'}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Physical Section */}
                  <div>
                    <h4 className="text-sm font-medium text-white/90 mb-2">Physical</h4>
                    <div className="space-y-2">
                      {Object.entries(character.physical).map(([key, value]) => (
                        <div key={key} className="text-xs">
                          <span className="text-white/60 capitalize">{key}: </span>
                          {editingSections[`${character.id}-physical.${key}`] ? (
                            <div className="flex items-center space-x-1 mt-1">
                              <input
                                type="text"
                                value={sectionValues[`${character.id}-physical.${key}`] || (Array.isArray(value) ? value.join(', ') : value)}
                                onChange={(e) => setSectionValues(prev => ({ ...prev, [`${character.id}-physical.${key}`]: e.target.value }))}
                                className="flex-1 bg-white/20 border border-white/30 rounded px-2 py-1 text-white/70 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') saveSectionEdit(character.id, `physical.${key}`);
                                  if (e.key === 'Escape') cancelSectionEdit(character.id, `physical.${key}`);
                                }}
                                onBlur={() => saveSectionEdit(character.id, `physical.${key}`)}
                                autoFocus
                              />
                              <button
                                onClick={() => saveSectionEdit(character.id, `physical.${key}`)}
                                className="text-green-400 hover:text-green-300 text-xs"
                              >
                                ✓
                              </button>
                            </div>
                          ) : (
                            <span 
                              className="text-white/70 cursor-pointer hover:text-white bg-white/10 px-2 py-1 rounded block"
                              onClick={() => startEditingSection(character.id, `physical.${key}`, Array.isArray(value) ? value.join(', ') : value)}
                            >
                              {Array.isArray(value) && value.length > 0 ? value.join(', ') : 'Click to add...'}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Character Actions */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/20">
                  <div className="flex items-center space-x-1">
                    <Tooltip content="Edit character">
                      <IconButton
                        icon={Edit3}
                        label="Edit"
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingCharacterId(character.id);
                        }}
                      />
                    </Tooltip>
                    
                    <Tooltip content="Delete character">
                      <IconButton
                        icon={Trash2}
                        label="Delete"
                        variant="danger"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowDeleteCharacter(character.id);
                        }}
                      />
                    </Tooltip>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Character Dialog */}
      {isAddingCharacter && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-white/20 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-white mb-4">Add New Character</h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/90 mb-2">Name</label>
                  <input
                    type="text"
                    value={newCharacter.name}
                    onChange={(e) => setNewCharacter({ ...newCharacter, name: e.target.value })}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Character name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-white/90 mb-2">Age</label>
                  <input
                    type="number"
                    value={newCharacter.age}
                    onChange={(e) => setNewCharacter({ ...newCharacter, age: e.target.value })}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Age (optional)"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-white/90 mb-2">Role</label>
                <input
                  type="text"
                  value={newCharacter.role}
                  onChange={(e) => setNewCharacter({ ...newCharacter, role: e.target.value })}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Character role (optional)"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-white/90 mb-2">Physical Description</label>
                <textarea
                  value={newCharacter.physical.description}
                  onChange={(e) => setNewCharacter({ 
                    ...newCharacter, 
                    physical: { ...newCharacter.physical, description: e.target.value }
                  })}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Describe the character's appearance..."
                  rows={3}
                />
              </div>
            </div>
            
            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setIsAddingCharacter(false)}
                className="px-4 py-2 text-white/70 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCharacter}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Add Character
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Category Dialog */}
      {isAddingCategory && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-white/20 rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">Add New Category</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/90 mb-2">Name</label>
                <input
                  type="text"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Category name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-white/90 mb-2">Color</label>
                <input
                  type="color"
                  value={newCategory.color}
                  onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })}
                  className="w-full h-12 bg-white/10 border border-white/20 rounded-lg cursor-pointer"
                />
              </div>
            </div>
            
            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setIsAddingCategory(false)}
                className="px-4 py-2 text-white/70 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCategory}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Add Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Character Confirmation */}
      {showDeleteCharacter && (
        <ConfirmDialog
          open={!!showDeleteCharacter}
          onOpenChange={() => setShowDeleteCharacter(null)}
          title="Delete Character"
          description={`Are you sure you want to delete "${storylineCharacters.find(c => c.id === showDeleteCharacter)?.name}"? This action cannot be undone.`}
          confirmText="Delete Character"
          danger={true}
          onConfirm={() => {
            if (showDeleteCharacter) {
              deleteCharacter(showDeleteCharacter);
              setShowDeleteCharacter(null);
            }
          }}
        />
      )}

      {/* Delete Category Confirmation */}
      {showDeleteCategory && (
        <ConfirmDialog
          open={!!showDeleteCategory}
          onOpenChange={() => setShowDeleteCategory(null)}
          title="Delete Category"
          description={`Are you sure you want to delete "${storylineCategories.find(c => c.id === showDeleteCategory)?.name}"? Characters in this category will lose their category assignment.`}
          confirmText="Delete Category"
          danger={true}
          onConfirm={() => {
            if (showDeleteCategory) {
              deleteCharacterCategory(showDeleteCategory);
              setShowDeleteCategory(null);
            }
          }}
        />
      )}

      {/* Delete All Characters Confirmation */}
      {showDeleteAllCharacters && (
        <ConfirmDialog
          open={!!showDeleteAllCharacters}
          onOpenChange={() => setShowDeleteAllCharacters(false)}
          title="Delete All Characters"
          description={`Are you sure you want to delete all ${storylineCharacters.length} characters in this storyline? This action cannot be undone.`}
          confirmText="Delete All Characters"
          danger={true}
          onConfirm={handleDeleteAllCharacters}
        />
      )}

      {/* Delete All Categories Confirmation */}
      {showDeleteAllCategories && (
        <ConfirmDialog
          open={!!showDeleteAllCategories}
          onOpenChange={() => setShowDeleteAllCategories(false)}
          title="Delete All Categories"
          description={`Are you sure you want to delete all ${storylineCategories.length} categories in this storyline? This action cannot be undone.`}
          confirmText="Delete All Categories"
          danger={true}
          onConfirm={handleDeleteAllCategories}
        />
      )}
    </div>
  );
}
