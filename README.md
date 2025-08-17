# StoryForge AI - Collaborative Storytelling Platform

A modern web application that enables collaborative storytelling between humans and AI. Users can start stories with their creativity, and AI continues the narrative, creating an engaging collaborative writing experience.

## Features

- **User Authentication**: Secure signup/login system using Firebase Authentication
- **Story Creation**: Start new stories with custom titles and opening paragraphs
- **AI Collaboration**: AI-powered story continuation using Google's Gemini 1.5 Flash
- **Story Management**: View, organize, and manage your story collection
- **Real-time Updates**: Instant updates when AI adds new content
- **Responsive Design**: Beautiful, modern interface that works on all devices
- **Dark Theme**: Immersive writing environment with elegant typography

## Tech Stack

- **Frontend**: Next.js 14 with App Router
- **Styling**: Tailwind CSS
- **Authentication**: Firebase Authentication
- **Database**: Firestore (NoSQL)
- **AI Integration**: Google Gemini 1.5 Flash API
- **Language**: TypeScript
- **Deployment**: Vercel-ready

## Prerequisites

Before running this application, you'll need:

1. **Node.js** (version 18 or higher)
2. **Firebase Project** with Authentication and Firestore enabled
3. **Google Gemini API Key** for AI story generation

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd storyforge-ai
npm install
```

### 2. Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable Authentication (Email/Password)
4. Enable Firestore Database
5. Go to Project Settings > General
6. Copy your Firebase configuration

### 3. Google Gemini API Setup

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Create an account and get your API key
3. Add the API key to your `.env.local` file

### 4. Environment Variables

Create a `.env.local` file in the root directory:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain_here
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id_here
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket_here
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id_here
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id_here

# Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here
```

### 5. Run the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── stories/           # Story management pages
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/             # Reusable components
│   ├── AuthForm.tsx       # Login/signup form
│   ├── Navigation.tsx     # Navigation bar
│   ├── StoryForm.tsx      # Story creation form
│   ├── StoryViewer.tsx    # Story display component
│   └── StoriesList.tsx    # Stories list component
├── contexts/               # React contexts
│   └── AuthContext.tsx    # Authentication context
├── lib/                    # Utility libraries
│   └── firebase.ts        # Firebase configuration
└── types/                  # TypeScript type definitions
    └── index.ts           # Application types
```

## Usage

### Getting Started

1. **Sign Up/Login**: Create an account or sign in to access the platform
2. **Create a Story**: Click "New Story" and write your opening paragraph
3. **AI Collaboration**: Use "Continue with AI" to let AI expand your story
4. **Manage Stories**: View and organize your story collection

### Story Creation Flow

1. User writes the opening paragraph
2. AI generates the next segment using Gemini 1.5 Flash
3. User can continue writing or let AI take over
4. Story grows through human-AI collaboration

## Customization

### Styling
- Modify `src/app/globals.css` for custom styles
- Update Tailwind classes in components
- Change color schemes in the CSS variables

### AI Behavior
- Adjust the AI prompt in `src/app/api/continue-story/route.ts`
- Modify the Gemini model parameters for different AI responses
- Customize the system message for different writing styles

### Features
- Add new story types or categories
- Implement story sharing and collaboration
- Add image generation capabilities
- Include story templates or prompts

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically

### Other Platforms

The application can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- DigitalOcean App Platform
- Heroku

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

For support or questions:
- Create an issue in the repository
- Check the documentation
- Review the code comments

## Future Enhancements

- [ ] Story templates and prompts
- [ ] Multiple AI models support
- [ ] Story sharing and collaboration
- [ ] Image generation integration
- [ ] Audio narration
- [ ] Export to various formats
- [ ] Advanced story analytics
- [ ] Community features

---

Built with ❤️ using Next.js, Firebase, and Google Gemini
