'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'

interface ReaderPageProps {
  params: {
    comicId: string
  }
}

export default function ReaderPage({ params }: ReaderPageProps) {
  const { comicId } = params

  return (
    <ProtectedRoute requireAuth={true}>
      <div className="min-h-screen bg-dark-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl font-bold text-white mb-4">
              Comic Reader
            </h1>
            <p className="text-dark-500 text-lg mb-8">
              Reading comic: {comicId}
            </p>
            
            <div className="bg-dark-100 border border-dark-200 rounded-lg p-12">
              <div className="text-center">
                <div className="w-24 h-24 bg-gradient-to-r from-neon-cyan to-neon-pink rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Comic Reader Coming Soon
                </h3>
                <p className="text-dark-500">
                  The page-flip reader will be implemented in a future task
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </ProtectedRoute>
  )
}