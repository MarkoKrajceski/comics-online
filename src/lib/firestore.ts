import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  writeBatch,
  serverTimestamp,
  Timestamp,
  QueryDocumentSnapshot,
  DocumentReference,
} from 'firebase/firestore'
import { db } from './firebase'
import {
  Comic,
  ComicPage,
  PageTemplate,
  UserProfile,
  CreateComicInput,
  UpdateComicInput,
  CreatePageInput,
  UpdatePageInput,
  ComicFilters,
  PaginatedComics,
  QueryOptions,
  COLLECTIONS,
  FirebaseOperationResult,
  ComicBatchUpdate,
} from '@/types'

// Comic CRUD operations
export class ComicService {
  // Create a new comic
  static async createComic(
    userId: string,
    input: CreateComicInput
  ): Promise<FirebaseOperationResult<Comic>> {
    try {
      const comicData = {
        ...input,
        creatorId: userId,
        published: false,
        pageCount: 0,
        viewCount: 0,
        thumbnailUrl: '',
        coverImageUrl: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }

      const docRef = await addDoc(collection(db, COLLECTIONS.COMICS), comicData)

      const comic: Comic = {
        id: docRef.id,
        ...input,
        creatorId: userId,
        published: false,
        pageCount: 0,
        viewCount: 0,
        thumbnailUrl: '',
        coverImageUrl: '',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      }

      return { success: true, data: comic }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'CREATE_COMIC_FAILED',
          message: 'Failed to create comic',
          details: error,
        },
      }
    }
  }

  // Get comic by ID
  static async getComic(comicId: string): Promise<FirebaseOperationResult<Comic>> {
    try {
      const docRef = doc(db, COLLECTIONS.COMICS, comicId)
      const snapshot = await getDoc(docRef)

      if (!snapshot.exists()) {
        return {
          success: false,
          error: {
            code: 'COMIC_NOT_FOUND',
            message: 'Comic not found',
          },
        }
      }

      const comic: Comic = {
        id: snapshot.id,
        ...snapshot.data(),
      } as Comic

      return { success: true, data: comic }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'GET_COMIC_FAILED',
          message: 'Failed to get comic',
          details: error,
        },
      }
    }
  }

  // Update comic with critical published status denormalization
  static async updateComic(
    comicId: string,
    updates: UpdateComicInput
  ): Promise<FirebaseOperationResult<void>> {
    try {
      const batch = writeBatch(db)
      const comicRef = doc(db, COLLECTIONS.COMICS, comicId)

      // Update the comic document
      batch.update(comicRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      })

      // CRITICAL: If published status is being updated, denormalize to all pages
      if (updates.published !== undefined) {
        const pagesQuery = query(
          collection(db, COLLECTIONS.COMICS, comicId, COLLECTIONS.PAGES)
        )
        const pagesSnapshot = await getDocs(pagesQuery)

        // Update isPublished field on all pages to match comic's published status
        pagesSnapshot.docs.forEach((pageDoc) => {
          const pageRef = doc(db, COLLECTIONS.COMICS, comicId, COLLECTIONS.PAGES, pageDoc.id)
          batch.update(pageRef, {
            isPublished: updates.published,
            updatedAt: serverTimestamp(),
          })
        })
      }

      await batch.commit()
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'UPDATE_COMIC_FAILED',
          message: 'Failed to update comic',
          details: error,
        },
      }
    }
  }

  // Delete comic and all its pages
  static async deleteComic(comicId: string): Promise<FirebaseOperationResult<void>> {
    try {
      const batch = writeBatch(db)

      // Delete all pages first
      const pagesQuery = query(
        collection(db, COLLECTIONS.COMICS, comicId, COLLECTIONS.PAGES)
      )
      const pagesSnapshot = await getDocs(pagesQuery)

      pagesSnapshot.docs.forEach((pageDoc) => {
        const pageRef = doc(db, COLLECTIONS.COMICS, comicId, COLLECTIONS.PAGES, pageDoc.id)
        batch.delete(pageRef)
      })

      // Delete the comic document
      const comicRef = doc(db, COLLECTIONS.COMICS, comicId)
      batch.delete(comicRef)

      await batch.commit()
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'DELETE_COMIC_FAILED',
          message: 'Failed to delete comic',
          details: error,
        },
      }
    }
  }

  // Get comics with filtering and pagination
  static async getComics(
    filters: ComicFilters,
    options: QueryOptions = {}
  ): Promise<FirebaseOperationResult<PaginatedComics>> {
    try {
      let q = collection(db, COLLECTIONS.COMICS)

      // Apply filters
      const constraints = []

      if (filters.published !== undefined) {
        constraints.push(where('published', '==', filters.published))
      }

      if (filters.creatorId) {
        constraints.push(where('creatorId', '==', filters.creatorId))
      }

      if (filters.tags && filters.tags.length > 0) {
        constraints.push(where('tags', 'array-contains-any', filters.tags))
      }

      // Apply sorting
      const sortField = filters.sortBy === 'newest' ? 'createdAt' :
                       filters.sortBy === 'popular' ? 'viewCount' :
                       filters.sortBy === 'alphabetical' ? 'title' : 'createdAt'

      constraints.push(orderBy(sortField, filters.sortOrder))

      // Apply pagination
      if (options.limit) {
        constraints.push(limit(options.limit))
      }

      if (options.startAfter) {
        constraints.push(startAfter(options.startAfter))
      }

      const finalQuery = query(q, ...constraints)
      const snapshot = await getDocs(finalQuery)

      const comics: Comic[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      } as Comic))
      
      const hasMore = snapshot.docs.length === (options.limit || 20)
      const lastDoc = snapshot.docs[snapshot.docs.length - 1]

      return {
        success: true,
        data: {
          comics,
          hasMore,
          lastDoc,
        },
      }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'GET_COMICS_FAILED',
          message: 'Failed to get comics',
          details: error,
        },
      }
    }
  }
}

