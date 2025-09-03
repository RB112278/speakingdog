'use client'

import { useState, useRef, useEffect } from 'react'

interface SimpleAudioPlayerProps {
  audioUrl: string
  className?: string
  onPlayingChange?: (isPlaying: boolean) => void
}

export function SimpleAudioPlayer({ audioUrl, className = '', onPlayingChange }: SimpleAudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement>(null)

  const togglePlayPause = async () => {
    if (!audioRef.current) return

    try {
      if (isPlaying) {
        audioRef.current.pause()
        setIsPlaying(false)
        onPlayingChange?.(false)
      } else {
        await audioRef.current.play()
        setIsPlaying(true)
        onPlayingChange?.(true)
      }
    } catch (error) {
      console.error('Audio playback error:', error)
      setError('Audio playback failed')
      setIsPlaying(false)
      onPlayingChange?.(false)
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

    const handleCanPlay = () => {
      setError(null)
    }

    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('error', handleError)
    audio.addEventListener('canplay', handleCanPlay)

    return () => {
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('error', handleError)
      audio.removeEventListener('canplay', handleCanPlay)
    }
  }, [audioUrl])

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <button
        onClick={togglePlayPause}
        disabled={!audioUrl || !!error}
        className={`flex items-center justify-center w-12 h-12 rounded-full shadow-lg transition-all duration-200 active:scale-95 ${
          !audioUrl || error
            ? 'bg-gray-400 cursor-not-allowed' 
            : 'bg-gradient-to-r from-purple-500 to-pink-600 hover:shadow-xl text-white'
        }`}
      >
        {isPlaying ? (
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
          {error ? 'Audio unavailable' : isPlaying ? 'Playing voice...' : 'Tap to hear your pet speak!'}
        </p>
        {error && (
          <p className="text-xs text-red-500 mt-1">{error}</p>
        )}
      </div>

      <audio ref={audioRef} src={audioUrl} preload="metadata" />
    </div>
  )
}