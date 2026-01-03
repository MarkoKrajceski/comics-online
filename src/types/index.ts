// Main types export file
export * from './comic'
export * from './firebase'
export * from './validation'

// Re-export commonly used Firebase types
export type {
  Timestamp,
  DocumentReference,
  QueryDocumentSnapshot,
  DocumentSnapshot,
  CollectionReference,
  Query,
  WriteBatch,
} from 'firebase/firestore'

export type {
  User,
  AuthError,
} from 'firebase/auth'

export type {
  StorageReference,
  UploadTask,
  UploadTaskSnapshot,
} from 'firebase/storage'