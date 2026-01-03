// Validation schemas and utility types for data integrity

// File upload validation
export interface FileValidationRules {
  maxSize: number // in bytes
  allowedTypes: string[]
  maxDimensions?: {
    width: number
    height: number
  }
  minDimensions?: {
    width: number
    height: number
  }
}

export const IMAGE_VALIDATION_RULES: FileValidationRules = {
  maxSize: 10 * 1024 * 1024, // 10MB
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  maxDimensions: {
    width: 4000,
    height: 6000
  },
  minDimensions: {
    width: 100,
    height: 100
  }
}

// Comic validation rules
export interface ComicValidationRules {
  title: {
    minLength: number
    maxLength: number
  }
  description: {
    minLength: number
    maxLength: number
  }
  tags: {
    maxCount: number
    maxLength: number
  }
  pages: {
    maxCount: number
  }
}

export const COMIC_VALIDATION_RULES: ComicValidationRules = {
  title: {
    minLength: 1,
    maxLength: 100
  },
  description: {
    minLength: 0,
    maxLength: 1000
  },
  tags: {
    maxCount: 10,
    maxLength: 30
  },
  pages: {
    maxCount: 100
  }
}

// Validation result types
export interface ValidationResult {
  isValid: boolean
  errors: ValidationError[]
}

export interface ValidationError {
  field: string
  message: string
  code: string
}

// Common validation error codes
export const VALIDATION_ERROR_CODES = {
  REQUIRED: 'REQUIRED',
  TOO_SHORT: 'TOO_SHORT',
  TOO_LONG: 'TOO_LONG',
  INVALID_FORMAT: 'INVALID_FORMAT',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  INVALID_DIMENSIONS: 'INVALID_DIMENSIONS',
  TOO_MANY_ITEMS: 'TOO_MANY_ITEMS',
} as const

// Sanitization types
export interface SanitizationOptions {
  stripHtml?: boolean
  trimWhitespace?: boolean
  toLowerCase?: boolean
  removeSpecialChars?: boolean
}

// Form validation state
export interface FormValidationState<T> {
  values: T
  errors: Record<keyof T, string[]>
  touched: Record<keyof T, boolean>
  isValid: boolean
  isSubmitting: boolean
}

// Field validation rules
export interface FieldValidationRule<T = any> {
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  custom?: (value: T) => ValidationError | null
}

// Validation schema type
export type ValidationSchema<T> = {
  [K in keyof T]?: FieldValidationRule<T[K]>
}

// Common regex patterns
export const VALIDATION_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  HEX_COLOR: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
  SAFE_STRING: /^[a-zA-Z0-9\s\-_.,!?()]+$/,
} as const