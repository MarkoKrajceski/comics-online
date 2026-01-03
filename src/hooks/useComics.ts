'use client'

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from './useAuth'
import {
  Comic,
  ComicPage,
  ComicFilters,
  PaginatedComics,
  CreateComicInput,
  UpdateComicInput,
  CreatePageInput,
  UpdatePageInput,
  FirebaseOperationResult,
} from '@/types'
import { ComicService, PageService, BatchService } from '@/lib/firestore'

// Hook for managing comics list with filtering and pagination
export function useComics(filters: ComicFilters = { sortBy: 'newest', sortOrder: 'desc' }) {
  const [comics, setComics] = useState<Comic[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [lastDoc, setLastDoc] = useState<any>(null)

  const loadComics = useCallback(async (reset = false) => {
    try {
      setLoading(true)
      setError(null)

      const result = await ComicService.getComics(filters, {
        limit: 20,
        startAfter: reset ? undefined : lastDoc,
      })

      if (result.success && result.data) {
        setComics(prev => reset ? result.data!.comics : [...prev, ...result.data!.comics])
        setHasMore(result.data.hasMore)
        setLastDoc(result.data.lastDoc)
      } else {
        setError(result.error?.message || 'Failed to load comics')
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }, [filters, lastDoc])

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadComics(false)
    }
  }, [loading, hasMore, loadComics])

  const refresh = useCallback(() => {
    setLastDoc(null)
    loadComics(true)
  }, [loadComics])

  useEffect(() => {
    refresh()
  }, [filters.sortBy, filters.sortOrder, filters.published, filters.creatorId])

  return {
    comics,
    loading,
    error,
    hasMore,
    loadMore,
    refresh,
  }
}

// Hook for managing a single comic
export function useComic(comicId: string | null) {
  const [comic, setComic] = useState<Comic | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadComic = useCallback(async () => {
    if (!comicId) return

    try {
      setLoading(true)
      setError(null)

      const result = await ComicService.getComic(comicId)
      if (result.success && result.data) {
        setComic(result.data)
      } else {
        setError(result.error?.message || 'Failed to load comic')
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }, [comicId])

  useEffect(() => {
    loadComic()
  }, [loadComic])

  return {
    comic,
    loading,
    error,
    reload: loadComic,
  }
}

// Hook for managing comic pages
export function useComicPages(comicId: string | null) {
  const [pages, setPages] = useState<ComicPage[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadPages = useCallback(async () => {
    if (!comicId) return

    try {
      setLoading(true)
      setError(null)

      const result = await PageService.getPages(comicId)
      if (result.success && result.data) {
        setPages(result.data)
      } else {
        setError(result.error?.message || 'Failed to load pages')
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }, [comicId])

  useEffect(() => {
    loadPages()
  }, [loadPages])

  return {
    pages,
    loading,
    error,
    reload: loadPages,
  }
}

// Hook for comic CRUD operations
export function useComicOperations() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createComic = useCallback(async (input: CreateComicInput): Promise<Comic | null> => {
    if (!user) {
      setError('User must be authenticated')
      return null
    }

    try {
      setLoading(true)
      setError(null)

      const result = await ComicService.createComic(user.uid, input)
      if (result.success && result.data) {
        return result.data
      } else {
        setError(result.error?.message || 'Failed to create comic')
        return null
      }
    } catch (err) {
      setError('An unexpected error occurred')
      return null
    } finally {
      setLoading(false)
    }
  }, [user])

  const updateComic = useCallback(async (
    comicId: string,
    updates: UpdateComicInput
  ): Promise<boolean> => {
    try {
      setLoading(true)
      setError(null)

      const result = await ComicService.updateComic(comicId, updates)
      if (result.success) {
        return true
      } else {
        setError(result.error?.message || 'Failed to update comic')
        return false
      }
    } catch (err) {
      setError('An unexpected error occurred')
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteComic = useCallback(async (comicId: string): Promise<boolean> => {
    try {
      setLoading(true)
      setError(null)

      const result = await ComicService.deleteComic(comicId)
      if (result.success) {
        return true
      } else {
        setError(result.error?.message || 'Failed to delete comic')
        return false
      }
    } catch (err) {
      setError('An unexpected error occurred')
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    createComic,
    updateComic,
    deleteComic,
    loading,
    error,
  }
}

// Hook for page operations
export function usePageOperations() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createPage = useCallback(async (
    comicId: string,
    input: CreatePageInput
  ): Promise<ComicPage | null> => {
    try {
      setLoading(true)
      setError(null)

      const result = await PageService.createPage(comicId, input)
      if (result.success && result.data) {
        return result.data
      } else {
        setError(result.error?.message || 'Failed to create page')
        return null
      }
    } catch (err) {
      setError('An unexpected error occurred')
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const updatePage = useCallback(async (
    comicId: string,
    pageId: string,
    updates: UpdatePageInput
  ): Promise<boolean> => {
    try {
      setLoading(true)
      setError(null)

      const result = await PageService.updatePage(comicId, pageId, updates)
      if (result.success) {
        return true
      } else {
        setError(result.error?.message || 'Failed to update page')
        return false
      }
    } catch (err) {
      setError('An unexpected error occurred')
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  const deletePage = useCallback(async (
    comicId: string,
    pageId: string
  ): Promise<boolean> => {
    try {
      setLoading(true)
      setError(null)

      const result = await PageService.deletePage(comicId, pageId)
      if (result.success) {
        return true
      } else {
        setError(result.error?.message || 'Failed to delete page')
        return false
      }
    } catch (err) {
      setError('An unexpected error occurred')
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  const reorderPages = useCallback(async (
    comicId: string,
    pageUpdates: Array<{ id: string; newIndex: number }>
  ): Promise<boolean> => {
    try {
      setLoading(true)
      setError(null)

      const result = await PageService.reorderPages(comicId, pageUpdates)
      if (result.success) {
        return true
      } else {
        setError(result.error?.message || 'Failed to reorder pages')
        return false
      }
    } catch (err) {
      setError('An unexpected error occurred')
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    createPage,
    updatePage,
    deletePage,
    reorderPages,
    loading,
    error,
  }
}

// Hook for optimistic updates
export function useOptimisticComicUpdate() {
  const [optimisticComics, setOptimisticComics] = useState<Map<string, Comic>>(new Map())

  const updateComicOptimistically = useCallback(async (
    comicId: string,
    updates: UpdateComicInput,
    currentComic: Comic
  ): Promise<boolean> => {
    // Apply optimistic update
    const optimisticComic = { ...currentComic, ...updates }
    setOptimisticComics(prev => new Map(prev).set(comicId, optimisticComic))

    try {
      const result = await ComicService.updateComic(comicId, updates)
      
      if (result.success) {
        // Remove from optimistic updates on success
        setOptimisticComics(prev => {
          const newMap = new Map(prev)
          newMap.delete(comicId)
          return newMap
        })
        return true
      } else {
        // Rollback on failure
        setOptimisticComics(prev => {
          const newMap = new Map(prev)
          newMap.delete(comicId)
          return newMap
        })
        return false
      }
    } catch (error) {
      // Rollback on error
      setOptimisticComics(prev => {
        const newMap = new Map(prev)
        newMap.delete(comicId)
        return newMap
      })
      return false
    }
  }, [])

  const getOptimisticComic = useCallback((comicId: string, fallback: Comic): Comic => {
    return optimisticComics.get(comicId) || fallback
  }, [optimisticComics])

  return {
    updateComicOptimistically,
    getOptimisticComic,
  }
}