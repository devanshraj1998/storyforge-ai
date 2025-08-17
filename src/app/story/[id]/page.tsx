'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuthStore } from '@/lib/authStore';
import { useDashboardStore } from '@/lib/store';
import { ReactFlowProvider } from 'reactflow';
import OverviewCanvas from '@/components/dashboard/OverviewCanvas';
import CharacterManagement from '@/components/dashboard/CharacterManagement';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';

export default function StoryDashboard() {
  const params = useParams();
  const storyId = params.id as string;
  const { user, isLoading: authLoading } = useAuthStore();
  const { 
    syncFromFirebase, 
    setUser, 
    workbooks, 
    storylines, 
    selectedWorkbookId, 
    selectedStorylineId,
    setSelectedWorkbook,
    setSelectedStoryline 
  } = useDashboardStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'workbook' | 'characters'>('workbook');

  // All hooks must be called before any conditional returns
  const handleCreateWithGemini = React.useCallback(() => {
    // This will be handled by the storyline generation feature
    console.log('Create with Gemini clicked');
  }, []);

  const handleNewStory = React.useCallback(() => {
    // This will be handled by the storyline generation feature
    console.log('New Story clicked');
  }, []);

  // Sync dashboard data from Firebase when user is authenticated
  useEffect(() => {
    const syncDashboard = async () => {
      if (user && !authLoading) {
        try {
          console.log('Syncing dashboard data from Firebase for user:', user.uid);
          await syncFromFirebase(user.uid);
          
          // Set user in dashboard store
          setUser({
            id: user.uid,
            name: user.displayName || user.email || 'User',
            email: user.email || ''
          });
          
          setIsLoading(false);
        } catch (error) {
          console.error('Failed to sync dashboard data:', error);
          setIsLoading(false);
        }
      } else if (!user && !authLoading) {
        // User is not authenticated
        setIsLoading(false);
      }
    };

    syncDashboard();
  }, [user, authLoading, syncFromFirebase, setUser]);

  // Authentication redirect
  useEffect(() => {
    if (!authLoading && !user) {
      console.log('User not authenticated, redirecting to home');
      window.location.href = '/home';
    }
  }, [user, authLoading]);

  // Set default workbook if none selected
  useEffect(() => {
    if (workbooks.length > 0 && !selectedWorkbookId) {
      setSelectedWorkbook(workbooks[0].id);
    }
  }, [workbooks, selectedWorkbookId, setSelectedWorkbook]);

  // Set default storyline if none selected
  useEffect(() => {
    if (storylines.length > 0 && !selectedStorylineId && selectedWorkbookId) {
      const workbookStorylines = storylines.filter(s => s.workbookId === selectedWorkbookId);
      if (workbookStorylines.length > 0) {
        setSelectedStoryline(workbookStorylines[0].id);
      }
    }
  }, [selectedWorkbookId, storylines, selectedStorylineId, setSelectedStoryline]);

  // Show loading spinner while syncing
  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading your story dashboard...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated
  if (!user) {
    return null;
  }

  const renderMainContent = () => {
    if (activeTab === 'workbook') {
      if (!selectedWorkbookId) {
        return (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-white/70">
              <h2 className="text-2xl font-bold mb-2">No Workbook Selected</h2>
              <p>Please select a workbook from the sidebar to get started.</p>
            </div>
          </div>
        );
      }

      if (!selectedStorylineId) {
        return (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-white/70">
              <h2 className="text-2xl font-bold mb-2">No Storyline Selected</h2>
              <p>Please select a storyline from the sidebar to start editing.</p>
            </div>
          </div>
        );
      }

      return (
        <ReactFlowProvider>
          <OverviewCanvas />
        </ReactFlowProvider>
      );
    }

    if (activeTab === 'characters') {
      if (!selectedWorkbookId) {
        return (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-white/70">
              <h2 className="text-2xl font-bold mb-2">No Workbook Selected</h2>
              <p>Please select a workbook from the sidebar to manage characters.</p>
            </div>
          </div>
        );
      }

      if (!selectedStorylineId) {
        return (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-white/70">
              <h2 className="text-2xl font-bold mb-2">No Storyline Selected</h2>
              <p>Please select a storyline from the sidebar to manage characters.</p>
            </div>
          </div>
        );
      }

      return <CharacterManagement storylineId={selectedStorylineId} />;
    }

    return null;
  };

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex flex-col">
      {/* Topbar */}
      <Topbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar 
          activeTab={activeTab} 
          onTabChange={setActiveTab}
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden">
          {renderMainContent()}
        </div>
      </div>
    </div>
  );
}
