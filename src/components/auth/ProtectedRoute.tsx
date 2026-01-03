'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/useAuth'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

interface ProtectedRouteProps {
    children: React.ReactNode
    redirectTo?: string
    requireAuth?: boolean
    fallback?: React.ReactNode
}

export function ProtectedRoute({
    children,
    redirectTo = '/auth/login',
    requireAuth = true,
    fallback
}: ProtectedRouteProps) {
    const { user, loading } = useAuth()
    const router = useRouter()
    const [shouldRender, setShouldRender] = useState(false)

    useEffect(() => {
        if (loading) return

        const isAuthenticated = !!user

        if (requireAuth && !isAuthenticated) {
            // User needs to be authenticated but isn't
            router.push(redirectTo)
            return
        }

        if (!requireAuth && isAuthenticated) {
            // User shouldn't be authenticated but is (e.g., login page when already logged in)
            router.push('/')
            return
        }

        setShouldRender(true)
    }, [user, loading, requireAuth, redirectTo, router])

    // Show loading state while checking authentication
    if (loading) {
        return (
            <div className="min-h-screen bg-dark-50 flex items-center justify-center">
                {fallback || (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center"
                    >
                        <LoadingSpinner size="lg" color="cyan" text="Loading..." />
                    </motion.div>
                )}
            </div>
        )
    }

    // Don't render anything while redirecting
    if (!shouldRender) {
        return null
    }

    return <>{children}</>
}

// Higher-order component version for easier use
export function withAuth<P extends object>(
    Component: React.ComponentType<P>,
    options?: Omit<ProtectedRouteProps, 'children'>
) {
    return function AuthenticatedComponent(props: P) {
        return (
            <ProtectedRoute {...options}>
                <Component {...props} />
            </ProtectedRoute>
        )
    }
}