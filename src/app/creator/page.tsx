'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { useAuth } from '@/hooks/useAuth'

export default function CreatorPage() {
  const { user } = useAuth()

  return (
    <ProtectedRoute requireAuth={true}>
      <div className="min-h-screen bg-dark-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl font-bold text-white mb-4">
              Creator Dashboard
            </h1>
            <p className="text-dark-500 text-lg">
              Welcome back, {user?.email}! Ready to create some amazing comics?
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {/* Create New Comic Card */}
            <motion.div
              whileHover={{ 
                scale: 1.02,
                boxShadow: '0 0 30px rgba(0, 255, 255, 0.2)'
              }}
              className="bg-dark-100 border border-dark-200 rounded-lg p-6 cursor-pointer group"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-neon-cyan to-primary-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:animate-pulse">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Create New Comic
                </h3>
                <p className="text-dark-500">
                  Start a new comic project with our powerful editor
                </p>
              </div>
            </motion.div>

            {/* My Comics Card */}
            <motion.div
              whileHover={{ 
                scale: 1.02,
                boxShadow: '0 0 30px rgba(255, 0, 255, 0.2)'
              }}
              className="bg-dark-100 border border-dark-200 rounded-lg p-6 cursor-pointer group"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-neon-pink to-accent-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:animate-pulse">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  My Comics
                </h3>
                <p className="text-dark-500">
                  View and edit your existing comic projects
                </p>
              </div>
            </motion.div>

            {/* Templates Card */}
            <motion.div
              whileHover={{ 
                scale: 1.02,
                boxShadow: '0 0 30px rgba(136, 0, 255, 0.2)'
              }}
              className="bg-dark-100 border border-dark-200 rounded-lg p-6 cursor-pointer group"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-neon-purple to-primary-700 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:animate-pulse">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Templates
                </h3>
                <p className="text-dark-500">
                  Browse and use pre-made comic templates
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-12"
          >
            <h2 className="text-2xl font-bold text-white mb-6">
              Recent Activity
            </h2>
            <div className="bg-dark-100 border border-dark-200 rounded-lg p-6">
              <p className="text-dark-500 text-center py-8">
                No recent activity. Start creating your first comic!
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </ProtectedRoute>
  )
}