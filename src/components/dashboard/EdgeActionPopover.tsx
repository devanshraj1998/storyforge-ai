'use client';

import React from 'react';
import { Wand2 } from 'lucide-react';
import { useDashboardStore } from '@/lib/store';
import IconButton from '@/components/ui/IconButton';

interface EdgeActionPopoverProps {
  visible: boolean;
  x: number;
  y: number;
  fromNodeId: string | null;
  onClose: () => void;
}

export default function EdgeActionPopover({ visible, x, y, fromNodeId, onClose }: EdgeActionPopoverProps) {
  const { createNodeWithGemini } = useDashboardStore();

  if (!visible || !fromNodeId) return null;

  const handleCreateWithGemini = async () => {
    await createNodeWithGemini(fromNodeId, 'Continue the story from this point');
    onClose();
  };

  return (
    <div
      className="fixed z-50"
      style={{
        left: x,
        top: y,
        transform: 'translate(-50%, -100%)'
      }}
    >
      <div className="bg-white/95 backdrop-blur-md border border-white/30 rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.2)] p-3">
        <IconButton
          icon={Wand2}
          label="Create with Gemini"
          variant="primary"
          size="lg"
          onClick={handleCreateWithGemini}
          className="px-6 py-3 text-base font-medium"
        />
      </div>
      
      {/* Arrow pointing down */}
      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/95"></div>
    </div>
  );
}
