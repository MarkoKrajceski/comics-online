'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  Unsubscribe,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Comic, ComicPage, COLLECTIONS } from '@/types'

// Hook for real-time comic updates
export function useRealtimeComic(comicId: string | null) {
  const [comic, setComic] = useState<Comic | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!comicId) {
      setComic(null)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const unsubscribe = onSnapshot(
      doc(db, COLLECTIONS.COMICS, comicId),
      (snapshot) => {
        if (snapshot.exists()) {
          setComic({
            id: snapshot.id,
            ...snapshot.data(),
          } as Comic)
        } else {
          setError('Comic not found')
          setComic(null)
        }
        setLoading(false)
      },
      (error) => {
        setError('Failed to load comic: ' + error.message)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [comicId])

  return { comic, loading, error }
}

// Hook for real-time pages updates
export function useRealtimePages(comicId: string | null) {
  const [pages, setPages] = useState<ComicPage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!comicId) {
      setPages([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const q = query(
      collection(db, COLLECTIONS.COMICS, comicId, COLLECTIONS.PAGES),
      orderBy('pageIndex', 'asc')
    )

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const pagesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as ComicPage[]
        
        setPages(pagesData)
        setLoading(false)
      },
      (error) => {
        setError('Failed to load pages: ' + error.message)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [comicId])

  return { pages, loading, error }
}

// Hook for real-time comics list with filters
export function useRealtimeComics(
  filters: {
    published?: boolean
    creatorId?: string
    limit?: number
  } = {}
) {
  const [comics, setComics] = useState<Comic[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)

    let q = collection(db, COLLECTIONS.COMICS)
    const constraints = []

    // Apply filters
    if (filters.published !== undefined) {
      constraints.push(where('published', '==', filters.published))
    }

    if (filters.creatorId) {
      constraints.push(where('creatorId', '==', filters.creatorId))
    }

    // Default ordering and limit
    constraints.push(orderBy('updatedAt', 'desc'))
    
    if (filters.limit) {
      constraints.push(limit(filters.limit))
    }

    const finalQuery = query(q, ...constraints)

    const unsubscribe = onSnapshot(
      finalQuery,
      (snapshot) => {
        const comicsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Comic[]
        
        setComics(comicsData)
        setLoading(false)
      },
      (error) => {
        setError('Failed to load comics: ' + error.message)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [filters.published, filters.creatorId, filters.limit])

  return { comics, loading, error }
}

// Hook for managing multiple real-time subscriptions
export function useRealtimeSubscriptions() {
  const [subscriptions, setSubscriptions] = useState<Map<string, Unsubscribe>>(new Map())

  const addSubscription = useCallback((key: string, unsubscribe: Unsubscribe) => {
    // Clean up existing subscription if it exists
    const existing = subscriptions.get(key)
    if (existing) {
      existing()
    }

    setSubscriptions(prev => new Map(prev).set(key, unsubscribe))
  }, [subscriptions])

  const removeSubscription = useCallback((key: string) => {
    const unsubscribe = subscriptions.get(key)
    if (unsubscribe) {
      unsubscribe()
      setSubscriptions(prev => {
        const newMap = new Map(prev)
        newMap.delete(key)
        return newMap
      })
    }
  }, [subscriptions])

  const removeAllSubscriptions = useCallback(() => {
    subscriptions.forEach(unsubscribe => unsubscribe())
    setSubscriptions(new Map())
  }, [subscriptions])

  // Cleanup on unmount
  useEffect(() => {
    return removeAllSubscriptions
  }, [removeAllSubscriptions])

  return {
    addSubscription,
    removeSubscription,
    removeAllSubscriptions,
  }
}

// Hook for real-time user's comics
export function useUserComics(userId: string | null) {
  return useRealtimeComics({
    creatorId: userId || undefined,
    limit: 50,
  })
}

// Hook for real-time published comics
export function usePublishedComics(limit = 20) {
  return useRealtimeComics({
    published: true,
    limit,
  })
}