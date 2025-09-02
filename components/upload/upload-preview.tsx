'use client'

import { useState } from 'react'
import Image from 'next/image'

interface UploadPreviewProps {
  file: File
  onRemove: () => void
  onGenerate: () => void
  isGenerating?: boolean
}

export function UploadPreview({ file, onRemove, onGenerate, isGenerating = false }: UploadPreviewProps) {
  const [imageUrl, setImageUrl] = useState(() => URL.createObjectURL(file))

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="w-full max-w-sm mx-4 space-y-4">
      {/* Image preview */}
      <div className="relative bg-white/50 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden">
        <div className="relative aspect-square">
          <Image
            src={imageUrl}
            alt="Pet photo preview"
            fill
            className="object-cover"
          />
        </div>
        
        {/* Remove button */}
        <button
          onClick={onRemove}
          className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center transition-colors duration-200"
        >
          ✕
        </button>

        {/* File info */}
        <div className="p-4 bg-white/80">
          <p className="text-sm font-medium text-gray-700 truncate">{file.name}</p>
          <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={onGenerate}
        disabled={isGenerating}
        className={`w-full font-semibold py-4 rounded-xl shadow-lg transition-all duration-200 ${
          isGenerating
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-xl active:scale-95 text-white'
        }`}
      >
        <div className="flex items-center justify-center space-x-2">
          {isGenerating ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Generating...</span>
            </>
          ) : (
            <>
              <span className="text-xl">🎭</span>
              <span>Generate Pet Voice</span>
            </>
          )}
        </div>
      </button>
    </div>
  )
}