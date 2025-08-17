'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Video, Loader2, CheckCircle, AlertCircle, Play, Settings, Camera, Palette, Music, Zap } from 'lucide-react';
import { PanelNode } from '@/types';

interface VideoSceneModalProps {
  node: PanelNode;
  onClose: () => void;
}

interface SceneParameters {
  mood: string;
  setting: string;
  timeOfDay: string;
  weather: string;
  lighting: string;
  cameraStyle: string;
  colorGrading: string;
  soundDesign: string;
  specialEffects: string;
  duration: number;
}

const defaultParameters: SceneParameters = {
  mood: 'mysterious',
  setting: 'urban',
  timeOfDay: 'night',
  weather: 'clear',
  lighting: 'dramatic',
  cameraStyle: 'cinematic',
  colorGrading: 'cool',
  soundDesign: 'atmospheric',
  specialEffects: 'minimal',
  duration: 15
};

const parameterOptions = {
  mood: ['mysterious', 'romantic', 'action-packed', 'melancholic', 'uplifting', 'tension-filled', 'peaceful', 'energetic'],
  setting: ['urban', 'rural', 'indoor', 'outdoor', 'fantasy', 'sci-fi', 'historical', 'modern', 'abandoned', 'luxurious'],
  timeOfDay: ['dawn', 'morning', 'afternoon', 'dusk', 'night', 'midnight'],
  weather: ['clear', 'cloudy', 'rainy', 'stormy', 'foggy', 'snowy', 'windy'],
  lighting: ['natural', 'dramatic', 'soft', 'harsh', 'warm', 'cool', 'neon', 'candlelit'],
  cameraStyle: ['cinematic', 'documentary', 'handheld', 'steady', 'drone', 'tracking', 'static'],
  colorGrading: ['warm', 'cool', 'desaturated', 'vibrant', 'monochrome', 'vintage', 'modern'],
  soundDesign: ['atmospheric', 'minimal', 'orchestral', 'electronic', 'natural', 'industrial', 'ethereal'],
  specialEffects: ['minimal', 'practical', 'digital', 'practical+digital', 'none']
};

