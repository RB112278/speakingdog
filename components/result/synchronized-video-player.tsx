'use client'

import { useState, useRef, useEffect } from 'react'
import { mergeVideoWithAudio } from '@/lib/utils/video-audio-merger'

interface SynchronizedVideoPlayerProps {
  videoUrl: string
  audioUrl?: string
  dialogue?: string
  poster?: string
  className?: string
  autoPlay?: boolean
}

export function SynchronizedVideoPlayer({ 
  videoUrl, 
  audioUrl, 
  dialogue, 
  poster, 
  className = '', 
  autoPlay = false 
}: SynchronizedVideoPlayerProps) {
  const [mergedVideoUrl, setMergedVideoUrl] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showAudioControls, setShowAudioControls] = useState(true)
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)

  // Attempt to merge video and audio on component mount
  useEffect(() => {
    if (audioUrl && videoUrl && !mergedVideoUrl && !isProcessing) {
      attemptVideoAudioMerge()
    }
  }, [videoUrl, audioUrl])

  const attemptVideoAudioMerge = async () => {
    if (!audioUrl) return
    
    try {
      setIsProcessing(true)
      setError(null)
      
      console.log('🎬 Attempting to merge video with audio...')
      
      const result = await mergeVideoWithAudio({
        videoUrl,
        audioUrl,
        duration: 10
      })
      
      if (result.success && result.videoUrl) {
        setMergedVideoUrl(result.videoUrl)
        setShowAudioControls(false) // Hide separate audio controls since it's merged
        console.log('✅ Video-audio merge successful!')
      } else {
        console.warn('❌ Video-audio merge failed:', result.error)
        setError(result.error || 'Merge failed')
        setShowAudioControls(true) // Keep separate controls as fallback
      }
    } catch (error) {
      console.error('Video-audio merge error:', error)
      setError('Failed to merge video and audio')
      setShowAudioControls(true)
    } finally {
      setIsProcessing(false)
    }
  }

  // Synchronize video and audio playback when using separate elements
  const synchronizePlayback = () => {
    if (audioRef.current && videoRef.current && !mergedVideoUrl) {
      const video = videoRef.current
      const audio = audioRef.current
      
      // Sync audio to video time
      if (Math.abs(audio.currentTime - video.currentTime) > 0.3) {
        audio.currentTime = video.currentTime
      }
    }
  }

  const handleVideoPlay = () => {
    if (audioRef.current && !mergedVideoUrl) {
      audioRef.current.currentTime = videoRef.current?.currentTime || 0
      audioRef.current.play().catch(console.error)
    }
  }

  const handleVideoPause = () => {
    if (audioRef.current && !mergedVideoUrl) {
      audioRef.current.pause()
    }
  }

  const handleVideoSeek = () => {
    synchronizePlayback()
  }

  // Use merged video if available, otherwise use separate video + audio
  const finalVideoUrl = mergedVideoUrl || videoUrl

  return (
    <div className={`relative ${className}`}>
      {/* Main video player */}
      <video
        ref={videoRef}
        src={finalVideoUrl}
        poster={poster}
        controls
        autoPlay={autoPlay}
        className="w-full h-full rounded-lg"
        onPlay={handleVideoPlay}
        onPause={handleVideoPause}
        onSeeked={handleVideoSeek}
        onTimeUpdate={synchronizePlayback}
      >
        Your browser does not support the video element.
      </video>

      {/* Separate audio element for synchronization (hidden when merged) */}
      {audioUrl && !mergedVideoUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="metadata"
          style={{ display: 'none' }}
        />
      )}

      {/* Processing indicator */}
      {isProcessing && (
        <div className="absolute top-2 right-2 bg-blue-500 text-white px-2 py-1 rounded text-xs flex items-center">
          <div className="animate-spin rounded-full h-3 w-3 border-b border-white mr-2"></div>
          Merging audio...
        </div>
      )}

      {/* Success indicator */}
      {mergedVideoUrl && (
        <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded text-xs flex items-center">
          ✅ Audio merged
        </div>
      )}

      {/* Error indicator */}
      {error && !isProcessing && (
        <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs">
          🔄 Synced playback
        </div>
      )}

      {/* Audio controls info (when using separate playback) */}
      {showAudioControls && audioUrl && !mergedVideoUrl && (
        <div className="mt-2 p-2 bg-blue-50 rounded text-xs text-blue-700">
          <div className="flex items-center">
            <span className="mr-2">🎵</span>
            <span>Video and audio are synchronized automatically</span>
          </div>
          {dialogue && (
            <div className="mt-1 text-gray-600">
              💬 &quot;{dialogue.length > 80 ? dialogue.substring(0, 80) + '...' : dialogue}&quot;
            </div>
          )}
        </div>
      )}

      {/* Merged video info */}
      {mergedVideoUrl && dialogue && (
        <div className="mt-2 p-2 bg-green-50 rounded text-xs text-green-700">
          <div className="flex items-center">
            <span className="mr-2">🎬</span>
            <span>Video with synchronized audio</span>
          </div>
          <div className="mt-1 text-gray-600">
            💬 &quot;{dialogue.length > 80 ? dialogue.substring(0, 80) + '...' : dialogue}&quot;
          </div>
        </div>
      )}
    </div>
  )
}