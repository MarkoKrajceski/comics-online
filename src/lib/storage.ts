import { useState, useCallback } from 'react'
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  listAll,
  getMetadata,
  UploadTask,
  UploadTaskSnapshot,
} from 'firebase/storage'
import { storage } from './firebase'
import {
  ImageUpload,
  ProcessedImage,
  UploadProgress,
  STORAGE_PATHS,
  FirebaseOperationResult,
  IMAGE_VALIDATION_RULES,
} from '@/types'
import { validateImageFile, validateImageDimensions } from './validation'

// Storage service for image operations
export class StorageService {
  // Upload image with progress tracking
  static uploadImage(
    upload: ImageUpload,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<FirebaseOperationResult<ProcessedImage>> {
    return new Promise(async (resolve) => {
      try {
        // Validate file before upload
        const fileValidation = validateImageFile(upload.file)
        if (!fileValidation.isValid) {
          resolve({
            success: false,
            error: {
              code: 'INVALID_FILE',
              message: fileValidation.errors[0].message,
              details: fileValidation.errors,
            },
          })
          return
        }

        // Validate dimensions
        const dimensionValidation = await validateImageDimensions(upload.file)
        if (!dimensionValidation.isValid) {
          resolve({
            success: false,
            error: {
              code: 'INVALID_DIMENSIONS',
              message: dimensionValidation.errors[0].message,
              details: dimensionValidation.errors,
            },
          })
          return
        }

        // Generate unique image ID
        const imageId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        const fileExtension = upload.file.name.split('.').pop() || 'jpg'

        // Create storage reference
        const storageRef = ref(
          storage,
          STORAGE_PATHS.original(upload.comicId, imageId, fileExtension)
        )

        // Start upload
        const uploadTask = uploadBytesResumable(storageRef, upload.file)

        // Track progress
        uploadTask.on(
          'state_changed',
          (snapshot: UploadTaskSnapshot) => {
            const progress: UploadProgress = {
              bytesTransferred: snapshot.bytesTransferred,
              totalBytes: snapshot.totalBytes,
              percentage: (snapshot.bytesTransferred / snapshot.totalBytes) * 100,
              state: snapshot.state as any,
            }
            onProgress?.(progress)
          },
          (error) => {
            resolve({
              success: false,
              error: {
                code: 'UPLOAD_FAILED',
                message: 'Failed to upload image',
                details: error,
              },
            })
          },
          async () => {
            try {
              // Get download URL
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref)
              
              // Get image metadata
              const metadata = await getMetadata(uploadTask.snapshot.ref)
              
              // Get image dimensions
              const dimensions = await this.getImageDimensions(upload.file)

              const processedImage: ProcessedImage = {
                originalUrl: downloadURL,
                optimizedUrl: downloadURL, // Will be updated by Cloud Function
                thumbnailUrl: downloadURL, // Will be updated by Cloud Function
                previewUrl: downloadURL, // Will be updated by Cloud Function
                width: dimensions.width,
                height: dimensions.height,
                fileSize: metadata.size,
              }

              resolve({
                success: true,
                data: processedImage,
              })
            } catch (error) {
              resolve({
                success: false,
                error: {
                  code: 'METADATA_FAILED',
                  message: 'Failed to get image metadata',
                  details: error,
                },
              })
            }
          }
        )
      } catch (error) {
        resolve({
          success: false,
          error: {
            code: 'UPLOAD_SETUP_FAILED',
            message: 'Failed to setup upload',
            details: error,
          },
        })
      }
    })
  }

  // Delete image and all its variants
  static async deleteImage(
    comicId: string,
    imageId: string
  ): Promise<FirebaseOperationResult<void>> {
    try {
      const deletePromises = [
        // Delete original (we don't know the extension, so we'll list and delete)
        this.deleteImageVariants(comicId, imageId, 'original'),
        // Delete optimized
        deleteObject(ref(storage, STORAGE_PATHS.optimized(comicId, imageId))),
        // Delete thumbnail
        deleteObject(ref(storage, STORAGE_PATHS.thumbnails(comicId, imageId))),
        // Delete preview
        deleteObject(ref(storage, STORAGE_PATHS.previews(comicId, imageId))),
      ]

      await Promise.allSettled(deletePromises)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'DELETE_FAILED',
          message: 'Failed to delete image',
          details: error,
        },
      }
    }
  }

  // Delete all images for a comic
  static async deleteComicImages(comicId: string): Promise<FirebaseOperationResult<void>> {
    try {
      const comicRef = ref(storage, STORAGE_PATHS.comics(comicId))
      const listResult = await listAll(comicRef)

      // Delete all files in the comic folder
      const deletePromises = listResult.items.map(itemRef => deleteObject(itemRef))
      
      // Delete all subfolders
      const subfolderPromises = listResult.prefixes.map(async (folderRef) => {
        const subList = await listAll(folderRef)
        return Promise.all(subList.items.map(itemRef => deleteObject(itemRef)))
      })

      await Promise.all([...deletePromises, ...subfolderPromises])
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'DELETE_COMIC_IMAGES_FAILED',
          message: 'Failed to delete comic images',
          details: error,
        },
      }
    }
  }

  // Get optimized image URL (after Cloud Function processing)
  static async getOptimizedImageUrl(
    comicId: string,
    imageId: string,
    variant: 'optimized' | 'thumbnail' | 'preview' = 'optimized'
  ): Promise<string | null> {
    try {
      const storageRef = ref(
        storage,
        variant === 'optimized' ? STORAGE_PATHS.optimized(comicId, imageId) :
        variant === 'thumbnail' ? STORAGE_PATHS.thumbnails(comicId, imageId) :
        STORAGE_PATHS.previews(comicId, imageId)
      )
      
      return await getDownloadURL(storageRef)
    } catch (error) {
      // Return null if optimized version doesn't exist yet
      return null
    }
  }

  // Get image dimensions from file
  private static getImageDimensions(file: File): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      const url = URL.createObjectURL(file)

      img.onload = () => {
        URL.revokeObjectURL(url)
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
        })
      }

      img.onerror = () => {
        URL.revokeObjectURL(url)
        reject(new Error('Failed to load image'))
      }

      img.src = url
    })
  }

  // Delete image variants in a folder (for original files with unknown extensions)
  private static async deleteImageVariants(
    comicId: string,
    imageId: string,
    folder: string
  ): Promise<void> {
    try {
      const folderRef = ref(storage, `comics/${comicId}/${folder}`)
      const listResult = await listAll(folderRef)
      
      // Find files that start with the imageId
      const matchingFiles = listResult.items.filter(item => 
        item.name.startsWith(imageId)
      )

      // Delete matching files
      await Promise.all(matchingFiles.map(item => deleteObject(item)))
    } catch (error) {
      // Ignore errors for missing files
    }
  }
}

