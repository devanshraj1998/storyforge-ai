'use client';

import React, { useState } from 'react';
import { X, Wand2, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useDashboardStore } from '@/lib/store';

interface StoryGenerationModalProps {
  isOpen: boolean;
  onClose: () => void;
  storylineId: string;
  storylineName: string;
}

export default function StoryGenerationModal({ 
  isOpen, 
  onClose, 
  storylineId, 
  storylineName 
}: StoryGenerationModalProps) {
  const { generateStoryNodesWithAI } = useDashboardStore();
  
  const [storySynopsis, setStorySynopsis] = useState('');
  const [nodeCount, setNodeCount] = useState(6);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<'idle' | 'generating' | 'success' | 'error'>('idle');
  const [generationMessage, setGenerationMessage] = useState('');
  const [progressStep, setProgressStep] = useState<string>('');

  const progressSteps = [
    'Analyzing your story idea...',
    'Creating story structure...',
    'Generating plot points...',
    'Developing story nodes...',
    'Finalizing narrative flow...',
    'Almost done...'
  ];

  const simulateProgress = () => {
    let currentStep = 0;
    const progressInterval = setInterval(() => {
      if (currentStep < progressSteps.length) {
        setProgressStep(progressSteps[currentStep]);
        currentStep++;
      } else {
        clearInterval(progressInterval);
      }
    }, 1500);
    
    return progressInterval;
  };

  const handleGenerate = async () => {
    if (!storySynopsis.trim()) {
      setGenerationMessage('Please enter a story synopsis');
      return;
    }

    if (nodeCount < 3 || nodeCount > 15) {
      setGenerationMessage('Please select between 3 and 15 story nodes');
      return;
    }

    try {
      setIsGenerating(true);
      setGenerationStatus('generating');
      setGenerationMessage('');
      
      // Start progress simulation
      const progressInterval = simulateProgress();
      
      // Call the AI generation function with custom node count
      await generateStoryNodesWithAI(storylineId, storySynopsis.trim(), nodeCount);
      
      // Clear progress interval and show success
      clearInterval(progressInterval);
      setGenerationStatus('success');
      setProgressStep('Generation complete!');
      setGenerationMessage(`Successfully generated ${nodeCount} story nodes for your storyline!`);
      
      // Reset form
      setStorySynopsis('');
      setNodeCount(6);
      
      // Auto-close after success
      setTimeout(() => {
        onClose();
        setGenerationStatus('idle');
        setProgressStep('');
        setGenerationMessage('');
      }, 2000);
      
    } catch (error) {
      console.error('Failed to generate story nodes:', error);
      
      setGenerationStatus('error');
      setProgressStep('Generation failed');
      
      let errorMessage = 'Failed to generate story nodes';
      if (error instanceof Error) {
        if (error.message.includes('API key')) {
          errorMessage = 'Gemini API key not configured. Please check the setup guide.';
        } else if (error.message.includes('Failed to generate story nodes')) {
          errorMessage = 'AI generation failed. Please try again or check your internet connection.';
        } else {
          errorMessage = error.message;
        }
      }
      
      setGenerationMessage(errorMessage);
      
      // Reset status after a delay
      setTimeout(() => {
        setGenerationStatus('idle');
        setProgressStep('');
        setGenerationMessage('');
      }, 5000);
      
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClose = () => {
    if (!isGenerating) {
      onClose();
      setStorySynopsis('');
      setGenerationStatus('idle');
      setProgressStep('');
      setGenerationMessage('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
      `}</style>
      <div className="bg-white/80 backdrop-blur-md border border-white/20 rounded-xl p-6 w-full max-w-2xl mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Wand2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">AI Story Generator</h2>
              <p className="text-gray-600 text-sm">Create story nodes for: <span className="text-blue-600 font-medium">{storylineName}</span></p>
              <p className="text-gray-500 text-xs mt-1">Powered by Gemini AI</p>
            </div>
          </div>
          
          <button
            onClick={handleClose}
            disabled={isGenerating}
            className="text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50 p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Generation Status */}
        {generationStatus !== 'idle' && (
          <div className="mb-6 p-4 rounded-lg border border-gray-200 bg-gray-50">
            <div className="flex items-center space-x-3 mb-3">
              {generationStatus === 'generating' && (
                <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
              )}
              {generationStatus === 'success' && (
                <CheckCircle className="w-5 h-5 text-green-500" />
              )}
              {generationStatus === 'error' && (
                <AlertCircle className="w-5 h-5 text-red-500" />
              )}
              
              <h3 className="text-lg font-medium text-gray-800">
                {generationStatus === 'generating' && 'Generating Story Nodes...'}
                {generationStatus === 'success' && 'Generation Complete!'}
                {generationStatus === 'error' && 'Generation Failed'}
              </h3>
            </div>
            
            {progressStep && (
              <p className="text-gray-700 mb-2">{progressStep}</p>
            )}
            
            {generationMessage && (
              <p className={`text-sm ${
                generationStatus === 'success' ? 'text-green-600' : 
                generationStatus === 'error' ? 'text-red-600' : 
                'text-gray-600'
              }`}>
                {generationMessage}
              </p>
            )}
            
            {generationStatus === 'generating' && (
              <div className="mt-3">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full animate-pulse"></div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Story Input Form */}
        <div className="space-y-6">
          {/* Node Count Selection */}
          <div>
            <label htmlFor="nodeCount" className="block text-gray-800 font-medium mb-3">
              Number of Story Nodes
            </label>
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <input
                  type="range"
                  id="nodeCount"
                  min="3"
                  max="15"
                  value={nodeCount}
                  onChange={(e) => setNodeCount(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  disabled={isGenerating}
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>3</span>
                  <span>15</span>
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-2 rounded-lg">
                  {nodeCount}
                </div>
                <div className="text-xs text-gray-500 mt-1">nodes</div>
              </div>
            </div>
            <p className="text-gray-600 text-sm mt-2">
              Choose how many story nodes you want to generate. More nodes create a more detailed story structure.
            </p>
          </div>

          {/* Story Synopsis Input */}
          <div>
            <label htmlFor="storySynopsis" className="block text-gray-800 font-medium mb-3">
              Story Synopsis
            </label>
            <textarea
              id="storySynopsis"
              value={storySynopsis}
              onChange={(e) => setStorySynopsis(e.target.value)}
              placeholder="Describe your story idea, plot, or concept. For example: 'A detective investigates a mysterious disappearance in a small town, uncovering dark secrets that threaten the entire community.'"
              className="w-full h-32 px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              disabled={isGenerating}
            />
            <p className="text-gray-600 text-sm mt-2">
              Be as detailed as possible. The AI will generate {nodeCount} story nodes based on your input.
            </p>
          </div>

          {/* Generation Tips */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="text-blue-700 font-medium mb-2">💡 Tips for Better Results</h4>
            <ul className="text-blue-600 text-sm space-y-1">
              <li>• Include main characters and their motivations</li>
              <li>• Describe the setting and atmosphere</li>
              <li>• Mention key plot points or conflicts</li>
              <li>• Specify the tone (mysterious, adventurous, romantic, etc.)</li>
              <li>• Include any specific themes or messages you want to convey</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-4">
            <button
              onClick={handleClose}
              disabled={isGenerating}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !storySynopsis.trim()}
              className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>Generate Story</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