// Comic Page CRUD operations
export class PageService {
  // Create a new page with denormalized published status
  static async createPage(
    comicId: string,
    input: CreatePageInput
  ): Promise<FirebaseOperationResult<ComicPage>> {
    try {
      const pageData = {
        ...input,
        comicId,
        panels: [],
        gutterSettings: {
          width: 4,
          color: '#000000',
          glowIntensity: 0,
        },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }

      const docRef = await addDoc(
        collection(db, COLLECTIONS.COMICS, comicId, COLLECTIONS.PAGES),
        pageData
      )

      // Update comic page count
      const comicRef = doc(db, COLLECTIONS.COMICS, comicId)
      await updateDoc(comicRef, {
        pageCount: await this.getPageCount(comicId),
        updatedAt: serverTimestamp(),
      })

      const page: ComicPage = {
        id: docRef.id,
        ...input,
        comicId,
        panels: [],
        gutterSettings: {
          width: 4,
          color: '#000000',
          glowIntensity: 0,
        },
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      }

      return { success: true, data: page }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'CREATE_PAGE_FAILED',
          message: 'Failed to create page',
          details: error,
        },
      }
    }
  }

  // Get page by ID
  static async getPage(
    comicId: string,
    pageId: string
  ): Promise<FirebaseOperationResult<ComicPage>> {
    try {
      const docRef = doc(db, COLLECTIONS.COMICS, comicId, COLLECTIONS.PAGES, pageId)
      const snapshot = await getDoc(docRef)

      if (!snapshot.exists()) {
        return {
          success: false,
          error: {
            code: 'PAGE_NOT_FOUND',
            message: 'Page not found',
          },
        }
      }

      const page: ComicPage = {
        id: snapshot.id,
        ...snapshot.data(),
      } as ComicPage

      return { success: true, data: page }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'GET_PAGE_FAILED',
          message: 'Failed to get page',
          details: error,
        },
      }
    }
  }

  // Get all pages for a comic
  static async getPages(comicId: string): Promise<FirebaseOperationResult<ComicPage[]>> {
    try {
      const q = query(
        collection(db, COLLECTIONS.COMICS, comicId, COLLECTIONS.PAGES),
        orderBy('pageIndex', 'asc')
      )
      const snapshot = await getDocs(q)
      const pages: ComicPage[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      } as ComicPage))

      return { success: true, data: pages }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'GET_PAGES_FAILED',
          message: 'Failed to get pages',
          details: error,
        },
      }
    }
  }

  // Update page
  static async updatePage(
    comicId: string,
    pageId: string,
    updates: UpdatePageInput
  ): Promise<FirebaseOperationResult<void>> {
    try {
      const pageRef = doc(db, COLLECTIONS.COMICS, comicId, COLLECTIONS.PAGES, pageId)
      await updateDoc(pageRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      })

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'UPDATE_PAGE_FAILED',
          message: 'Failed to update page',
          details: error,
        },
      }
    }
  }

  // Delete page
  static async deletePage(
    comicId: string,
    pageId: string
  ): Promise<FirebaseOperationResult<void>> {
    try {
      const pageRef = doc(db, COLLECTIONS.COMICS, comicId, COLLECTIONS.PAGES, pageId)
      await deleteDoc(pageRef)

      // Update comic page count
      const comicRef = doc(db, COLLECTIONS.COMICS, comicId)
      await updateDoc(comicRef, {
        pageCount: await this.getPageCount(comicId),
        updatedAt: serverTimestamp(),
      })

      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'DELETE_PAGE_FAILED',
          message: 'Failed to delete page',
          details: error,
        },
      }
    }
  }

  // Reorder pages using floating-point indexing
  static async reorderPages(
    comicId: string,
    pageUpdates: Array<{ id: string; newIndex: number }>
  ): Promise<FirebaseOperationResult<void>> {
    try {
      const batch = writeBatch(db)

      pageUpdates.forEach(({ id, newIndex }) => {
        const pageRef = doc(db, COLLECTIONS.COMICS, comicId, COLLECTIONS.PAGES, id)
        batch.update(pageRef, {
          pageIndex: newIndex,
          updatedAt: serverTimestamp(),
        })
      })

      await batch.commit()
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'REORDER_PAGES_FAILED',
          message: 'Failed to reorder pages',
          details: error,
        },
      }
    }
  }

  // Helper method to get page count
  private static async getPageCount(comicId: string): Promise<number> {
    const q = query(collection(db, COLLECTIONS.COMICS, comicId, COLLECTIONS.PAGES))
    const snapshot = await getDocs(q)
    return snapshot.size
  }
}

