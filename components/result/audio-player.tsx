'use client'

import { useState, useRef, useEffect } from 'react'

interface AudioPlayerProps {
  text: string
  petType?: 'dog' | 'cat' | 'auto'
  className?: string
  onPlayingChange?: (isPlaying: boolean) => void
}

export function AudioPlayer({ text, petType = 'auto', className = '', onPlayingChange }: AudioPlayerProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement>(null)

  const generateAndPlayAudio = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch('/api/voice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, petType }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate voice')
      }

      const audioBlob = await response.blob()
      const url = URL.createObjectURL(audioBlob)
      setAudioUrl(url)

      // Play the audio
      if (audioRef.current) {
        audioRef.current.src = url
        await audioRef.current.play()
        setIsPlaying(true)
        onPlayingChange?.(true)
      }

    } catch (error) {
      console.error('Audio generation error:', error)
      setError(error instanceof Error ? error.message : 'Failed to generate voice')
    } finally {
      setIsLoading(false)
    }
  }

  const togglePlayPause = async () => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
      onPlayingChange?.(false)
    } else {
      if (audioUrl) {
        await audioRef.current.play()
        setIsPlaying(true)
        onPlayingChange?.(true)
      } else {
        await generateAndPlayAudio()
      }
    }
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const handleEnded = () => {
      setIsPlaying(false)
      onPlayingChange?.(false)
    }
    const handleError = () => {
      setError('Audio playback failed')
      setIsPlaying(false)
      onPlayingChange?.(false)
    }

    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('error', handleError)

    return () => {
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('error', handleError)
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl)
      }
    }
  }, [audioUrl])

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <button
        onClick={togglePlayPause}
        disabled={isLoading}
        className={`flex items-center justify-center w-12 h-12 rounded-full shadow-lg transition-all duration-200 active:scale-95 ${
          isLoading 
            ? 'bg-gray-400 cursor-not-allowed' 
            : 'bg-gradient-to-r from-purple-500 to-pink-600 hover:shadow-xl text-white'
        }`}
      >
        {isLoading ? (
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
        ) : isPlaying ? (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        ) : (
          <svg className="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
          </svg>
        )}
      </button>

      <div className="flex-1">
        <p className="text-sm font-medium text-gray-700">
          {isLoading ? 'Generating voice...' : isPlaying ? 'Playing...' : 'Tap to hear your pet speak!'}
        </p>
        {error && (
          <p className="text-xs text-red-500 mt-1">{error}</p>
        )}
      </div>

      <audio ref={audioRef} preload="none" />
    </div>
  )
}