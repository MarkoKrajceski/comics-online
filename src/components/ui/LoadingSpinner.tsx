'use client'

import React from 'react'
import { motion } from 'framer-motion'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  color?: 'cyan' | 'pink' | 'purple'
  text?: string
}

export function LoadingSpinner({ 
  size = 'md', 
  color = 'cyan',
  text 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  }

  const colorClasses = {
    cyan: 'border-neon-cyan',
    pink: 'border-neon-pink',
    purple: 'border-neon-purple'
  }

  const glowColors = {
    cyan: 'rgba(0, 255, 255, 0.3)',
    pink: 'rgba(255, 0, 255, 0.3)',
    purple: 'rgba(136, 0, 255, 0.3)'
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <motion.div
        className={`${sizeClasses[size]} border-2 ${colorClasses[color]} border-t-transparent rounded-full`}
        animate={{ rotate: 360 }}
        transition={{ 
          duration: 1, 
          repeat: Infinity, 
          ease: "linear" 
        }}
        style={{
          filter: `drop-shadow(0 0 10px ${glowColors[color]})`
        }}
      />
      
      {text && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-dark-500 text-sm font-medium"
        >
          {text}
        </motion.p>
      )}
    </div>
  )
}