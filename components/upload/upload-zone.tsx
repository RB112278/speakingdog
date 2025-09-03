'use client'

import { useCallback, useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'

interface UploadZoneProps {
  onFileSelect: (file: File) => void
  onCameraCapture: () => void
}

export function UploadZone({ onFileSelect, onCameraCapture }: UploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const [isDragOver, setIsDragOver] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0])
    }
    setIsDragOver(false)
  }, [onFileSelect])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDragEnter: () => setIsDragOver(true),
    onDragLeave: () => setIsDragOver(false),
    onDropRejected: (rejectedFiles) => {
      console.log('Files rejected:', rejectedFiles)
      alert(`File rejected: ${rejectedFiles[0]?.errors[0]?.message || 'Invalid file'}`)
    },
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.heic', '.heif']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false
  })

  const handleCameraClick = async () => {
    try {
      // First try to use the camera API if available
      if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
        // For now, we'll still use the file input but with better camera access
        if (cameraInputRef.current) {
          cameraInputRef.current.click()
        }
      } else {
        // Fallback to file input
        if (cameraInputRef.current) {
          cameraInputRef.current.click()
        }
      }
    } catch (error) {
      console.error('Camera access error:', error)
      // Fallback to file input
      if (cameraInputRef.current) {
        cameraInputRef.current.click()
      }
    }
  }

  const handleCameraCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('Camera capture event triggered', event.target.files)
    const file = event.target.files?.[0]
    if (file) {
      console.log('File selected:', file.name, file.size, file.type)
      onFileSelect(file)
      // Clear the input so the same file can be selected again
      event.target.value = ''
    } else {
      console.log('No file selected from camera')
    }
  }

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      onFileSelect(file)
    }
  }

  return (
    <div className="w-full max-w-sm mx-4 space-y-4">
      {/* Camera button */}
      <button 
        onClick={handleCameraClick}
        className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95"
      >
        <div className="flex items-center justify-center space-x-2">
          <span className="text-2xl">📷</span>
          <span>Take Photo</span>
        </div>
      </button>

      {/* Hidden camera input */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleCameraCapture}
      />

      {/* Upload area */}
      <div 
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 bg-white/50 backdrop-blur-sm shadow-lg cursor-pointer ${
          isDragActive || isDragOver 
            ? 'border-blue-400 bg-blue-50/80 scale-105' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onClick={handleUploadClick}
      >
        <input {...getInputProps()} />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileSelect}
        />
        <div className={`text-4xl mb-3 transition-transform duration-200 ${isDragActive ? 'scale-110' : ''}`}>
          {isDragActive ? '📥' : '📁'}
        </div>
        <p className="text-gray-700 font-medium mb-1">
          {isDragActive ? 'Drop your photo here!' : 'Upload from Gallery'}
        </p>
        <p className="text-sm text-gray-500">
          {isDragActive ? 'Release to upload' : 'Tap or drag & drop photos here'}
        </p>
      </div>
    </div>
  )
}