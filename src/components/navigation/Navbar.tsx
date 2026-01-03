'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/hooks/useAuth'
import { AuthModal } from '@/components/auth/AuthModal'

export function Navbar() {
  const { user, signOut } = useAuth()
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [showUserMenu, setShowUserMenu] = useState(false)

  const handleSignOut = async () => {
    try {
      await signOut()
      setShowUserMenu(false)
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  const openAuthModal = (mode: 'login' | 'register') => {
    setAuthMode(mode)
    setShowAuthModal(true)
  }

  return (
    <>
      <nav className="bg-dark-100/80 backdrop-blur-md border-b border-dark-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="text-2xl font-bold text-white"
              >
                Digital<span className="text-neon-cyan">Comics</span>
              </motion.div>
            </Link>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-8">
              <Link
                href="/"
                className="text-dark-500 hover:text-white transition-colors duration-200"
              >
                Gallery
              </Link>
              
              {user && (
                <Link
                  href="/creator"
                  className="text-dark-500 hover:text-neon-cyan transition-colors duration-200"
                >
                  Creator
                </Link>
              )}
            </div>

            {/* Auth Section */}
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="relative">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-dark-200 hover:bg-dark-300 transition-colors duration-200"
                  >
                    <div className="w-8 h-8 bg-gradient-to-r from-neon-cyan to-neon-pink rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {user.email?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-white text-sm hidden sm:block">
                      {user.email}
                    </span>
                  </motion.button>

                  <AnimatePresence>
                    {showUserMenu && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        className="absolute right-0 mt-2 w-48 bg-dark-100 border border-dark-200 rounded-lg shadow-xl py-2"
                      >
                        <Link
                          href="/creator"
                          className="block px-4 py-2 text-dark-500 hover:text-white hover:bg-dark-200 transition-colors duration-200"
                          onClick={() => setShowUserMenu(false)}
                        >
                          Creator Dashboard
                        </Link>
                        <Link
                          href="/profile"
                          className="block px-4 py-2 text-dark-500 hover:text-white hover:bg-dark-200 transition-colors duration-200"
                          onClick={() => setShowUserMenu(false)}
                        >
                          Profile
                        </Link>
                        <hr className="my-2 border-dark-200" />
                        <button
                          onClick={handleSignOut}
                          className="block w-full text-left px-4 py-2 text-red-400 hover:text-red-300 hover:bg-dark-200 transition-colors duration-200"
                        >
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => openAuthModal('login')}
                    className="px-4 py-2 text-dark-500 hover:text-white transition-colors duration-200"
                  >
                    Sign In
                  </motion.button>
                  <motion.button
                    whileHover={{ 
                      scale: 1.05,
                      boxShadow: '0 0 20px rgba(0, 255, 255, 0.3)'
                    }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => openAuthModal('register')}
                    className="px-4 py-2 bg-gradient-to-r from-neon-cyan to-primary-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-neon-cyan/25 transition-all duration-200"
                  >
                    Sign Up
                  </motion.button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-dark-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="text-dark-500 hover:text-white transition-colors duration-200"
            >
              Gallery
            </Link>
            {user && (
              <Link
                href="/creator"
                className="text-dark-500 hover:text-neon-cyan transition-colors duration-200"
              >
                Creator
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authMode}
        onSuccess={() => setShowAuthModal(false)}
      />
    </>
  )
}