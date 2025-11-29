# Alpha001 - Advanced AI Interface

A modern, fully-featured AI interface built with React, TypeScript, and cutting-edge web technologies. Features chat, image generation, recipe discovery, web search, and voice interaction capabilities.

## ✨ Features

- **🤖 AI Chat**: Intelligent conversations powered by Google Gemini
- **🎨 Image Generation**: Create stunning visuals from text descriptions
- **👨‍🍳 Recipe Discovery**: Find authentic recipes from cuisines worldwide
- **🔍 Web Search**: Real-time information retrieval with source citations
- **🎤 Voice Interface**: Natural voice conversations with speech-to-text and text-to-speech
- **🌊 Modern UI/UX**: Glass morphism design with smooth animations
- **📱 Responsive**: Works perfectly on desktop, tablet, and mobile devices

## 🚀 Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser**:
   Navigate to `http://localhost:5173`

4. **Get your API key**:
   - Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Create a new API key
   - Enter it when prompted in the application

## 🛠️ Development

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Type Checking
```bash
npm run build
```

## 📁 Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # Basic UI components (Button, Input, Card, etc.)
│   ├── tools/           # AI tool components (Chat, Image, Recipe, Search)
│   ├── Header.tsx       # Application header
│   ├── Sidebar.tsx      # Navigation sidebar
│   └── ParticleBackground.tsx
├── pages/               # Main application pages
│   ├── Landing.tsx      # Landing page with 3D elements
│   ├── Dashboard.tsx    # Main dashboard with tools
│   └── AudioInterface.tsx # Voice chat interface
├── lib/                 # Utilities and services
│   ├── gemini.ts        # Google Gemini AI service
│   └── utils.ts         # Helper functions
├── stores/              # State management (Zustand)
│   └── useAppStore.ts   # Global application store
├── types/               # TypeScript type definitions
│   ├── index.ts         # Main type definitions
│   └── speech.d.ts      # Web Speech API types
├── App.tsx              # Main app component with routing
├── main.tsx             # Application entry point
└── index.css            # Global styles
```

## 🎨 UI Components

### Basic Components
- **Button**: Modern button with variants and loading states
- **Input**: Enhanced input with icons and validation
- **Card**: Flexible card component with glass morphism
- **Spinner**: Loading spinner with different sizes
- **Toaster**: Toast notification system

### Tool Components
- **ChatTool**: AI conversation interface with streaming responses
- **ImageTool**: Image generation with preview gallery
- **RecipeTool**: Recipe discovery with detailed instructions
- **SearchTool**: Web search with source citations

## 🔧 Technical Features

### Modern React Patterns
- **TypeScript**: Full type safety throughout the application
- **React 18**: Latest React features including concurrent rendering
- **React Router**: Client-side routing with smooth transitions
- **Framer Motion**: Smooth animations and transitions

### State Management
- **Zustand**: Lightweight state management with persistence
- **Local Storage**: API key and preferences stored securely

### Styling
- **Tailwind CSS**: Utility-first CSS framework
- **Custom Design System**: Consistent colors, spacing, and typography
- **Responsive Design**: Mobile-first responsive design
- **Glass Morphism**: Modern glass-effect UI elements

### AI Integration
- **Google Gemini**: Integrated AI chat and generation capabilities
- **Streaming Responses**: Real-time response streaming for chat
- **Image Generation**: AI-powered image creation
- **Web Search**: AI-enhanced web search with grounding

### Voice Features
- **Speech Recognition**: Real-time speech-to-text conversion
- **Text-to-Speech**: Natural voice output with customizable settings
- **Audio Visualization**: Visual feedback during voice interaction

## 🔒 Security

- **API Key Protection**: Keys stored locally, never transmitted to external servers
- **Input Validation**: All user inputs are validated and sanitized
- **Type Safety**: TypeScript prevents runtime errors

## 📱 Browser Support

- **Chrome/Edge**: Full support including voice features
- **Firefox**: Full support with limited voice features
- **Safari**: Full support with limited voice features
- **Mobile**: Responsive design works on all mobile browsers

## 🚧 Development Notes

### Key Improvements from Previous Version
1. **Separation of Concerns**: Each component has a single responsibility
2. **Type Safety**: Full TypeScript coverage prevents runtime errors
3. **Modern Patterns**: Uses latest React and web standards
4. **Performance**: Optimized bundle size and loading times
5. **Maintainability**: Clear code structure and documentation
6. **User Experience**: Smooth animations and responsive design

### Code Quality
- **ESLint**: Code linting and formatting
- **TypeScript**: Static type checking
- **Component Architecture**: Reusable, composable components
- **Error Boundaries**: Graceful error handling

## 📄 License

This project is licensed under the Apache-2.0 License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Built with ❤️ using React, TypeScript, and Google Gemini AI.
# AIpha001
# AIpha001
