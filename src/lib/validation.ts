import {
  ValidationResult,
  ValidationError,
  ValidationSchema,
  FieldValidationRule,
  VALIDATION_ERROR_CODES,
  VALIDATION_PATTERNS,
  COMIC_VALIDATION_RULES,
  IMAGE_VALIDATION_RULES,
  CreateComicInput,
  UpdateComicInput,
  CreatePageInput,
  UpdatePageInput,
} from '@/types'

// Generic validation function
export function validateField<T>(
  value: T,
  rule: FieldValidationRule<T>,
  fieldName: string
): ValidationError | null {
  // Required validation
  if (rule.required && (value === null || value === undefined || value === '')) {
    return {
      field: fieldName,
      message: `${fieldName} is required`,
      code: VALIDATION_ERROR_CODES.REQUIRED,
    }
  }

  // Skip other validations if value is empty and not required
  if (!rule.required && (value === null || value === undefined || value === '')) {
    return null
  }

  // String validations
  if (typeof value === 'string') {
    if (rule.minLength && value.length < rule.minLength) {
      return {
        field: fieldName,
        message: `${fieldName} must be at least ${rule.minLength} characters`,
        code: VALIDATION_ERROR_CODES.TOO_SHORT,
      }
    }

    if (rule.maxLength && value.length > rule.maxLength) {
      return {
        field: fieldName,
        message: `${fieldName} must be no more than ${rule.maxLength} characters`,
        code: VALIDATION_ERROR_CODES.TOO_LONG,
      }
    }

    if (rule.pattern && !rule.pattern.test(value)) {
      return {
        field: fieldName,
        message: `${fieldName} format is invalid`,
        code: VALIDATION_ERROR_CODES.INVALID_FORMAT,
      }
    }
  }

  // Custom validation
  if (rule.custom) {
    const customError = rule.custom(value)
    if (customError) {
      return customError
    }
  }

  return null
}

