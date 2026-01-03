import { 
  Timestamp, 
  DocumentReference, 
  QueryDocumentSnapshot,
  WhereFilterOp 
} from 'firebase/firestore'

// Firebase document types with proper typing
export interface FirestoreDocument {
  id: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

// Firestore collection paths
export const COLLECTIONS = {
  COMICS: 'comics',
  PAGES: 'pages', // Subcollection under comics
  TEMPLATES: 'templates',
  USERS: 'users',
} as const

// Firestore query options
export interface QueryOptions {
  limit?: number
  orderBy?: {
    field: string
    direction: 'asc' | 'desc'
  }[]
  where?: {
    field: string
    operator: WhereFilterOp
    value: any
  }[]
  startAfter?: QueryDocumentSnapshot
}

// Firebase Storage paths
export interface StoragePaths {
  comics: (comicId: string) => string
  original: (comicId: string, imageId: string, ext: string) => string
  optimized: (comicId: string, imageId: string) => string
  thumbnails: (comicId: string, imageId: string) => string
  previews: (comicId: string, imageId: string) => string
}

export const STORAGE_PATHS: StoragePaths = {
  comics: (comicId: string) => `comics/${comicId}`,
  original: (comicId: string, imageId: string, ext: string) => 
    `comics/${comicId}/original/${imageId}.${ext}`,
  optimized: (comicId: string, imageId: string) => 
    `comics/${comicId}/optimized/${imageId}.webp`,
  thumbnails: (comicId: string, imageId: string) => 
    `comics/${comicId}/thumbnails/${imageId}_thumb.webp`,
  previews: (comicId: string, imageId: string) => 
    `comics/${comicId}/previews/${imageId}_preview.webp`,
}

// Firebase Auth user type extension
export interface AuthUser {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
  emailVerified: boolean
}

// Firestore security rule helpers
export interface SecurityRuleContext {
  userId: string
  isAuthenticated: boolean
  isOwner: boolean
  isPublished: boolean
}

// Cloud Function types
export interface ImageProcessingRequest {
  filePath: string
  comicId: string
  imageId: string
  originalExtension: string
}

export interface ImageProcessingResult {
  success: boolean
  variants: {
    optimized: string
    thumbnail: string
    preview: string
  }
  metadata: {
    width: number
    height: number
    fileSize: number
  }
  error?: string
}

// Firestore converter helpers
export interface FirestoreConverter<T> {
  toFirestore: (data: T) => any
  fromFirestore: (snapshot: QueryDocumentSnapshot) => T
}

// Real-time listener types
export interface RealtimeListener {
  unsubscribe: () => void
}

export interface ListenerOptions {
  includeMetadataChanges?: boolean
  source?: 'default' | 'server' | 'cache'
}

// Batch write operations
export interface BatchWriteOperation {
  type: 'set' | 'update' | 'delete'
  ref: DocumentReference
  data?: any
  merge?: boolean
}

// Firebase error codes specific to our app
export const FIREBASE_ERROR_CODES = {
  // Auth errors
  USER_NOT_FOUND: 'auth/user-not-found',
  WRONG_PASSWORD: 'auth/wrong-password',
  EMAIL_ALREADY_IN_USE: 'auth/email-already-in-use',
  WEAK_PASSWORD: 'auth/weak-password',
  
  // Firestore errors
  PERMISSION_DENIED: 'firestore/permission-denied',
  NOT_FOUND: 'firestore/not-found',
  ALREADY_EXISTS: 'firestore/already-exists',
  RESOURCE_EXHAUSTED: 'firestore/resource-exhausted',
  
  // Storage errors
  UNAUTHORIZED: 'storage/unauthorized',
  RETRY_LIMIT_EXCEEDED: 'storage/retry-limit-exceeded',
  INVALID_FORMAT: 'storage/invalid-format',
  FILE_TOO_LARGE: 'storage/file-too-large',
} as const

// Upload progress tracking
export interface UploadProgress {
  bytesTransferred: number
  totalBytes: number
  percentage: number
  state: 'running' | 'paused' | 'success' | 'canceled' | 'error'
}

// Offline support types
export interface OfflineAction {
  id: string
  type: 'create' | 'update' | 'delete'
  collection: string
  docId: string
  data?: any
  timestamp: Timestamp
  retryCount: number
}

export interface OfflineQueue {
  actions: OfflineAction[]
  isProcessing: boolean
  lastSync: Timestamp | null
}