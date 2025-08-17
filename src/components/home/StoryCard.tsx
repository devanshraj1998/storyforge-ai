'use client';

import React, { useState } from 'react';
import { 
  Sparkles, 
  Lock, 
  Unlock, 
  Calendar, 
  MoreHorizontal, 
  Pencil, 
  Trash2, 
  ImagePlus,
  CheckCircle2,
  TriangleAlert
} from 'lucide-react';
import { Story } from '@/types';
import { formatDate, generateGradientFromId } from '@/lib/format';
import IconButton from '@/components/ui/IconButton';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { useRouter } from 'next/navigation';

interface StoryCardProps {
  story: Story;
  onStoryClick?: (story: Story) => void;
  onDeleteStory?: (storyId: string) => void;
}

export default function StoryCard({ story, onStoryClick, onDeleteStory }: StoryCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [editTitle, setEditTitle] = useState(story.title);
  
  const router = useRouter();

  const handleCardClick = () => {
    if (onStoryClick) {
      onStoryClick(story);
    } else {
      router.push(`/story/${story.id}`);
    }
  };

  const handleGenerateCover = async (e: React.MouseEvent) => {
    e.stopPropagation();
    // TODO: Implement cover generation
    console.log('Generate cover for story:', story.id);
  };

  const handleRename = async () => {
    if (editTitle.trim() && editTitle !== story.title) {
      // TODO: Implement rename functionality
      console.log('Rename story to:', editTitle.trim());
    }
    setIsRenaming(false);
  };

  const handleDelete = async () => {
    if (onDeleteStory) {
      onDeleteStory(story.id);
    }
    setShowDeleteDialog(false);
  };

  const handleToggleVisibility = async (e: React.MouseEvent) => {
    e.stopPropagation();
    // TODO: Implement visibility toggle
    console.log('Toggle visibility for story:', story.id);
  };

  const renderCoverImage = () => {
    if (story.coverStatus === 'generating') {
      return (
        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      );
    }

    if (story.coverImageUrl) {
      return (
        <img
          src={story.coverImageUrl}
          alt={`${story.title} cover`}
          className="w-full h-full object-cover"
        />
      );
    }

    // Placeholder with gradient
    const gradient = generateGradientFromId(story.id);
    return (
      <div className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}>
        <ImagePlus className="w-12 h-12 text-white/60" />
      </div>
    );
  };

  return (
    <>
      <div 
        className="group relative bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.15)] hover:shadow-lg transition-all duration-200 cursor-pointer overflow-hidden"
        onClick={handleCardClick}
      >
        {/* Cover Image Area */}
        <div className="relative aspect-[16/9] bg-gray-200 dark:bg-gray-700">
          {renderCoverImage()}
          
          {/* Visibility Pill */}
          <div className="absolute top-3 left-3">
            <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${
              story.visibility === 'private'
                ? 'bg-gray-800/80 text-white'
                : 'bg-green-600/80 text-white'
            }`}>
              {story.visibility === 'private' ? (
                <>
                  <Lock className="w-3 h-3" />
                  <span>Private</span>
                </>
              ) : (
                <>
                  <Unlock className="w-3 h-3" />
                  <span>Public</span>
                </>
              )}
            </div>
          </div>
          
          {/* Gemini Generate Cover Button */}
          <div className="absolute top-3 right-3">
            <IconButton
              icon={story.coverStatus === 'generating' ? CheckCircle2 : Sparkles}
              label="Generate cover with Gemini"
              variant="primary"
              size="sm"
              onClick={handleGenerateCover}
              disabled={story.coverStatus === 'generating'}
              className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            />
          </div>
          
          {/* Delete Button - Direct on card */}
          <div className="absolute top-3 right-16">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowDeleteDialog(true);
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-2 bg-red-600 hover:bg-red-700 rounded-lg text-white"
              title="Delete story"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {/* Card Body */}
        <div className="p-4 space-y-3">
          {/* Title */}
          {isRenaming ? (
            <div className="space-y-2">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={handleRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRename();
                  if (e.key === 'Escape') {
                    setIsRenaming(false);
                    setEditTitle(story.title);
                  }
                }}
                className="w-full px-2 py-1 text-lg font-semibold bg-white/20 border border-white/30 rounded text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>
          ) : (
            <h3 className="text-lg font-semibold text-white line-clamp-2">
              {story.title}
            </h3>
          )}
          
          {/* Summary */}
          {story.summary && (
            <p className="text-white/80 text-sm line-clamp-2">
              {story.summary}
            </p>
          )}
          
          {/* Footer */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2 text-white/60 text-sm">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(story.updatedAt)}</span>
            </div>
            
            {/* Actions Menu */}
            <div className="relative">
              <IconButton
                icon={MoreHorizontal}
                label="More actions"
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="text-white/60 hover:text-white hover:bg-white/10"
              />
              
              {showMenu && (
                <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-10">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsRenaming(true);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                  >
                    <Pencil className="w-4 h-4" />
                    <span>Rename</span>
                  </button>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleVisibility(e);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                  >
                    {story.visibility === 'private' ? (
                      <>
                        <Unlock className="w-4 h-4" />
                        <span>Make Public</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Make Private</span>
                      </>
                    )}
                  </button>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowDeleteDialog(true);
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center space-x-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Story"
        description={`Are you sure you want to delete "${story.title}"? This action cannot be undone.`}
        confirmText="Delete Story"
        danger={true}
        onConfirm={handleDelete}
      />
    </>
  );
}
