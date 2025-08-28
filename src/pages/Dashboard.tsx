import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '../stores/useAppStore'
import { Header } from '../components/Header'
import { Sidebar } from '../components/Sidebar'
import { ChatTool } from '../components/tools/ChatTool'
import { ImageTool } from '../components/tools/ImageTool'
import { RecipeTool } from '../components/tools/RecipeTool'
import { SearchTool } from '../components/tools/SearchTool'

const toolComponents = {
  chat: ChatTool,
  image: ImageTool,
  recipe: RecipeTool,
  search: SearchTool,
}

export function Dashboard() {
  const { activeTool, sidebarHidden, sidebarOpen } = useAppStore()
  const ToolComponent = toolComponents[activeTool]

  return (
    <div className="h-screen flex bg-gray-900 text-white overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence>
        {(!sidebarHidden || sidebarOpen) && (
          <Sidebar />
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        
        <main className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTool}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <ToolComponent />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            onClick={() => useAppStore.getState().setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
