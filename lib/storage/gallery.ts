export interface GalleryPhoto {
  id: string
  url: string
  publicUrl?: string // For external AI services
  filename: string
  timestamp: string
}

// Simple in-memory gallery for now (could be upgraded to localStorage or database later)
let photoGallery: GalleryPhoto[] = []

export function saveToGallery(file: File, url: string, publicUrl?: string): GalleryPhoto {
  const photo: GalleryPhoto = {
    id: Date.now().toString(),
    url,
    publicUrl,
    filename: file.name,
    timestamp: new Date().toISOString()
  }
  
  photoGallery.unshift(photo) // Add to beginning of array
  
  // Keep only last 20 photos to prevent memory issues
  if (photoGallery.length > 20) {
    photoGallery = photoGallery.slice(0, 20)
  }
  
  return photo
}

export function getGallery(): GalleryPhoto[] {
  return photoGallery
}

export function getPhotoById(id: string): GalleryPhoto | undefined {
  return photoGallery.find(photo => photo.id === id)
}

export function removeFromGallery(id: string): boolean {
  const initialLength = photoGallery.length
  photoGallery = photoGallery.filter(photo => photo.id !== id)
  return photoGallery.length < initialLength
}