// Batch operations for efficient updates
export class BatchService {
  // Perform batch update with denormalized published status handling
  static async performBatchUpdate(
    batchUpdate: ComicBatchUpdate
  ): Promise<FirebaseOperationResult<void>> {
    try {
      const batch = writeBatch(db)

      // Process comic updates
      if (batchUpdate.comic) {
        const comicRef = doc(db, COLLECTIONS.COMICS, batchUpdate.operations[0].docId)
        batch.update(comicRef, {
          ...batchUpdate.comic,
          updatedAt: serverTimestamp(),
        })
      }

      // Process page updates
      if (batchUpdate.pages) {
        batchUpdate.pages.forEach(({ id, data }) => {
          const pageRef = doc(
            db,
            COLLECTIONS.COMICS,
            batchUpdate.operations[0].docId,
            COLLECTIONS.PAGES,
            id
          )
          batch.update(pageRef, {
            ...data,
            updatedAt: serverTimestamp(),
          })
        })
      }

      await batch.commit()
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'BATCH_UPDATE_FAILED',
          message: 'Failed to perform batch update',
          details: error,
        },
      }
    }
  }
}

// Utility functions for floating-point indexing
export class IndexingService {
  // Generate a new index between two existing indices
  static generateIndexBetween(before?: number, after?: number): number {
    if (before === undefined && after === undefined) {
      return 1.0
    }
    if (before === undefined) {
      return after! / 2
    }
    if (after === undefined) {
      return before + 1.0
    }
    return (before + after) / 2
  }

  // Generate indices for reordering
  static generateReorderIndices(
    totalItems: number,
    fromIndex: number,
    toIndex: number
  ): number[] {
    const indices: number[] = []
    
    for (let i = 0; i < totalItems; i++) {
      if (i === toIndex) {
        // Insert the moved item
        indices.push(this.generateIndexBetween(
          toIndex > 0 ? indices[toIndex - 1] : undefined,
          toIndex < totalItems - 1 ? (toIndex + 1) * 1.0 : undefined
        ))
      }
      
      if (i !== fromIndex) {
        // Add other items with their new positions
        indices.push(i < fromIndex ? i * 1.0 : (i + 1) * 1.0)
      }
    }
    
    return indices
  }
}