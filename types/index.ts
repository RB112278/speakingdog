export interface PetJoke {
  id: string
  user_id?: string
  photo_url: string
  joke: string
  pet_type?: string
  created_at: string
}

export interface CreatePetJokeDTO {
  photo_url: string
  joke: string
  pet_type?: string
  user_id?: string
}

export interface UploadResponse {
  success: boolean
  data?: {
    url: string
    path: string
  }
  error?: string
}

export interface GenerateResponse {
  success: boolean
  data?: PetJoke
  error?: string
}