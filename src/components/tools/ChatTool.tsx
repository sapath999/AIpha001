import React, { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Mic, User, Bot, Copy, ThumbsUp, ThumbsDown } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Spinner } from '../ui/Spinner'
import { useAppStore } from '../../stores/useAppStore'
import { getGeminiService } from '../../lib/gemini'
import { formatTime, generateId } from '../../lib/utils'
import type { Message } from '../../types'

export function ChatTool() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { user, addToast } = useAppStore()

  useEffect(() => {
    // Add initial greeting message
    const initialMessage: Message = {
      id: generateId(),
      role: 'assistant',
      content: `Hello! I'm Alpha001's AI assistant. I'm here to help you with questions, creative tasks, and intelligent conversations. What would you like to explore today?`,
      timestamp: formatTime(new Date())
    }
    setMessages([initialMessage])
  }, [])

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const handleSendMessage = useCallback(async (messageText: string) => {
    if (!messageText.trim() || !user?.apiKey) return

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: messageText.trim(),
      timestamp: formatTime(new Date())
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)
    setIsTyping(true)

    try {
      const gemini = getGeminiService(user.apiKey)
      const stream = await gemini.sendMessageStream(messageText)
      
      const assistantMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: '',
        timestamp: formatTime(new Date())
      }
      
      setMessages(prev => [...prev, assistantMessage])

      for await (const chunk of stream) {
        const chunkText = chunk.text
        setMessages(prev => prev.map(msg => 
          msg.id === assistantMessage.id 
            ? { ...msg, content: msg.content + chunkText }
            : msg
        ))
      }
    } catch (error) {
      console.error('Chat error:', error)
      addToast({
        type: 'error',
        title: 'Chat Error',
        description: 'Failed to send message. Please try again.'
      })
      
      const errorMessage: Message = {
        id: generateId(),
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try your message again.',
        timestamp: formatTime(new Date())
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
      setIsTyping(false)
    }
  }, [user?.apiKey, addToast])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSendMessage(input)
  }

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content)
    addToast({
      type: 'success',
      title: 'Copied',
      description: 'Message copied to clipboard'
    })
  }

  const MessageBubble = ({ message }: { message: Message }) => {
    const isUser = message.role === 'user'
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`flex gap-4 ${isUser ? 'justify-end' : 'justify-start'} mb-6`}
      >
        {!isUser && (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center flex-shrink-0">
            <Bot className="w-4 h-4 text-white" />
          </div>
        )}
        
        <div className={`max-w-2xl ${isUser ? 'order-first' : ''}`}>
          <div
            className={`px-4 py-3 rounded-2xl transition-all duration-200 ${
              isUser
                ? 'bg-gradient-to-r from-brand-600 to-brand-700 text-white rounded-br-md'
                : 'bg-gray-800 text-gray-100 rounded-bl-md hover:bg-gray-750'
            }`}
          >
            <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
          </div>
          
          <div className="flex items-center gap-2 mt-2 px-2">
            <span className="text-xs text-gray-500">{message.timestamp}</span>
            
            {!isUser && (
              <div className="flex items-center gap-1 ml-auto">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyMessage(message.content)}
                  className="h-6 w-6 p-0 hover:bg-gray-700"
                >
                  <Copy className="w-3 h-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => addToast({ type: 'info', title: 'Feedback', description: 'Thanks for your feedback!' })}
                  className="h-6 w-6 p-0 hover:bg-gray-700"
                >
                  <ThumbsUp className="w-3 h-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => addToast({ type: 'info', title: 'Feedback', description: 'Thanks for your feedback!' })}
                  className="h-6 w-6 p-0 hover:bg-gray-700"
                >
                  <ThumbsDown className="w-3 h-3" />
                </Button>
              </div>
            )}
          </div>
        </div>
        
        {isUser && (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-white" />
          </div>
        )}
      </motion.div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-gray-900">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
        </AnimatePresence>
        
        {/* Typing Indicator */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-4 justify-start mb-6"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-gray-800 px-4 py-3 rounded-2xl rounded-bl-md">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-800 p-6">
        <form onSubmit={handleSubmit} className="flex items-end gap-4">
          <div className="flex-1 relative">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isLoading ? "AI is thinking..." : "Type your message..."}
              disabled={isLoading}
              className="pr-24"
            />
            
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => navigate('/audio')}
                className="h-8 w-8 p-0"
              >
                <Mic className="w-4 h-4" />
              </Button>
              
              <Button
                type="submit"
                size="sm"
                disabled={isLoading || !input.trim()}
                className="h-8 w-8 p-0"
              >
                {isLoading ? (
                  <Spinner size="sm" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </form>
        
        <p className="text-xs text-gray-500 mt-2 text-center">
          AI can make mistakes. Consider checking important information.
        </p>
      </div>
    </div>
  )
}
