import { Timestamp } from 'firebase/firestore'

// Core Comic interface
export interface Comic {
  id: string
  title: string
  description: string
  creatorId: string
  createdAt: Timestamp
  updatedAt: Timestamp
  published: boolean
  thumbnailUrl: string
  aspectRatio: number // e.g., 2/3 for classic comics
  pageCount: number
  tags: string[]
  
  // Metadata for gallery display
  coverImageUrl: string
  averageRating?: number
  viewCount: number
}

// Comic Page interface with denormalized published status
export interface ComicPage {
  id: string
  comicId: string // Reference to parent comic
  pageIndex: number // Floating-point for efficient reordering
  templateId: string
  aspectRatio: number
  
  // CRITICAL: Denormalized published status for efficient Firestore rules
  isPublished: boolean // Duplicated from parent comic for security rules
  
  // Panel configuration
  panels: PanelData[]
  gutterSettings: GutterSettings
  
  // Timestamps
  createdAt: Timestamp
  updatedAt: Timestamp
}

// Panel data within a page
export interface PanelData {
  id: string
  clipPath: string // CSS clip-path value
  imageUrl?: string
  imageTransform: ImageTransform
  zIndex: number
}

// Image transformation settings
export interface ImageTransform {
  scale: number
  rotation: number
  offsetX: number
  offsetY: number
}

// Gutter settings for panel spacing and styling
export interface GutterSettings {
  width: number
  color: string
  glowIntensity: number // 0-100 for neon glow effect
}

// Page template definition
export interface PageTemplate {
  id: string
  name: string
  description: string
  category: 'grid' | 'hero' | 'slanted' | 'custom'
  
  // Template definition
  panels: TemplatePanelDefinition[]
  defaultGutterSettings: GutterSettings
  
  // Preview and metadata
  thumbnailUrl: string
  popularityScore: number
}

// Template panel definition
export interface TemplatePanelDefinition {
  id: string
  clipPath: string
  defaultZIndex: number
  suggestedAspectRatio?: number
}

// User profile interface
export interface UserProfile {
  id: string // Same as Firebase Auth UID
  email: string
  displayName?: string
  avatarUrl?: string
  createdAt: Timestamp
  updatedAt: Timestamp
  
  // Creator statistics
  comicsCreated: number
  totalViews: number
  followerCount: number
}

// Comic creation/update input types
export interface CreateComicInput {
  title: string
  description: string
  tags: string[]
  aspectRatio: number
}

export interface UpdateComicInput {
  title?: string
  description?: string
  tags?: string[]
  published?: boolean
  thumbnailUrl?: string
  coverImageUrl?: string
}

// Page creation/update input types
export interface CreatePageInput {
  templateId: string
  pageIndex: number
  aspectRatio: number
  isPublished: boolean // Must be provided when creating pages
}

export interface UpdatePageInput {
  templateId?: string
  pageIndex?: number
  panels?: PanelData[]
  gutterSettings?: GutterSettings
  isPublished?: boolean // Can be updated independently
}

// Image upload and processing types
export interface ImageUpload {
  file: File
  panelId: string
  pageId: string
  comicId: string
}

export interface ProcessedImage {
  originalUrl: string
  optimizedUrl: string
  thumbnailUrl: string
  previewUrl: string
  width: number
  height: number
  fileSize: number
}

// Editor state types
export interface EditorState {
  currentComic: Comic | null
  currentPageIndex: number
  pages: ComicPage[]
  selectedTool: EditorTool
  selectedSlot: string | null
  previewMode: boolean
  availableTemplates: PageTemplate[]
  isDirty: boolean // Has unsaved changes
  isLoading: boolean
  error: string | null
}

export type EditorTool = 'select' | 'image' | 'text' | 'gutter'

// Gallery and filtering types
export interface ComicFilters {
  search?: string
  tags?: string[]
  creatorId?: string
  published?: boolean
  sortBy: 'newest' | 'popular' | 'alphabetical' | 'views'
  sortOrder: 'asc' | 'desc'
}

export interface PaginatedComics {
  comics: Comic[]
  hasMore: boolean
  lastDoc?: any // Firestore document snapshot for pagination
  total?: number
}

// Reader state types
export interface ReaderState {
  comic: Comic | null
  pages: ComicPage[]
  currentPageIndex: number
  isLoading: boolean
  error: string | null
  settings: ReaderSettings
}

export interface ReaderSettings {
  autoPlay: boolean
  pageTransitionSpeed: number
  soundEnabled: boolean
  fullscreen: boolean
}

// Error types
export interface ComicError {
  code: string
  message: string
  details?: any
}

// Firebase operation result types
export interface FirebaseOperationResult<T = any> {
  success: boolean
  data?: T
  error?: ComicError
}

// Batch operation types for efficient Firestore writes
export interface BatchOperation {
  type: 'create' | 'update' | 'delete'
  collection: string
  docId: string
  data?: any
}

export interface ComicBatchUpdate {
  comic?: UpdateComicInput
  pages?: Array<{
    id: string
    data: UpdatePageInput
  }>
  operations: BatchOperation[]
}