import React, { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Text, Float, Environment } from '@react-three/drei'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card, CardContent } from '../components/ui/Card'
import { useAppStore } from '../stores/useAppStore'
import { validateApiKey } from '../lib/utils'
import { Sparkles, Zap, Brain, Mic, Image, ChefHat, Search } from 'lucide-react'

function FloatingCube() {
  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#3b82f6" transparent opacity={0.8} />
      </mesh>
    </Float>
  )
}

function Scene3D() {
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
      <Suspense fallback={null}>
        <Environment preset="night" />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        
        <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
          <Text
            fontSize={1.5}
            color="#60a5fa"
            anchorX="center"
            anchorY="middle"
            font="/fonts/inter-bold.woff2"
          >
            Alpha001
          </Text>
        </Float>
        
        <group position={[-3, 0, 0]}>
          <FloatingCube />
        </group>
        <group position={[3, 0, 0]}>
          <FloatingCube />
        </group>
        <group position={[0, 2, -2]}>
          <FloatingCube />
        </group>
        
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 2.5}
          maxPolarAngle={Math.PI / 1.8}
          autoRotate
          autoRotateSpeed={0.5}
        />
      </Suspense>
    </Canvas>
  )
}

function ApiKeyModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [apiKey, setApiKey] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setUser, addToast } = useAppStore()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (!validateApiKey(apiKey)) {
      setError('Please enter a valid Gemini API key')
      setLoading(false)
      return
    }

    try {
      // Store user with API key
      setUser({ name: 'User', apiKey })
      addToast({
        type: 'success',
        title: 'API Key Saved',
        description: 'You can now access all AI features'
      })
      navigate('/dashboard')
    } catch (err) {
      setError('Failed to save API key. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-md mx-4"
      >
        <Card glass className="p-6 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-400/30">
          <CardContent>
            <div className="text-center mb-6">
              <div className="relative">
                <Sparkles className="w-12 h-12 mx-auto mb-4 text-cyan-400 animate-pulse" />
                <div className="absolute inset-0 w-12 h-12 mx-auto bg-cyan-400/20 rounded-full blur-xl animate-pulse"></div>
              </div>
              <h2 className="text-2xl font-bold mb-2">
                <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  Enter Your API Key
                </span>
              </h2>
              <p className="text-gray-200/90">
                Please provide your Gemini API key to access all features
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="password"
                placeholder="Enter your Gemini API key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                error={error}
                className="text-center"
              />

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={onClose}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  loading={loading}
                  disabled={!apiKey.trim()}
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                >
                  Continue
                </Button>
              </div>
            </form>

            <div className="mt-6 pt-4 border-t border-white/20">
              <p className="text-sm text-gray-400 text-center">
                Get your API key from{' '}
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-400 hover:text-brand-300 underline"
                >
                  Google AI Studio
                </a>
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}

export function Landing() {
  const [showApiModal, setShowApiModal] = useState(false)
  const { user } = useAppStore()
  const navigate = useNavigate()

  const handleGetStarted = () => {
    if (user?.apiKey) {
      navigate('/dashboard')
    } else {
      setShowApiModal(true)
    }
  }

  const features = [
    {
      icon: Brain,
      title: 'AI Chat',
      description: 'Intelligent conversations with advanced AI'
    },
    {
      icon: Image,
      title: 'Image Generation',
      description: 'Create stunning visuals from text descriptions'
    },
    {
      icon: ChefHat,
      title: 'Recipe Discovery',
      description: 'Find recipes from cuisines around the world'
    },
    {
      icon: Search,
      title: 'Web Search',
      description: 'Get real-time information from the web'
    },
    {
      icon: Mic,
      title: 'Voice Interface',
      description: 'Natural voice conversations with AI'
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Optimized for speed and performance'
    }
  ]

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="flex-1 relative">
        {/* 3D Scene is now replaced by the enhanced AI background */}
        
        <div className="relative z-10 h-full flex items-center justify-center p-8">
          <div className="text-center max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-5xl md:text-7xl font-bold mb-6">
                <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent animate-pulse">Alpha001</span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-200/90 mb-8 max-w-2xl mx-auto backdrop-blur-sm">
                The future of AI interaction. Chat, create, discover, and explore
                with cutting-edge artificial intelligence.
              </p>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Button
                  size="lg"
                  onClick={handleGetStarted}
                  className="px-8 py-4 text-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-cyan-500/25 shadow-lg hover:shadow-cyan-500/40 hover:shadow-xl transition-all duration-300"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  Get Started
                </Button>
                <Button
                  size="lg"
                  variant="ghost"
                  onClick={() => navigate('/audio')}
                  className="px-8 py-4 text-lg glass-morphism border border-cyan-400/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-100 hover:text-white transition-all duration-300"
                >
                  <Mic className="w-5 h-5 mr-2" />
                  Try Voice Chat
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-20 px-8">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
              <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Powerful AI Tools
              </span>
            </h2>
            <p className="text-xl text-gray-200/90 max-w-2xl mx-auto backdrop-blur-sm">
              Everything you need for intelligent automation and creative exploration
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 + index * 0.1 }}
              >
                <Card glass hover className="p-6 h-full bg-gradient-to-br from-cyan-500/5 to-blue-500/5 border-cyan-400/20 hover:border-cyan-400/40 transition-all duration-300">
                  <CardContent className="text-center">
                    <feature.icon className="w-12 h-12 mx-auto mb-4 text-brand-400" />
                    <h3 className="text-xl font-semibold text-white mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-gray-300">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <ApiKeyModal 
        isOpen={showApiModal} 
        onClose={() => setShowApiModal(false)} 
      />
    </div>
  )
}
