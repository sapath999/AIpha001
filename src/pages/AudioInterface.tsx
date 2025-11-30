import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ArrowLeft,
  Trash2,
  User,
  Bot,
  AlertCircle,
  Settings,
  Menu
} from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card, CardContent } from '../components/ui/Card'
import { useAppStore } from '../stores/useAppStore'
import { getGeminiService } from '../lib/gemini'
import { getElevenLabsService, resetElevenLabsService } from '../lib/elevenlabs'
import { formatTime, generateId } from '../lib/utils'
import type { Message } from '../types'

interface AudioVisualizerProps {
  isActive: boolean
}

function AudioVisualizer({ isActive }: AudioVisualizerProps) {
  return (
    <div className="flex items-end justify-center space-x-1 h-8">
      {Array.from({ length: 9 }).map((_, i) => (
        <motion.div
          key={i}
          className="w-2 bg-gradient-to-t from-blue-600 to-cyan-400 rounded-full"
          animate={isActive ? {
            height: [8, 32, 12, 28, 8],
            opacity: [0.7, 1, 0.8, 1, 0.7]
          } : {
            height: 8,
            opacity: 0.3
          }}
          transition={{
            duration: 1.5,
            repeat: isActive ? Infinity : 0,
            delay: i * 0.1,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  )
}

export function AudioInterface() {
  const [isRecording, setIsRecording] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [error, setError] = useState('')

  const recognitionRef = useRef<any>(null)
  const elevenLabsRef = useRef<any>(null)
  const navigate = useNavigate()
  const { user, addToast } = useAppStore()

  // Initialize speech recognition and ElevenLabs service
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = true
      recognitionRef.current.interimResults = true
      recognitionRef.current.lang = 'en-US'
    }

    // Initialize ElevenLabs service
    try {
      elevenLabsRef.current = getElevenLabsService()
    } catch (err) {
      console.warn('ElevenLabs service initialization failed:', err)
    }

    // Add welcome message
    const welcomeMessage: Message = {
      id: generateId(),
      role: 'assistant',
      content: 'Hello! I\'m ready for our voice conversation. Click the microphone to start speaking.',
      timestamp: formatTime(new Date())
    }
    setMessages([welcomeMessage])
  }, [])

  const startRecording = () => {
    if (!recognitionRef.current) {
      setError('Speech recognition not supported in this browser')
      return
    }

    setIsRecording(true)
    setError('')
    recognitionRef.current.start()
  }

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setIsRecording(false)
  }

  const handleSpeechResult = async (transcript: string) => {
    if (!transcript.trim() || !user?.apiKey) return

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: transcript,
      timestamp: formatTime(new Date())
    }

    setMessages(prev => [...prev, userMessage])

    try {
      const gemini = getGeminiService(user.apiKey)
      const response = await gemini.sendMessage(transcript)

      const assistantMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: response.text,
        timestamp: formatTime(new Date())
      }

      setMessages(prev => [...prev, assistantMessage])

      // Text-to-speech with ElevenLabs
      if (elevenLabsRef.current) {
        try {
          setIsPlaying(true)
          await elevenLabsRef.current.speakText(response.text)
        } catch (voiceErr) {
          console.error('ElevenLabs TTS error:', voiceErr)
          addToast({
            type: 'error',
            title: 'Voice Error',
            description: 'Failed to generate voice response. Check API key configuration.'
          })
        } finally {
          setIsPlaying(false)
        }
      } else {
        console.warn('ElevenLabs service not initialized')
        addToast({
          type: 'warning',
          title: 'Voice Service',
          description: 'Voice synthesis service is initializing. Please try again.'
        })
      }
    } catch (err) {
      console.error('Speech processing error:', err)
      addToast({
        type: 'error',
        title: 'Processing Error',
        description: 'Failed to process speech. Please try again.'
      })
    }
  }

  // Speech recognition event handlers
  useEffect(() => {
    if (!recognitionRef.current) return

    recognitionRef.current.onresult = (event: any) => {
      let finalTranscript = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript
        }
      }

      if (finalTranscript) {
        handleSpeechResult(finalTranscript)
      }
    }

    recognitionRef.current.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error)
      setError(`Speech recognition error: ${event.error}`)
      setIsRecording(false)
    }

    recognitionRef.current.onend = () => {
      setIsRecording(false)
    }

    return () => {
      resetElevenLabsService()
      elevenLabsRef.current = null
    }
  }, [user?.apiKey])

  const clearConversation = () => {
    setMessages([])
    addToast({
      type: 'info',
      title: 'Conversation Cleared',
      description: 'Chat history has been cleared'
    })
  }

  const stopPlayback = () => {
    setIsPlaying(false)
  }

  const MessageBubble = ({ message }: { message: Message }) => {
    const isUser = message.role === 'user'
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
      >
        {!isUser && (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
            <Bot className="w-4 h-4 text-white" />
          </div>
        )}
        
        <div className={`max-w-xs ${isUser ? 'order-first' : ''}`}>
          <div
            className={`px-4 py-3 rounded-2xl ${
              isUser
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-br-md'
                : 'bg-gray-800 text-gray-100 rounded-bl-md'
            }`}
          >
            <p className="leading-relaxed">{message.content}</p>
          </div>
          <p className="text-xs text-gray-500 mt-1 px-2">{message.timestamp}</p>
        </div>
        
        {isUser && (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-white" />
          </div>
        )}
      </motion.div>
    )
  }

  if (!user?.apiKey) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 relative z-30">
        <Card className="max-w-md mx-auto bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-400/30 backdrop-blur-sm">
          <CardContent className="p-8 text-center">
            <div className="relative mb-6">
              <AlertCircle className="w-16 h-16 mx-auto text-cyan-400 animate-pulse" />
              <div className="absolute inset-0 w-16 h-16 mx-auto bg-cyan-400/20 rounded-full blur-xl animate-pulse"></div>
            </div>
            <h2 className="text-2xl font-bold mb-4">
              <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                API Key Required
              </span>
            </h2>
            <p className="text-gray-200/90 mb-6">
              Please set up your Gemini API key to use the voice interface
            </p>
            <div className="space-y-3">
              <Button
                onClick={() => navigate('/')}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
              >
                Go to Setup
              </Button>
              <Button
                variant="ghost"
                onClick={() => navigate('/dashboard')}
                className="w-full border border-cyan-400/30 text-cyan-100 hover:bg-cyan-500/20"
              >
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="h-full bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-800 gap-4">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity group flex-shrink-0"
            title="Go to home"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-600 to-brand-700 flex items-center justify-center group-hover:shadow-lg group-hover:shadow-brand-600/50 transition-shadow">
              <span className="text-sm font-bold text-white">α</span>
            </div>
            <span className="font-semibold text-white hidden sm:inline">Alpha001</span>
          </button>

          {user && (
            <Button
              variant="ghost"
              onClick={() => navigate('/dashboard')}
              className="gap-2 hidden sm:flex"
            >
              <ArrowLeft className="w-4 h-4" />
              Dashboard
            </Button>
          )}

          {!user && (
            <Button
              variant="ghost"
              onClick={() => navigate('/')}
              className="gap-2 sm:hidden flex-shrink-0"
              title="Back to home"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
          )}

          <div className="hidden sm:block">
            <h1 className="text-xl font-bold text-white">Voice AI</h1>
            <p className="text-sm text-gray-400">Natural conversation with AI</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={clearConversation}
            disabled={messages.length === 0}
            className="gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </Button>
        </div>
      </div>

      {/* Main Interface */}
      <div className="flex-1 flex">
        {/* Conversation Area */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-2xl mx-auto">
              <AnimatePresence>
                {messages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Voice Controls */}
          <div className="p-6 border-t border-gray-800">
            <div className="max-w-2xl mx-auto">
              {/* Error Display */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm"
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Status Display */}
              <div className="text-center mb-6">
                <AudioVisualizer isActive={isRecording || isPlaying} />
                <p className="text-sm text-gray-400 mt-3">
                  {isRecording ? 'Listening...' : 
                   isPlaying ? 'AI is speaking...' : 
                   'Click microphone to speak'}
                </p>
              </div>

              {/* Control Buttons */}
              <div className="flex justify-center gap-4">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={isPlaying}
                    className={`w-16 h-16 rounded-full ${
                      isRecording 
                        ? 'bg-red-600 hover:bg-red-700' 
                        : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    {isRecording ? (
                      <MicOff className="w-8 h-8" />
                    ) : (
                      <Mic className="w-8 h-8" />
                    )}
                  </Button>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    onClick={stopPlayback}
                    disabled={!isPlaying}
                    variant="secondary"
                    className="w-16 h-16 rounded-full"
                  >
                    {isPlaying ? (
                      <VolumeX className="w-6 h-6" />
                    ) : (
                      <Volume2 className="w-6 h-6" />
                    )}
                  </Button>
                </motion.div>
              </div>

              <p className="text-xs text-gray-500 text-center mt-4">
                Speak naturally - AI will respond with voice and text
              </p>
            </div>
          </div>
        </div>

        {/* Feature Panel */}
        <div className="w-80 border-l border-gray-800 p-6 hidden lg:block">
          <h3 className="text-lg font-semibold text-white mb-6">Voice Features</h3>
          
          <div className="space-y-4">
            <Card glass>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Mic className="w-5 h-5 text-blue-400" />
                  <h4 className="font-medium text-white">Speech Recognition</h4>
                </div>
                <p className="text-sm text-gray-400">
                  Real-time speech-to-text conversion with high accuracy
                </p>
              </CardContent>
            </Card>

            <Card glass>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Bot className="w-5 h-5 text-green-400" />
                  <h4 className="font-medium text-white">AI Processing</h4>
                </div>
                <p className="text-sm text-gray-400">
                  Intelligent responses powered by Google Gemini
                </p>
              </CardContent>
            </Card>

            <Card glass>
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Volume2 className="w-5 h-5 text-purple-400" />
                  <h4 className="font-medium text-white">Text-to-Speech</h4>
                </div>
                <p className="text-sm text-gray-400">
                  Natural voice output with adjustable speed and tone
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8">
            <h4 className="font-medium text-white mb-3">Tips for Best Results</h4>
            <ul className="text-sm text-gray-400 space-y-2">
              <li>• Speak clearly and at normal pace</li>
              <li>• Wait for the response to finish</li>
              <li>• Use a quiet environment</li>
              <li>• Allow microphone permissions</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
