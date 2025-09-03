'use client'

import { useState } from 'react'
import { UploadZone } from '@/components/upload/upload-zone'
import { SimpleVideoGenerator } from '@/components/video/simple-video-generator'
import { saveToGallery, type GalleryPhoto } from '@/lib/storage/gallery'

export default function Home() {
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null)

  const handleFileSelect = async (file: File) => {
    console.log('Photo selected:', file.name)
    
    try {
      // Convert file to data URL for immediate use
      const dataUrl = URL.createObjectURL(file)
      
      // Convert to base64 for AI APIs (no cloud storage needed!)
      let base64Url: string | undefined
      try {
        console.log('Converting image to base64 for AI APIs...')
        base64Url = await fileToBase64(file)
        console.log('✅ Base64 conversion successful')
      } catch (base64Error) {
        console.warn('❌ Base64 conversion failed:', base64Error)
      }
      
      // Save to gallery with both local and base64 URLs
      const galleryPhoto = saveToGallery(file, dataUrl, base64Url)
      setSelectedPhoto(galleryPhoto)
    } catch (error) {
      console.error('Error handling file selection:', error)
      alert('Failed to process photo. Please try again.')
    }
  }
  
  // Helper function to convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result)
        } else {
          reject(new Error('Failed to convert file to base64'))
        }
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  }

  const handleBackToCamera = () => {
    setSelectedPhoto(null)
  }

  const handleCameraCapture = () => {
    console.log('Camera capture initiated')
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center min-h-[90vh] text-center">
          <h1 className="text-4xl sm:text-6xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Speaking Dog 🐕
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-2xl px-4">
            Take a photo of your dog and watch AI create an amazing speaking video! 
            Your dog will appear to talk naturally with realistic mouth movements.
          </p>
          
          {/* Show video generator if photo selected, otherwise show upload */}
          {selectedPhoto ? (
            <SimpleVideoGenerator
              imageUrl={selectedPhoto.url}
              publicImageUrl={selectedPhoto.publicUrl}
              onBack={handleBackToCamera}
            />
          ) : (
            <>
              <UploadZone
                onFileSelect={handleFileSelect}
                onCameraCapture={handleCameraCapture}
              />

              <div className="mt-6 text-sm text-gray-500 px-4">
                <p>📱 Supports JPG, PNG, WebP • Max 10MB</p>
                <p className="mt-1">🎬 AI creates realistic speaking dog videos!</p>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  )
}