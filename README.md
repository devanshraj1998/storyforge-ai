# 🚀 StoryForge AI

**AI-Powered Story Creation and Management Platform**

StoryForge AI is a comprehensive web application that helps writers, creators, and storytellers build, organize, and publish compelling narratives using artificial intelligence. Create interconnected story nodes, generate characters, and craft engaging stories with the power of Google Gemini AI.

## ✨ Features

### 🎭 **Story Management**
- **Workbook Organization**: Organize stories into workbooks and storylines
- **Node-Based Editing**: Create interconnected story nodes with visual flow
- **Real-time Collaboration**: Work on stories with seamless real-time updates
- **Version Control**: Track changes and maintain story history

### 🤖 **AI-Powered Generation**
- **Character Generation**: AI creates characters based on your story context
- **Story Continuation**: Generate story branches and continuations
- **Scene Generation**: AI-powered scene creation with custom prompts
- **Story Publishing**: Transform nodes into coherent, publishable stories

### 🎨 **Advanced Features**
- **Video Scene Generation**: Create video prompts for story scenes
- **Character Management**: Organize characters with categories and relationships
- **Full-Screen Story Viewer**: Read published stories in article-like format
- **Responsive Design**: Modern UI that works on all devices

### 🔧 **Technical Features**
- **Next.js 15**: Built with the latest React framework
- **Firebase Integration**: Real-time database and authentication
- **Google Gemini AI**: Advanced AI for content generation
- **TypeScript**: Type-safe development experience
- **Tailwind CSS**: Modern, utility-first styling

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Google Gemini API key
- Firebase project (optional, for full functionality)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/storyforge-ai.git
   cd storyforge-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Add your API keys:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   FIREBASE_API_KEY=your_firebase_api_key_here
   FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   FIREBASE_PROJECT_ID=your_project_id
   FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   FIREBASE_APP_ID=your_app_id
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📖 Usage

### Creating Your First Story

1. **Sign up/Login**: Create an account or sign in
2. **Create Workbook**: Start with a new workbook for your project
3. **Add Storyline**: Create a storyline within your workbook
4. **Create Nodes**: Add story nodes with your content
5. **Connect Nodes**: Link nodes to create story flow
6. **Generate Characters**: Use AI to create characters from your story
7. **Publish Story**: Transform your nodes into a coherent narrative

### AI Features

- **Character Generation**: Click "Generate Characters" to create AI-powered characters
- **Story Continuation**: Use the lightning bolt icon to continue scenes
- **Custom Prompts**: Apply custom AI prompts to any story node
- **Story Publishing**: Use the publish button to create complete stories

## 🏗️ Architecture

### Frontend
- **Next.js 15**: App Router with React 19
- **TypeScript**: Full type safety
- **Tailwind CSS**: Utility-first styling
- **Zustand**: State management
- **React Flow**: Node-based story editor

### Backend
- **Next.js API Routes**: Serverless API endpoints
- **Google Gemini AI**: Content generation
- **Firebase**: Authentication and database
- **Replicate**: Image generation (optional)

### Data Flow
```
Story Nodes → AI Analysis → Character Generation → Story Publishing
     ↓              ↓              ↓              ↓
  Firebase ←→ Gemini API ←→ Context Processing ←→ Final Output
```

## 🔑 API Endpoints

### Character Generation
- `POST /api/gemini/characters` - Generate characters from story context

### Story Generation
- `POST /api/gemini/story` - Generate story continuations
- `POST /api/gemini/scene` - Create new scenes
- `POST /api/gemini/publish-story` - Publish complete stories

### AI Features
- `POST /api/gemini/branches` - Generate story branches
- `POST /api/gemini/regenerate-node` - Regenerate node content

## 🎯 Roadmap

### Phase 1 ✅ (Completed)
- [x] Basic story node creation
- [x] Character generation with AI
- [x] Story publishing system
- [x] Firebase integration

### Phase 2 🚧 (In Progress)
- [ ] Advanced AI story analysis
- [ ] Collaborative editing features
- [ ] Export to multiple formats
- [ ] Advanced character relationships

### Phase 3 📋 (Planned)
- [ ] Multi-language support
- [ ] Advanced AI models integration
- [ ] Mobile app development
- [ ] Community features

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Google Gemini AI** for powerful content generation
- **Next.js Team** for the amazing framework
- **Firebase** for backend services
- **Open Source Community** for inspiration and tools

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/storyforge-ai/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/storyforge-ai/discussions)
- **Email**: your-email@example.com

---

**Built with ❤️ by the StoryForge AI Team**

*Transform your ideas into compelling stories with the power of AI*
