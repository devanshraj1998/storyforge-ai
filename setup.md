# StoryForge AI - Setup Guide (Gemini Edition)

## 🚀 Quick Start

Your StoryForge AI application has been successfully created with Google Gemini integration! Here's how to get it running:

## 📋 Prerequisites

1. **Node.js** (version 18 or higher) ✅ Already installed
2. **Firebase Project** - You need to create one
3. **Google Gemini API Key** - You need to get one

## 🔥 Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or select an existing one
3. Enable **Authentication**:
   - Go to Authentication > Sign-in method
   - Enable Email/Password
4. Enable **Firestore Database**:
   - Go to Firestore Database
   - Click "Create database"
   - Choose "Start in test mode" for development
5. Get your config:
   - Go to Project Settings (gear icon) > General
   - Scroll down to "Your apps" section
   - Copy the Firebase config object

## 🤖 Google Gemini Setup

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Sign up or log in with your Google account
3. Click "Get API key" in the top right
4. Create a new API key
5. Copy the key (keep it secure!)

## ⚙️ Environment Configuration

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Edit `.env.local` and add your keys:
   ```env
   # Firebase Configuration
   NEXT_PUBLIC_FIREBASE_API_KEY=your_actual_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
   NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef

   # Google Gemini API Key
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

## 🚀 Run the Application

1. **Development mode:**
   ```bash
   npm run dev
   ```

2. **Production build:**
   ```bash
   npm run build
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## 🎯 What You'll See

- **Homepage**: Beautiful landing page with app introduction
- **Authentication**: Sign up/login system
- **Story Creation**: Form to start new stories
- **AI Collaboration**: "Continue with AI" button powered by Gemini 1.5 Flash
- **Story Management**: View and organize your stories

## 🔧 Customization

- **Styling**: Edit `src/app/globals.css` for custom themes
- **AI Behavior**: Modify prompts in `src/app/api/continue-story/route.ts`
- **Gemini Model**: Change the model from 'gemini-1.5-flash' to other options
- **Features**: Add new components in `src/components/`

## 📱 Features Included

✅ User authentication with Firebase  
✅ Story creation and management  
✅ AI-powered story continuation using Gemini 1.5 Flash  
✅ Responsive design with Tailwind CSS  
✅ TypeScript for type safety  
✅ Modern Next.js 14 App Router  
✅ Dark theme with elegant typography  
✅ Real-time updates  

## 🚨 Troubleshooting

- **Build errors**: Make sure all environment variables are set
- **Firebase errors**: Verify your Firebase config and enable required services
- **AI not working**: Check your Gemini API key and billing status
- **Gemini errors**: Ensure you have access to Gemini 1.5 Flash model

## 🌟 Why Gemini?

- **Fast & Efficient**: Gemini 1.5 Flash is optimized for speed and cost
- **High Quality**: Advanced language model with excellent storytelling capabilities
- **Google Integration**: Seamless integration with Google's AI ecosystem
- **Cost Effective**: Competitive pricing compared to other AI providers

## 🌟 Next Steps

1. Set up your environment variables
2. Run the development server
3. Create your first story!
4. Customize the application as needed

---

**Happy Storytelling with Gemini! 🎭✨🤖**