// Hook for image upload with progress
export function useImageUpload() {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState<UploadProgress | null>(null)
  const [error, setError] = useState<string | null>(null)

  const uploadImage = useCallback(async (
    upload: ImageUpload
  ): Promise<ProcessedImage | null> => {
    try {
      setUploading(true)
      setError(null)
      setProgress(null)

      const result = await StorageService.uploadImage(upload, setProgress)
      
      if (result.success && result.data) {
        return result.data
      } else {
        setError(result.error?.message || 'Upload failed')
        return null
      }
    } catch (err) {
      setError('An unexpected error occurred')
      return null
    } finally {
      setUploading(false)
      setProgress(null)
    }
  }, [])

  const deleteImage = useCallback(async (
    comicId: string,
    imageId: string
  ): Promise<boolean> => {
    try {
      setError(null)
      const result = await StorageService.deleteImage(comicId, imageId)
      
      if (result.success) {
        return true
      } else {
        setError(result.error?.message || 'Delete failed')
        return false
      }
    } catch (err) {
      setError('An unexpected error occurred')
      return false
    }
  }, [])

  return {
    uploadImage,
    deleteImage,
    uploading,
    progress,
    error,
  }
}

// Image optimization utilities
export class ImageOptimizationService {
  // Generate WebP blob from file (client-side optimization)
  static async convertToWebP(
    file: File,
    quality: number = 0.8,
    maxWidth?: number,
    maxHeight?: number
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()

      img.onload = () => {
        let { width, height } = img

        // Calculate new dimensions if max dimensions are specified
        if (maxWidth && width > maxWidth) {
          height = (height * maxWidth) / width
          width = maxWidth
        }
        if (maxHeight && height > maxHeight) {
          width = (width * maxHeight) / height
          height = maxHeight
        }

        canvas.width = width
        canvas.height = height

        // Draw and convert to WebP
        ctx?.drawImage(img, 0, 0, width, height)
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob)
            } else {
              reject(new Error('Failed to convert to WebP'))
            }
          },
          'image/webp',
          quality
        )
      }

      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = URL.createObjectURL(file)
    })
  }

  // Resize image to specific dimensions
  static async resizeImage(
    file: File,
    targetWidth: number,
    targetHeight: number,
    quality: number = 0.8
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()

      img.onload = () => {
        canvas.width = targetWidth
        canvas.height = targetHeight

        // Draw image with new dimensions
        ctx?.drawImage(img, 0, 0, targetWidth, targetHeight)
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob)
            } else {
              reject(new Error('Failed to resize image'))
            }
          },
          'image/webp',
          quality
        )
      }

      img.onerror = () => reject(new Error('Failed to load image'))
      img.src = URL.createObjectURL(file)
    })
  }
}

// Storage quota and usage utilities
export class StorageQuotaService {
  // Check storage usage for a comic
  static async getComicStorageUsage(comicId: string): Promise<number> {
    try {
      const comicRef = ref(storage, STORAGE_PATHS.comics(comicId))
      const listResult = await listAll(comicRef)
      
      let totalSize = 0
      
      // Get metadata for all files
      const metadataPromises = listResult.items.map(async (itemRef) => {
        try {
          const metadata = await getMetadata(itemRef)
          return metadata.size
        } catch {
          return 0
        }
      })

      // Get metadata for files in subfolders
      const subfolderPromises = listResult.prefixes.map(async (folderRef) => {
        const subList = await listAll(folderRef)
        const subMetadataPromises = subList.items.map(async (itemRef) => {
          try {
            const metadata = await getMetadata(itemRef)
            return metadata.size
          } catch {
            return 0
          }
        })
        const sizes = await Promise.all(subMetadataPromises)
        return sizes.reduce((sum, size) => sum + size, 0)
      })

      const [fileSizes, subfolderSizes] = await Promise.all([
        Promise.all(metadataPromises),
        Promise.all(subfolderPromises),
      ])

      totalSize = fileSizes.reduce((sum, size) => sum + size, 0) +
                  subfolderSizes.reduce((sum, size) => sum + size, 0)

      return totalSize
    } catch (error) {
      return 0
    }
  }

  // Format bytes to human readable format
  static formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes'
    
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }
}