export default function VideoSceneModal({ node, onClose }: VideoSceneModalProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<'idle' | 'generating' | 'success' | 'error'>('idle');
  const [generationMessage, setGenerationMessage] = useState('');
  const [sceneDescription, setSceneDescription] = useState('');
  const [videoPrompt, setVideoPrompt] = useState('');
  const [mounted, setMounted] = useState(false);
  const [showParameters, setShowParameters] = useState(false);
  const [parameters, setParameters] = useState<SceneParameters>(defaultParameters);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const updateParameter = (key: keyof SceneParameters, value: string | number) => {
    setParameters(prev => ({ ...prev, [key]: value }));
  };

  const generateSceneDescription = async () => {
    if (!node.title && !node.text) {
      setGenerationMessage('Please add some content to the node before generating a scene description');
      return;
    }

    try {
      setIsGenerating(true);
      setGenerationStatus('generating');
      setGenerationMessage('Analyzing story content and generating cinematic scene description...');
      
      // Create a comprehensive prompt with all parameters
      const prompt = `Create a detailed cinematic scene description for this story node with the following specifications:

Story Node: "${node.title || 'Untitled'}"
Content: "${node.text || 'No content'}"
Order: #${node.order}

SCENE PARAMETERS:
- Mood: ${parameters.mood}
- Setting: ${parameters.setting}
- Time of Day: ${parameters.timeOfDay}
- Weather: ${parameters.weather}
- Lighting: ${parameters.lighting}
- Camera Style: ${parameters.cameraStyle}
- Color Grading: ${parameters.colorGrading}
- Sound Design: ${parameters.soundDesign}
- Special Effects: ${parameters.specialEffects}
- Duration: ${parameters.duration} seconds

Please generate:

1. **Detailed Scene Description** (3-4 paragraphs):
   - Visual setting and atmosphere based on the parameters
   - Character positioning and movements
   - Lighting setup and mood
   - Key visual elements and composition
   - Weather and environmental effects

2. **Video Generation Prompt** (for AI video tools):
   - Duration: ${parameters.duration} seconds
   - Style: ${parameters.cameraStyle}, ${parameters.mood}
   - Camera angles and movements: ${parameters.cameraStyle}
   - Lighting: ${parameters.lighting}
   - Color grading: ${parameters.colorGrading}
   - Sound design: ${parameters.soundDesign}
   - Special effects: ${parameters.specialEffects}

3. **Technical Specifications**:
   - Camera settings recommendations
   - Lighting setup details
   - Color palette suggestions
   - Sound design elements
   - Post-production notes

Make it cinematic, engaging, and suitable for video production. Focus on creating a compelling visual narrative that matches the specified parameters.`;

      const response = await fetch('/api/gemini/scene', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nodeId: node.id,
          storyContent: `${node.title || 'Untitled'}: ${node.text || 'No content'}`,
          nodeOrder: node.order,
          prompt: prompt
        }),
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      const fullResponse = data.sceneDescription;
      
      // Clean up markdown formatting - remove # symbols and clean up the text
      const cleanResponse = fullResponse
        .replace(/^#+\s*/gm, '') // Remove markdown headers (# ## ### etc.)
        .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markdown (**text** -> text)
        .replace(/\*(.*?)\*/g, '$1') // Remove italic markdown (*text* -> text)
        .replace(/`(.*?)`/g, '$1') // Remove code markdown (`text` -> text)
        .trim();
      
      setSceneDescription(cleanResponse);
      setVideoPrompt(cleanResponse);
      
      setGenerationStatus('success');
      setGenerationMessage('Scene description generated successfully!');
      
    } catch (error) {
      console.error('Failed to generate scene description:', error);
      setGenerationStatus('error');
      setGenerationMessage(error instanceof Error ? error.message : 'Failed to generate scene description');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClose = () => {
    if (!isGenerating) {
      onClose();
      setSceneDescription('');
      setVideoPrompt('');
      setGenerationStatus('idle');
      setGenerationMessage('');
    }
  };

  const modalContent = (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[99999] p-4">
      {/* 16:9 Aspect Ratio Container */}
      <div className="relative w-full max-w-7xl aspect-video bg-gray-900 border border-gray-600 rounded-2xl shadow-2xl overflow-hidden">
        {/* Content Container */}
        <div className="absolute inset-0 p-8 overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                <Video className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Video Scene Generator</h2>
                <p className="text-white/70 text-sm">Create cinematic scene descriptions for: <span className="text-purple-300 font-medium">{node.title || 'Untitled Node'}</span></p>
                <p className="text-white/50 text-xs mt-1">Powered by Gemini AI</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowParameters(!showParameters)}
                className={`p-2 rounded-lg transition-colors ${
                  showParameters 
                    ? 'bg-purple-600 text-white' 
                    : 'bg-gray-700/80 text-gray-300 hover:bg-gray-600/80'
                }`}
                title="Scene Parameters"
              >
                <Settings className="w-5 h-5" />
              </button>
              
              <button
                onClick={handleClose}
                disabled={isGenerating}
                className="text-white/70 hover:text-white transition-colors disabled:opacity-50 p-2 hover:bg-white/10 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Scene Parameters Panel */}
          {showParameters && (
            <div className="mb-6 p-6 bg-gray-800/60 border border-gray-600 rounded-lg">
              <h3 className="text-lg font-medium text-white mb-4 flex items-center space-x-2">
                <Settings className="w-5 h-5 text-purple-400" />
                <span>Scene Parameters</span>
              </h3>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {/* Mood */}
                <div>
                  <label className="block text-xs text-white/70 mb-2">Mood</label>
                  <select
                    value={parameters.mood}
                    onChange={(e) => updateParameter('mood', e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {parameterOptions.mood.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                {/* Setting */}
                <div>
                  <label className="block text-xs text-white/70 mb-2">Setting</label>
                  <select
                    value={parameters.setting}
                    onChange={(e) => updateParameter('setting', e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {parameterOptions.setting.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                {/* Time of Day */}
                <div>
                  <label className="block text-xs text-white/70 mb-2">Time</label>
                  <select
                    value={parameters.timeOfDay}
                    onChange={(e) => updateParameter('timeOfDay', e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {parameterOptions.timeOfDay.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                {/* Weather */}
                <div>
                  <label className="block text-xs text-white/70 mb-2">Weather</label>
                  <select
                    value={parameters.weather}
                    onChange={(e) => updateParameter('weather', e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {parameterOptions.weather.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                {/* Lighting */}
                <div>
                  <label className="block text-xs text-white/70 mb-2">Lighting</label>
                  <select
                    value={parameters.lighting}
                    onChange={(e) => updateParameter('lighting', e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {parameterOptions.lighting.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                {/* Camera Style */}
                <div>
                  <label className="block text-xs text-white/70 mb-2">Camera</label>
                  <select
                    value={parameters.cameraStyle}
                    onChange={(e) => updateParameter('cameraStyle', e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {parameterOptions.cameraStyle.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                {/* Color Grading */}
                <div>
                  <label className="block text-xs text-white/70 mb-2">Color</label>
                  <select
                    value={parameters.colorGrading}
                    onChange={(e) => updateParameter('colorGrading', e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {parameterOptions.colorGrading.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                {/* Sound Design */}
                <div>
                  <label className="block text-xs text-white/70 mb-2">Sound</label>
                  <select
                    value={parameters.soundDesign}
                    onChange={(e) => updateParameter('soundDesign', e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {parameterOptions.soundDesign.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                {/* Special Effects */}
                <div>
                  <label className="block text-xs text-white/70 mb-2">Effects</label>
                  <select
                    value={parameters.specialEffects}
                    onChange={(e) => updateParameter('specialEffects', e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {parameterOptions.specialEffects.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                {/* Duration */}
                <div>
                  <label className="block text-xs text-white/70 mb-2">Duration (sec)</label>
                  <input
                    type="number"
                    min="5"
                    max="60"
                    value={parameters.duration}
                    onChange={(e) => updateParameter('duration', parseInt(e.target.value))}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Generation Status */}
          {generationStatus !== 'idle' && (
            <div className="mb-6 p-4 rounded-lg border border-gray-600 bg-gray-800/80">
              <div className="flex items-center space-x-3 mb-3">
                {generationStatus === 'generating' && (
                  <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />
                )}
                {generationStatus === 'success' && (
                  <CheckCircle className="w-5 h-5 text-green-400" />
                )}
                {generationStatus === 'error' && (
                  <AlertCircle className="w-5 h-5 text-red-400" />
                )}
                
                <h3 className="text-lg font-medium text-white">
                  {generationStatus === 'generating' && 'Generating Scene Description...'}
                  {generationStatus === 'success' && 'Generation Complete!'}
                  {generationStatus === 'error' && 'Generation Failed'}
                </h3>
              </div>
              
              {generationMessage && (
                <p className={`text-sm ${
                  generationStatus === 'success' ? 'text-green-300' : 
                  generationStatus === 'error' ? 'text-red-300' : 
                  'text-white/90'
                }`}>
                  {generationMessage}
                </p>
              )}
              
              {generationStatus === 'generating' && (
                <div className="mt-3">
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full animate-pulse"></div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Content */}
          <div className="space-y-6">
            {/* Generate Button */}
            {generationStatus === 'idle' && (
              <div className="text-center py-12 bg-gray-800/60 rounded-lg border border-gray-600">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Play className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-4">
                  Generate Cinematic Scene Description
                </h3>
                <p className="text-gray-300 mb-8 text-base">
                  Transform your story node into a detailed cinematic scene with professional videography parameters.
                </p>
                <button
                  onClick={generateSceneDescription}
                  disabled={isGenerating}
                  className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium rounded-lg transition-all duration-200 hover:shadow-lg disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Video className="w-4 h-4 mr-2" />
                      Generate Scene
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Scene Description */}
            {sceneDescription && (
              <div>
                <h3 className="text-lg font-medium text-white mb-3 flex items-center space-x-2">
                  <Camera className="w-5 h-5 text-purple-400" />
                  <span>Scene Description</span>
                </h3>
                <div className="p-6 bg-gray-800/80 border border-gray-600 rounded-lg">
                  <div className="text-white/95 leading-relaxed text-base whitespace-pre-wrap">
                    {sceneDescription}
                  </div>
                </div>
              </div>
            )}

            {/* Video Prompt */}
            {videoPrompt && (
              <div>
                <h3 className="text-lg font-medium text-white mb-3 flex items-center space-x-2">
                  <Play className="w-5 h-5 text-pink-400" />
                  <span>Video Generation Prompt</span>
                </h3>
                <div className="p-6 bg-gray-800/80 border border-gray-600 rounded-lg">
                  <div className="text-white/95 leading-relaxed text-base whitespace-pre-wrap">
                    {videoPrompt}
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {generationStatus === 'success' && (
              <div className="flex items-center justify-end space-x-3 pt-4">
                <button
                  onClick={handleClose}
                  className="px-4 py-2 text-white/70 hover:text-white transition-colors"
                >
                  Close
                </button>
                
                <button
                  onClick={generateSceneDescription}
                  className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg font-medium hover:from-purple-600 hover:to-pink-700 transition-all duration-200 flex items-center space-x-2"
                >
                  <Video className="w-4 h-4" />
                  <span>Generate New Scene</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // Use React Portal to render at document body level
  if (!mounted) return null;
  
  return createPortal(modalContent, document.body);
}