// Validate object against schema
export function validateObject<T extends Record<string, any>>(
  data: T,
  schema: ValidationSchema<T>
): ValidationResult {
  const errors: ValidationError[] = []

  for (const [fieldName, rule] of Object.entries(schema)) {
    if (rule) {
      const value = data[fieldName as keyof T]
      const error = validateField(value, rule, fieldName)
      if (error) {
        errors.push(error)
      }
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

// Comic validation schemas
export const createComicSchema: ValidationSchema<CreateComicInput> = {
  title: {
    required: true,
    minLength: COMIC_VALIDATION_RULES.title.minLength,
    maxLength: COMIC_VALIDATION_RULES.title.maxLength,
    pattern: VALIDATION_PATTERNS.SAFE_STRING,
  },
  description: {
    required: false,
    maxLength: COMIC_VALIDATION_RULES.description.maxLength,
  },
  tags: {
    required: false,
    custom: (tags: string[]) => {
      if (tags.length > COMIC_VALIDATION_RULES.tags.maxCount) {
        return {
          field: 'tags',
          message: `Maximum ${COMIC_VALIDATION_RULES.tags.maxCount} tags allowed`,
          code: VALIDATION_ERROR_CODES.TOO_MANY_ITEMS,
        }
      }

      for (const tag of tags) {
        if (tag.length > COMIC_VALIDATION_RULES.tags.maxLength) {
          return {
            field: 'tags',
            message: `Tag "${tag}" is too long (max ${COMIC_VALIDATION_RULES.tags.maxLength} characters)`,
            code: VALIDATION_ERROR_CODES.TOO_LONG,
          }
        }
      }

      return null
    },
  },
  aspectRatio: {
    required: true,
    custom: (ratio: number) => {
      if (ratio <= 0 || ratio > 10) {
        return {
          field: 'aspectRatio',
          message: 'Aspect ratio must be between 0 and 10',
          code: VALIDATION_ERROR_CODES.INVALID_FORMAT,
        }
      }
      return null
    },
  },
}

export const updateComicSchema: ValidationSchema<UpdateComicInput> = {
  title: {
    required: false,
    minLength: COMIC_VALIDATION_RULES.title.minLength,
    maxLength: COMIC_VALIDATION_RULES.title.maxLength,
    pattern: VALIDATION_PATTERNS.SAFE_STRING,
  },
  description: {
    required: false,
    maxLength: COMIC_VALIDATION_RULES.description.maxLength,
  },
  tags: {
    required: false,
    custom: (tags?: string[]) => {
      if (!tags) return null
      
      if (tags.length > COMIC_VALIDATION_RULES.tags.maxCount) {
        return {
          field: 'tags',
          message: `Maximum ${COMIC_VALIDATION_RULES.tags.maxCount} tags allowed`,
          code: VALIDATION_ERROR_CODES.TOO_MANY_ITEMS,
        }
      }

      for (const tag of tags) {
        if (tag.length > COMIC_VALIDATION_RULES.tags.maxLength) {
          return {
            field: 'tags',
            message: `Tag "${tag}" is too long (max ${COMIC_VALIDATION_RULES.tags.maxLength} characters)`,
            code: VALIDATION_ERROR_CODES.TOO_LONG,
          }
        }
      }

      return null
    },
  },
}

// Page validation schemas
export const createPageSchema: ValidationSchema<CreatePageInput> = {
  templateId: {
    required: true,
    minLength: 1,
  },
  pageIndex: {
    required: true,
    custom: (index: number) => {
      if (index < 0) {
        return {
          field: 'pageIndex',
          message: 'Page index must be non-negative',
          code: VALIDATION_ERROR_CODES.INVALID_FORMAT,
        }
      }
      return null
    },
  },
  aspectRatio: {
    required: true,
    custom: (ratio: number) => {
      if (ratio <= 0 || ratio > 10) {
        return {
          field: 'aspectRatio',
          message: 'Aspect ratio must be between 0 and 10',
          code: VALIDATION_ERROR_CODES.INVALID_FORMAT,
        }
      }
      return null
    },
  },
  isPublished: {
    required: true,
  },
}

// File validation functions
export function validateImageFile(file: File): ValidationResult {
  const errors: ValidationError[] = []

  // Check file type
  if (!IMAGE_VALIDATION_RULES.allowedTypes.includes(file.type)) {
    errors.push({
      field: 'file',
      message: `File type ${file.type} is not allowed. Allowed types: ${IMAGE_VALIDATION_RULES.allowedTypes.join(', ')}`,
      code: VALIDATION_ERROR_CODES.INVALID_FILE_TYPE,
    })
  }

  // Check file size
  if (file.size > IMAGE_VALIDATION_RULES.maxSize) {
    const maxSizeMB = IMAGE_VALIDATION_RULES.maxSize / (1024 * 1024)
    errors.push({
      field: 'file',
      message: `File size ${(file.size / (1024 * 1024)).toFixed(2)}MB exceeds maximum allowed size of ${maxSizeMB}MB`,
      code: VALIDATION_ERROR_CODES.FILE_TOO_LARGE,
    })
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

export async function validateImageDimensions(file: File): Promise<ValidationResult> {
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(url)
      const errors: ValidationError[] = []

      const { width, height } = img
      const rules = IMAGE_VALIDATION_RULES

      if (rules.minDimensions) {
        if (width < rules.minDimensions.width || height < rules.minDimensions.height) {
          errors.push({
            field: 'dimensions',
            message: `Image dimensions ${width}x${height} are too small. Minimum: ${rules.minDimensions.width}x${rules.minDimensions.height}`,
            code: VALIDATION_ERROR_CODES.INVALID_DIMENSIONS,
          })
        }
      }

      if (rules.maxDimensions) {
        if (width > rules.maxDimensions.width || height > rules.maxDimensions.height) {
          errors.push({
            field: 'dimensions',
            message: `Image dimensions ${width}x${height} are too large. Maximum: ${rules.maxDimensions.width}x${rules.maxDimensions.height}`,
            code: VALIDATION_ERROR_CODES.INVALID_DIMENSIONS,
          })
        }
      }

      resolve({
        isValid: errors.length === 0,
        errors,
      })
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve({
        isValid: false,
        errors: [{
          field: 'file',
          message: 'Invalid image file',
          code: VALIDATION_ERROR_CODES.INVALID_FORMAT,
        }],
      })
    }

    img.src = url
  })
}

// Sanitization functions
export function sanitizeString(
  input: string,
  options: {
    stripHtml?: boolean
    trimWhitespace?: boolean
    maxLength?: number
  } = {}
): string {
  let result = input

  if (options.trimWhitespace !== false) {
    result = result.trim()
  }

  if (options.stripHtml) {
    result = result.replace(/<[^>]*>/g, '')
  }

  if (options.maxLength) {
    result = result.substring(0, options.maxLength)
  }

  return result
}

export function sanitizeTags(tags: string[]): string[] {
  return tags
    .map(tag => sanitizeString(tag, { stripHtml: true, maxLength: COMIC_VALIDATION_RULES.tags.maxLength }))
    .filter(tag => tag.length > 0)
    .slice(0, COMIC_VALIDATION_RULES.tags.maxCount)
}

// Validation helper functions
export function getValidationErrorMessage(error: ValidationError): string {
  return error.message
}

export function hasValidationErrors(result: ValidationResult): boolean {
  return !result.isValid
}

export function getFieldErrors(result: ValidationResult, fieldName: string): string[] {
  return result.errors
    .filter(error => error.field === fieldName)
    .map(error => error.message)
}