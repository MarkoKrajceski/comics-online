'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Navbar } from '@/components/navigation/Navbar'
import { useAuth } from '@/hooks/useAuth'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

export default function Home() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-50 flex items-center justify-center">
        <LoadingSpinner size="lg" color="cyan" text="Loading platform..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-50">
      <Navbar />
      
      <main>
        {/* Hero Section */}
        <div className="relative overflow-hidden">
          {/* Background Effects */}
          <div className="absolute inset-0">
            <motion.div
              className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-cyan/5 rounded-full blur-3xl"
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.5, 0.3],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <motion.div
              className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-neon-pink/5 rounded-full blur-3xl"
              animate={{
                scale: [1.2, 1, 1.2],
                opacity: [0.2, 0.4, 0.2],
              }}
              transition={{
                duration: 10,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center"
            >
              <h1 className="text-6xl md:text-7xl font-bold text-white mb-6">
                Digital
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-pink">
                  Comics
                </span>
              </h1>
              <p className="text-xl text-dark-500 mb-8 max-w-2xl mx-auto">
                Create and read digital comics with Marvel Rivals-inspired aesthetics. 
                Professional tools meet stunning visual effects.
              </p>

              {user ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  className="flex flex-col sm:flex-row gap-4 justify-center"
                >
                  <motion.a
                    href="/creator"
                    whileHover={{ 
                      scale: 1.05,
                      boxShadow: '0 0 30px rgba(0, 255, 255, 0.3)'
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-gradient-to-r from-neon-cyan to-primary-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-neon-cyan/25 transition-all duration-200"
                  >
                    Start Creating
                  </motion.a>
                  <motion.button
                    whileHover={{ 
                      scale: 1.05,
                      boxShadow: '0 0 30px rgba(255, 0, 255, 0.3)'
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-dark-100 border border-dark-200 text-white font-semibold rounded-lg hover:bg-dark-200 transition-all duration-200"
                  >
                    Browse Comics
                  </motion.button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  className="flex flex-col sm:flex-row gap-4 justify-center"
                >
                  <motion.a
                    href="/auth/register"
                    whileHover={{ 
                      scale: 1.05,
                      boxShadow: '0 0 30px rgba(0, 255, 255, 0.3)'
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-gradient-to-r from-neon-cyan to-primary-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-neon-cyan/25 transition-all duration-200"
                  >
                    Get Started
                  </motion.a>
                  <motion.a
                    href="/auth/login"
                    whileHover={{ 
                      scale: 1.05,
                      boxShadow: '0 0 30px rgba(255, 0, 255, 0.3)'
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-dark-100 border border-dark-200 text-white font-semibold rounded-lg hover:bg-dark-200 transition-all duration-200"
                  >
                    Sign In
                  </motion.a>
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>

        {/* Features Section */}
        <div className="py-24 bg-dark-100/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl font-bold text-white mb-4">
                Powerful Features
              </h2>
              <p className="text-dark-500 text-lg">
                Everything you need to create professional digital comics
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: 'Drag & Drop Editor',
                  description: 'Intuitive editor with template-based layouts and professional tools',
                  icon: '🎨',
                  color: 'neon-cyan'
                },
                {
                  title: 'Page-Flip Reader',
                  description: 'Immersive reading experience with realistic page animations',
                  icon: '📖',
                  color: 'neon-pink'
                },
                {
                  title: 'Marvel Rivals Style',
                  description: 'High-energy dark mode with glowing effects and smooth animations',
                  icon: '⚡',
                  color: 'neon-purple'
                }
              ].map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.2, duration: 0.6 }}
                  viewport={{ once: true }}
                  whileHover={{ 
                    scale: 1.02,
                    boxShadow: `0 0 30px rgba(${feature.color === 'neon-cyan' ? '0, 255, 255' : feature.color === 'neon-pink' ? '255, 0, 255' : '136, 0, 255'}, 0.2)`
                  }}
                  className="bg-dark-100 border border-dark-200 rounded-lg p-8 text-center"
                >
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-dark-500">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}