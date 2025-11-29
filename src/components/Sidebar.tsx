import React from 'react'
import { motion } from 'framer-motion'
import { MessageSquare, Image, ChefHat, Search, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../stores/useAppStore'
import { Button } from './ui/Button'
import { cn } from '../lib/utils'
import type { Tool } from '../types'

const tools = [
  {
    id: 'chat' as Tool,
    name: 'AI Chat',
    icon: MessageSquare,
    description: 'Intelligent conversations'
  },
  {
    id: 'image' as Tool,
    name: 'Image Generator',
    icon: Image,
    description: 'Create stunning visuals'
  },
  {
    id: 'recipe' as Tool,
    name: 'Recipe Discovery',
    icon: ChefHat,
    description: 'Global cuisine recipes'
  },
  {
    id: 'search' as Tool,
    name: 'Web Search',
    icon: Search,
    description: 'Real-time information'
  }
]

export function Sidebar() {
  const navigate = useNavigate()
  const {
    activeTool,
    setActiveTool,
    sidebarOpen,
    setSidebarOpen,
    sidebarHidden
  } = useAppStore()

  const handleToolSelect = (toolId: Tool) => {
    setActiveTool(toolId)
    setSidebarOpen(false)
  }

  const handleLogoClick = () => {
    navigate('/')
    setSidebarOpen(false)
  }

  return (
    <motion.aside
      initial={sidebarHidden ? { x: -300 } : { x: 0 }}
      animate={{ x: 0 }}
      exit={{ x: -300 }}
      transition={{ type: "spring", damping: 30, stiffness: 300 }}
      className={cn(
        "w-80 bg-gray-900/90 backdrop-blur-sm border-r border-gray-800 flex flex-col",
        "fixed lg:relative inset-y-0 left-0 z-50 lg:z-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
    >
      {/* Header */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={handleLogoClick}
            className="flex items-center gap-3 flex-1 rounded-lg hover:bg-gray-800/50 p-1 transition-colors group cursor-pointer"
            title="Go to home"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 flex items-center justify-center shadow-lg group-hover:shadow-brand-600/50 transition-shadow">
              <span className="text-lg font-bold text-white">α</span>
            </div>
            <div className="text-left">
              <h1 className="text-xl font-bold text-white group-hover:text-brand-400 transition-colors">Alpha001</h1>
              <p className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors">AI Interface</p>
            </div>
          </button>

          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden flex-shrink-0"
            onClick={() => setSidebarOpen(false)}
            title="Close menu"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {tools.map((tool) => {
          const isActive = activeTool === tool.id
          const Icon = tool.icon
          
          return (
            <motion.button
              key={tool.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleToolSelect(tool.id)}
              className={cn(
                "w-full p-4 rounded-xl text-left transition-all duration-200",
                "flex items-center gap-4 group",
                isActive
                  ? "bg-gradient-to-r from-brand-600 to-brand-700 text-white shadow-lg"
                  : "hover:bg-gray-800/50 text-gray-300 hover:text-white"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                isActive
                  ? "bg-white/20"
                  : "bg-gray-800 group-hover:bg-gray-700"
              )}>
                <Icon className="w-5 h-5" />
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{tool.name}</h3>
                <p className={cn(
                  "text-sm truncate",
                  isActive ? "text-white/80" : "text-gray-500 group-hover:text-gray-400"
                )}>
                  {tool.description}
                </p>
              </div>

              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className="w-2 h-2 rounded-full bg-white"
                  transition={{ type: "spring", damping: 30, stiffness: 300 }}
                />
              )}
            </motion.button>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800">
        <div className="text-xs text-gray-500 text-center">
          <p>Powered by Google Gemini AI</p>
          <p className="mt-1">v1.0.0</p>
        </div>
      </div>
    </motion.aside>
  )
}
