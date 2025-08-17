'use client';

import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import AuthForm from '@/components/AuthForm';

export default function AuthPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push('/stories');
    }
  }, [user, router]);

  if (user) {
    return null;
  }

  return (
    <div 
      className="min-h-screen relative flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('/gemini-background.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Main content */}
      <div className="relative z-10 w-full max-w-md">
        {/* Logo/Brand Box */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl mb-4 shadow-lg float">
            <span className="text-2xl font-bold text-white">S</span>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl px-6 py-4 border border-white/20 shadow-lg inline-block">
            <h1 className="text-4xl font-bold text-white mb-2" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.5)' }}>
              StoryForge AI
            </h1>
            <p className="text-gray-200 text-lg">
              Where Stories Come to Life
            </p>
          </div>
        </div>

        {/* Auth Card */}
        <div className="glass rounded-3xl p-8 shadow-2xl border border-white/20 max-w-md mx-auto">
          <div className="text-center mb-6">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-6 py-4 border border-white/30 shadow-lg mb-4">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                {mode === 'signin' ? 'Welcome Back!' : 'Join the Adventure'}
              </h2>
              <p className="text-gray-600">
                {mode === 'signin'
                  ? 'Sign in to continue your storytelling journey'
                  : 'Create an account to start your first story'
                }
              </p>
            </div>
          </div>

          <AuthForm mode={mode} />

          {/* Toggle Mode */}
          <div className="text-center mt-6">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 border border-white/30 shadow-md inline-block">
              <button
                onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
                className="text-indigo-600 hover:text-indigo-700 font-medium transition-colors duration-200 hover:underline"
              >
                {mode === 'signin'
                  ? "Don't have an account? Sign up"
                  : 'Already have an account? Sign in'
                }
              </button>
            </div>
          </div>
        </div>

        {/* Footer Box */}
        <div className="text-center mt-8">
          <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-2 border border-white/20 shadow-lg inline-block">
            <p className="text-gray-300 text-sm">
              Powered by AI • Built with ❤️
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
