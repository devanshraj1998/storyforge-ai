'use client';

import React, { useState } from 'react';
import { Loader2, Play, ChevronDown, ChevronUp } from 'lucide-react';
import { PanelNode } from '@/types';
import { useDashboardStore } from '@/lib/store';
import { useToast } from '@/components/ui/Toast';

interface CustomPromptPanelProps {
  node: PanelNode;
  onClose: () => void;
}

export default function CustomPromptPanel({ node, onClose }: CustomPromptPanelProps) {
  const [prompt, setPrompt] = useState('');
  const [styleNotes, setStyleNotes] = useState('');
  const [tokenTarget, setTokenTarget] = useState(200);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showContext, setShowContext] = useState(false);
  
  const { applyCustomPrompt } = useDashboardStore();
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      await applyCustomPrompt(node.id, prompt.trim());
      showToast('Scene continued successfully!', 'success');
      onClose();
    } catch (error) {
      console.error('Failed to apply custom prompt:', error);
      showToast('Failed to continue scene. Please try again.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const recentContext = node.text.slice(-400);
  const contextSummary = recentContext.length < node.text.length 
    ? `...${recentContext}` 
    : recentContext;

  return (
    <div className="space-y-4">
      {/* Context Summary - Collapsible */}
      <div className="bg-gray-50 rounded-lg p-3">
        <button
          onClick={() => setShowContext(!showContext)}
          className="flex items-center justify-between w-full text-left"
        >
          <h4 className="text-sm font-medium text-gray-700">Recent Context</h4>
          {showContext ? (
            <ChevronUp className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          )}
        </button>
        {showContext && (
          <p className="text-sm text-gray-600 leading-relaxed mt-2">
            {contextSummary}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Custom Prompt */}
        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
            Custom Prompt
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe how you want the scene to continue..."
            rows={3}
            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            disabled={isGenerating}
            required
          />
        </div>

        {/* Style Notes */}
        <div>
          <label htmlFor="styleNotes" className="block text-sm font-medium text-gray-700 mb-2">
            Style Notes (Optional)
          </label>
          <input
            id="styleNotes"
            type="text"
            value={styleNotes}
            onChange={(e) => setStyleNotes(e.target.value)}
            placeholder="e.g., dark tone, fast-paced, emotional..."
            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            disabled={isGenerating}
          />
        </div>

        {/* Token Target */}
        <div>
          <label htmlFor="tokenTarget" className="block text-sm font-medium text-gray-700 mb-2">
            Tokens Target: {tokenTarget}
          </label>
          <input
            id="tokenTarget"
            type="range"
            min="100"
            max="350"
            step="25"
            value={tokenTarget}
            onChange={(e) => setTokenTarget(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            disabled={isGenerating}
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>100</span>
            <span>175</span>
            <span>250</span>
            <span>350</span>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={!prompt.trim() || isGenerating}
            className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white rounded-lg font-medium hover:translate-y-[-1px] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Run</span>
              </>
            )}
          </button>
        </div>
      </form>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: linear-gradient(to right, #6366f1, #a855f7);
          cursor: pointer;
        }
        
        .slider::-moz-range-thumb {
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: linear-gradient(to right, #6366f1, #a855f7);
          cursor: pointer;
          border: none;
        }
      `}</style>
    </div>
  );
}
