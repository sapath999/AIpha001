import React, { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  opacity: number
  color: string
}

interface Node {
  x: number
  y: number
  vx: number
  vy: number
  connections: number[]
}

export function AIBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const nodesRef = useRef<Node[]>([])
  const animationRef = useRef<number>()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    const createParticles = () => {
      const particles: Particle[] = []
      const particleCount = Math.min(80, Math.floor((window.innerWidth * window.innerHeight) / 12000))
      
      const colors = [
        'rgba(0, 255, 255, 0.8)',  // Cyan
        'rgba(0, 191, 255, 0.6)',  // Deep sky blue
        'rgba(138, 43, 226, 0.4)', // Blue violet
        'rgba(255, 255, 255, 0.3)', // White
      ]

      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          size: Math.random() * 3 + 1,
          opacity: Math.random() * 0.8 + 0.2,
          color: colors[Math.floor(Math.random() * colors.length)]
        })
      }

      particlesRef.current = particles
    }

    const createNeuralNetwork = () => {
      const nodes: Node[] = []
      const nodeCount = 25
      
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.2,
          vy: (Math.random() - 0.5) * 0.2,
          connections: []
        })
      }

      // Create connections between nearby nodes
      nodes.forEach((node, i) => {
        nodes.forEach((otherNode, j) => {
          if (i !== j) {
            const distance = Math.sqrt(
              Math.pow(node.x - otherNode.x, 2) + Math.pow(node.y - otherNode.y, 2)
            )
            if (distance < 150 && node.connections.length < 3) {
              node.connections.push(j)
            }
          }
        })
      })

      nodesRef.current = nodes
    }

    const drawNeuralNetwork = (time: number) => {
      const nodes = nodesRef.current
      
      // Draw connections
      ctx.strokeStyle = 'rgba(0, 255, 255, 0.2)'
      ctx.lineWidth = 1
      
      nodes.forEach((node, i) => {
        node.connections.forEach(connectionIndex => {
          const connectedNode = nodes[connectionIndex]
          if (connectedNode) {
            // Animate connection opacity
            const opacity = 0.1 + Math.sin(time * 0.001 + i * 0.1) * 0.1
            ctx.strokeStyle = `rgba(0, 255, 255, ${opacity})`
            
            ctx.beginPath()
            ctx.moveTo(node.x, node.y)
            ctx.lineTo(connectedNode.x, connectedNode.y)
            ctx.stroke()
          }
        })
      })

      // Draw nodes
      nodes.forEach((node, i) => {
        // Update position
        node.x += node.vx
        node.y += node.vy

        // Boundary check
        if (node.x < 0 || node.x > canvas.width) node.vx *= -1
        if (node.y < 0 || node.y > canvas.height) node.vy *= -1

        // Draw node
        const pulse = Math.sin(time * 0.002 + i * 0.5) * 0.3 + 0.7
        ctx.fillStyle = `rgba(0, 255, 255, ${pulse * 0.8})`
        ctx.beginPath()
        ctx.arc(node.x, node.y, 3 + pulse * 2, 0, Math.PI * 2)
        ctx.fill()

        // Draw node glow
        ctx.fillStyle = `rgba(0, 255, 255, ${pulse * 0.3})`
        ctx.beginPath()
        ctx.arc(node.x, node.y, 8 + pulse * 3, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    const drawParticles = (time: number) => {
      particlesRef.current.forEach((particle, index) => {
        // Update position
        particle.x += particle.vx
        particle.y += particle.vy

        // Wrap around edges
        if (particle.x < 0) particle.x = canvas.width
        if (particle.x > canvas.width) particle.x = 0
        if (particle.y < 0) particle.y = canvas.height
        if (particle.y > canvas.height) particle.y = 0

        // Pulse opacity
        particle.opacity = 0.3 + Math.sin(time * 0.001 + index) * 0.2

        // Draw particle
        ctx.globalAlpha = particle.opacity
        ctx.fillStyle = particle.color
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.globalAlpha = 1
    }

    const drawEnergyFlow = (time: number) => {
      const centerX = canvas.width / 2
      const centerY = canvas.height / 2
      
      for (let i = 0; i < 3; i++) {
        const angle = (time * 0.0005 + i * (Math.PI * 2 / 3)) % (Math.PI * 2)
        const radius = 200 + Math.sin(time * 0.001 + i) * 50
        
        const x = centerX + Math.cos(angle) * radius
        const y = centerY + Math.sin(angle) * radius
        
        // Draw energy orb
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 30)
        gradient.addColorStop(0, 'rgba(0, 255, 255, 0.8)')
        gradient.addColorStop(0.5, 'rgba(0, 191, 255, 0.4)')
        gradient.addColorStop(1, 'rgba(0, 255, 255, 0)')
        
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(x, y, 30, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const animate = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      drawNeuralNetwork(time)
      drawParticles(time)
      drawEnergyFlow(time)
      
      animationRef.current = requestAnimationFrame(animate)
    }

    resizeCanvas()
    createParticles()
    createNeuralNetwork()
    animate(0)

    const handleResize = () => {
      resizeCanvas()
      createParticles()
      createNeuralNetwork()
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [])

  return (
    <>
      {/* Main AI Background Canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ mixBlendMode: 'screen', width: '100vw', height: '100vh' }}
      />
      
      {/* Floating Holographic Screens */}
      <div className="fixed inset-0 z-[1] pointer-events-none overflow-hidden">
        {/* Top Left Screen */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotateY: -20 }}
          animate={{ 
            opacity: [0.6, 0.8, 0.6], 
            scale: [0.8, 0.85, 0.8],
            rotateY: [-20, -15, -20]
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-20 w-64 h-40 bg-cyan-500/10 backdrop-blur-sm border border-cyan-400/30 rounded-lg p-4"
        >
          <div className="text-cyan-400 text-xs font-mono mb-2">NEURAL_NETWORK.exe</div>
          <div className="space-y-1">
            <div className="h-1 bg-cyan-400/40 rounded w-3/4"></div>
            <div className="h-1 bg-cyan-400/30 rounded w-1/2"></div>
            <div className="h-1 bg-cyan-400/50 rounded w-2/3"></div>
          </div>
          <div className="absolute top-2 right-2 w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
        </motion.div>

        {/* Top Right Screen */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotateY: 20 }}
          animate={{ 
            opacity: [0.5, 0.7, 0.5], 
            scale: [0.8, 0.9, 0.8],
            rotateY: [20, 25, 20]
          }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute top-32 right-16 w-48 h-32 bg-blue-500/10 backdrop-blur-sm border border-blue-400/30 rounded-lg p-3"
        >
          <div className="text-blue-400 text-xs font-mono mb-2">AI_CORE.sys</div>
          <div className="grid grid-cols-3 gap-1">
            {Array.from({ length: 9 }).map((_, i) => (
              <div 
                key={i} 
                className="h-2 bg-blue-400/30 rounded animate-pulse" 
                style={{ animationDelay: `${i * 0.2}s` }}
              ></div>
            ))}
          </div>
        </motion.div>

        {/* Bottom Left Screen */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotateX: 10 }}
          animate={{ 
            opacity: [0.4, 0.6, 0.4], 
            scale: [0.8, 0.75, 0.8],
            rotateX: [10, 5, 10]
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-24 left-32 w-56 h-36 bg-purple-500/10 backdrop-blur-sm border border-purple-400/30 rounded-lg p-4"
        >
          <div className="text-purple-400 text-xs font-mono mb-2">BRAIN_SCAN.dll</div>
          <svg className="w-full h-16 text-purple-400/60" viewBox="0 0 100 40">
            <path
              d="M10,20 Q30,10 50,20 T90,20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              className="animate-pulse"
            />
            <path
              d="M10,25 Q30,35 50,25 T90,25"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              className="animate-pulse"
              style={{ animationDelay: '0.5s' }}
            />
          </svg>
        </motion.div>

        {/* Center Floating Elements */}
        <motion.div
          animate={{ 
            rotateZ: [0, 360],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/4 transform -translate-y-1/2"
        >
          <div className="w-8 h-8 border-2 border-cyan-400/50 rotate-45 backdrop-blur-sm"></div>
        </motion.div>

        <motion.div
          animate={{ 
            rotateZ: [360, 0],
            y: [-10, 10, -10]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/3 right-1/4"
        >
          <div className="w-6 h-6 border-2 border-blue-400/60 rotate-12 backdrop-blur-sm"></div>
        </motion.div>
      </div>

      {/* Central AI Core Glow */}
      <div className="fixed inset-0 z-[1] pointer-events-none">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.3, 0.1]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="w-96 h-96 bg-cyan-400/20 rounded-full blur-3xl"
          ></motion.div>
        </div>
      </div>
    </>
  )
}
