import { useAuth as useAuthContext } from '@/contexts/AuthContext'

// Re-export the useAuth hook for convenience
export const useAuth = useAuthContext

// Additional authentication utilities
export const useAuthState = () => {
  const { user, loading } = useAuthContext()
  
  return {
    user,
    loading,
    isAuthenticated: !!user,
    isLoading: loading,
  }
}

export const useAuthActions = () => {
  const { signIn, signUp, signOut, error } = useAuthContext()
  
  return {
    signIn,
    signUp,
    signOut,
    error,
  }
}