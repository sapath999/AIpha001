import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Landing } from './pages/Landing'
import { Dashboard } from './pages/Dashboard'
import { AudioInterface } from './pages/AudioInterface'
import { SimpleAIBackground } from './components/SimpleAIBackground'
import { Toaster } from './components/ui/Toaster'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-black text-white relative overflow-hidden">
      <SimpleAIBackground />

      <main className="relative z-20">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/audio" element={<AudioInterface />} />
          <Route path="/AudioInterface" element={<AudioInterface />} />
          {/* Catch-all route - redirect unknown paths to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Toaster />
    </div>
  )
}

export default App
