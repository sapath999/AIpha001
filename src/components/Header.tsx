import React from 'react'
import { motion } from 'framer-motion'
import { Menu, Settings, User, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useAppStore } from '../stores/useAppStore'
import { Button } from './ui/Button'

const toolNames = {
  chat: 'AI Chat',
  image: 'Image Generator',
  recipe: 'Recipe Discovery',
  search: 'Web Search'
}

export function Header() {
  const { 
    activeTool, 
    sidebarHidden, 
    sidebarOpen, 
    setSidebarHidden, 
    setSidebarOpen,
    user,
    clearUser,
    addToast
  } = useAppStore()

  const handleLogout = () => {
    clearUser()
    addToast({
      type: 'info',
      title: 'Logged out',
      description: 'You have been logged out successfully'
    })
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-16 flex items-center justify-between px-6 border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm"
    >
      <div className="flex items-center gap-4">
        {/* Mobile Menu Toggle */}
        <Button
          variant="ghost"
          size="sm"
          className="lg:hidden"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          <Menu className="w-5 h-5" />
        </Button>

        {/* Desktop Sidebar Toggle */}
        <Button
          variant="ghost"
          size="sm"
          className="hidden lg:flex"
          onClick={() => setSidebarHidden(!sidebarHidden)}
        >
          {sidebarHidden ? (
            <PanelLeftOpen className="w-5 h-5" />
          ) : (
            <PanelLeftClose className="w-5 h-5" />
          )}
        </Button>

        {/* Tool Name */}
        <div className="flex items-center gap-3">
          {sidebarHidden && (
            <div className="hidden lg:flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
                <span className="text-sm font-bold text-white">α</span>
              </div>
              <span className="font-semibold text-brand-400">Alpha001</span>
            </div>
          )}
          <span className="text-lg font-semibold text-white">
            {toolNames[activeTool]}
          </span>
        </div>
      </div>

      {/* User Menu */}
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-2 text-sm text-gray-400">
          <User className="w-4 h-4" />
          <span>{user?.name || 'User'}</span>
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => addToast({
            type: 'info',
            title: 'Settings',
            description: 'Settings panel coming soon!'
          })}
        >
          <Settings className="w-5 h-5" />
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5" />
        </Button>
      </div>
    </motion.header>
  )
}
