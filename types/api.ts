export interface APIResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface GenerateJokeRequest {
  imageUrl: string
  petType?: string
}

export interface UploadImageRequest {
  file: File
}