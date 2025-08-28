import React from 'react'
import { motion } from 'framer-motion'

export function AIEffects() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      {/* Scanning Lines */}
      <motion.div
        animate={{ y: ['-100%', '100vh'] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'linear', repeatDelay: 2 }}
        className="absolute left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent"
      />
      
      {/* Corner Brackets */}
      <div className="absolute top-8 left-8 w-12 h-12">
        <div className="absolute top-0 left-0 w-4 h-1 bg-cyan-400/60"></div>
        <div className="absolute top-0 left-0 w-1 h-4 bg-cyan-400/60"></div>
      </div>
      
      <div className="absolute top-8 right-8 w-12 h-12">
        <div className="absolute top-0 right-0 w-4 h-1 bg-cyan-400/60"></div>
        <div className="absolute top-0 right-0 w-1 h-4 bg-cyan-400/60"></div>
      </div>
      
      <div className="absolute bottom-8 left-8 w-12 h-12">
        <div className="absolute bottom-0 left-0 w-4 h-1 bg-cyan-400/60"></div>
        <div className="absolute bottom-0 left-0 w-1 h-4 bg-cyan-400/60"></div>
      </div>
      
      <div className="absolute bottom-8 right-8 w-12 h-12">
        <div className="absolute bottom-0 right-0 w-4 h-1 bg-cyan-400/60"></div>
        <div className="absolute bottom-0 right-0 w-1 h-4 bg-cyan-400/60"></div>
      </div>

      {/* Data Streams */}
      <div className="absolute top-1/4 right-0 h-64 w-1">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: [0, 1, 0],
              y: [-10, 256, -10]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.1,
              ease: 'linear'
            }}
            className="absolute w-1 h-2 bg-cyan-400/60"
          />
        ))}
      </div>

      {/* Pulse Rings */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        {Array.from({ length: 3 }).map((_, i) => (
          <motion.div
            key={i}
            animate={{
              scale: [0, 3],
              opacity: [0.6, 0]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              delay: i * 1,
              ease: 'easeOut'
            }}
            className="absolute w-20 h-20 border border-cyan-400/30 rounded-full"
          />
        ))}
      </div>
    </div>
  )
}
