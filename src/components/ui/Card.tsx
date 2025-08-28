import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  gradient?: boolean
  glass?: boolean
}

export function Card({ 
  children, 
  className, 
  hover = false, 
  gradient = false,
  glass = false 
}: CardProps) {
  const baseClasses = "rounded-2xl border transition-all duration-300"
  
  const getBackgroundClasses = () => {
    if (glass) {
      return "glass-morphism"
    }
    if (gradient) {
      return "bg-gradient-to-br from-white/10 to-white/5 border-white/20"
    }
    return "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
  }

  const CardComponent = hover ? motion.div : 'div'
  const motionProps = hover ? {
    whileHover: { scale: 1.02, y: -2 },
    transition: { type: "spring", stiffness: 300, damping: 30 }
  } : {}

  return (
    <CardComponent
      className={cn(
        baseClasses,
        getBackgroundClasses(),
        hover && "hover:shadow-xl cursor-pointer",
        className
      )}
      {...motionProps}
    >
      {children}
    </CardComponent>
  )
}

export function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("p-6 pb-4", className)}>
      {children}
    </div>
  )
}

export function CardContent({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("p-6 pt-0", className)}>
      {children}
    </div>
  )
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h3 className={cn("text-2xl font-bold leading-none tracking-tight", className)}>
      {children}
    </h3>
  )
}

export function CardDescription({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("text-sm text-gray-600 dark:text-gray-400 mt-2", className)}>
      {children}
    </p>
  )
}
