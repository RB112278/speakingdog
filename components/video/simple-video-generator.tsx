'use client'

import { useState } from 'react'
import { SynchronizedVideoPlayer } from '../result/synchronized-video-player'

interface SimpleVideoGeneratorProps {
  imageUrl: string
  publicImageUrl?: string
  onBack: () => void
  className?: string
}

interface VideoJob {
  jobId: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  videoUrl?: string
  provider?: 'runwayml' | 'luma' | 'pika' | 'demo'
  dialogue?: string
  audioUrl?: string
  error?: string
}

export function SimpleVideoGenerator({ imageUrl, publicImageUrl, onBack, className = '' }: SimpleVideoGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [videoJob, setVideoJob] = useState<VideoJob | null>(null)
  const [progress, setProgress] = useState(0)
  const [statusMessage, setStatusMessage] = useState('')

  const generateVideo = async () => {
    console.log('Generate video clicked!')
    console.log('Image URL:', imageUrl)
    console.log('Public Image URL:', publicImageUrl)
    
    try {
      setIsGenerating(true)
      setProgress(10)
      setStatusMessage('Creating your speaking dog video with voice...')

      // Check if we have a public URL for AI services
      const urlToUse = publicImageUrl || imageUrl
      console.log('URL to use:', urlToUse)
      
      if (!publicImageUrl && imageUrl.startsWith('blob:')) {
        console.warn('Only blob URL available, proceeding with fallback...')
        setStatusMessage('Preparing image for AI processing...')
        setProgress(5)
      }

      console.log('Making API request to /api/video/generate')
      const response = await fetch('/api/video/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageUrl: urlToUse,
          dialogue: '', // Let OpenAI generate natural dialogue
          duration: 10, // Increased to 10 seconds for better talking experience
          generateVoice: true // Enable ElevenLabs voice generation
        }),
      })

      console.log('API response status:', response.status)
      const data = await response.json()
      console.log('API response data:', data)

      if (data.success) {
        setVideoJob({
          jobId: data.data.jobId,
          status: data.data.status,
          videoUrl: data.data.videoUrl,
          provider: data.data.provider,
          dialogue: data.data.dialogue,
          audioUrl: data.data.audioUrl
        })
        setProgress(20)
        if (data.data.provider === 'demo') {
          setStatusMessage('🎭 Demo mode: Simulating AI video generation...')
        } else {
          setStatusMessage('AI video and voice generation started...')
        }

        if (data.data.status !== 'completed') {
          pollVideoStatus(data.data.jobId, data.data.provider)
        } else if (data.data.status === 'completed' && data.data.videoUrl) {
          // Enhanced lip sync completed immediately
          console.log('✅ Enhanced lip sync completed immediately!')
          setVideoJob(prev => ({ ...prev!, videoUrl: data.data.videoUrl }))
          handleVideoReady(data.data.videoUrl)
        }
      } else {
        console.error('API returned error:', data.error)
        throw new Error(data.error || 'Failed to start video generation')
      }

    } catch (error) {
      console.error('Video generation error:', error)
      console.error('Error details:', error instanceof Error ? error.message : String(error))
      
      // Show user-friendly error message
      let userMessage = 'Failed to generate video - please try again'
      if (error instanceof Error) {
        if (error.message.includes('cloud storage')) {
          userMessage = '📡 Upload failed - check your internet connection and try again'
        } else if (error.message.includes('API')) {
          userMessage = '🔧 Service temporarily unavailable - please try again in a moment'
        } else {
          userMessage = error.message
        }
      }
      
      setStatusMessage(userMessage)
      setIsGenerating(false)
      setProgress(0)
      
      // Auto-reset after 3 seconds to allow retry
      setTimeout(() => {
        setStatusMessage('')
      }, 3000)
    }
  }

  const pollVideoStatus = async (jobId: string, provider?: string) => {
    let attempts = 0
    const maxAttempts = 60
    
    const poll = async () => {
      try {
        const response = await fetch(`/api/video/status/${jobId}${provider ? `?provider=${provider}` : ''}`)
        const data = await response.json()

        if (data.success) {
          const { status, videoUrl, error } = data.data
          
          setVideoJob(prev => prev ? { ...prev, status, videoUrl, error } : null)
          
          if (status === 'processing') {
            const progressIncrement = Math.min(70, 20 + (attempts * 2))
            setProgress(progressIncrement)
            setStatusMessage('AI is creating your speaking dog video with voice...')
          }

          if (status === 'completed' && videoUrl) {
            handleVideoReady(videoUrl)
            return
          }

          if (status === 'failed') {
            setStatusMessage(error || 'Video generation failed')
            setIsGenerating(false)
            return
          }

          if (status === 'processing' && attempts < maxAttempts) {
            attempts++
            setTimeout(poll, 5000)
          } else if (attempts >= maxAttempts) {
            setStatusMessage('Video generation is taking longer than expected.')
            setIsGenerating(false)
          }
        }

      } catch (error) {
        console.error('Status polling error:', error)
        if (attempts < 3) {
          attempts++
          setTimeout(poll, 5000)
        } else {
          setStatusMessage('Connection error. Please try again.')
          setIsGenerating(false)
        }
      }
    }

    poll()
  }

  const handleVideoReady = (videoUrl: string) => {
    setProgress(100)
    setStatusMessage('Your speaking dog video with voice is ready!')
    setIsGenerating(false)
  }

  const handleShare = async () => {
    const shareText = `Check out my speaking dog video! 🐕🎬\n\nGenerated with AI by Speaking Dog`

    if (navigator.share && videoJob?.videoUrl) {
      try {
        await navigator.share({
          title: 'Speaking Dog Video',
          text: shareText,
          url: videoJob.videoUrl
        })
      } catch (error) {
        console.log('Share cancelled')
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText + `\n\n${window.location.origin}`)
        alert('Link copied to clipboard! 📋')
      } catch (error) {
        console.error('Copy failed:', error)
      }
    }
  }

  return (
    <div className={`w-full max-w-md mx-4 space-y-6 ${className}`}>
      {!videoJob?.videoUrl ? (
        <div className="relative">
          {/* Photo preview with generate button */}
          <div className="relative bg-white/50 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden aspect-square">
            <img 
              src={imageUrl} 
              alt="Your dog" 
              className="w-full h-full object-cover"
            />
            
            {!isGenerating ? (
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center">
                <div className="text-center mb-6">
                  <h3 className="text-white text-lg font-bold mb-2">Ready to create your speaking dog video?</h3>
                  <p className="text-white/80 text-sm">AI will make your dog speak with voice and realistic lip movements!</p>
                  <p className="text-white/60 text-xs mt-2">⏱️ Processing takes 60-180 seconds for 10s video + voice</p>
                </div>
                
                <button
                  onClick={generateVideo}
                  disabled={isGenerating}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">🎬🎵</span>
                    <span>Create Video + Voice</span>
                  </div>
                </button>
              </div>
            ) : (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white">
                {/* Progress circle */}
                <div className="relative w-20 h-20 mb-4">
                  <svg className="w-20 h-20 transform -rotate-90">
                    <circle
                      cx="40"
                      cy="40"
                      r="35"
                      fill="none"
                      stroke="rgba(255,255,255,0.3)"
                      strokeWidth="4"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="35"
                      fill="none"
                      stroke="white"
                      strokeWidth="4"
                      strokeDasharray={`${2 * Math.PI * 35}`}
                      strokeDashoffset={`${2 * Math.PI * 35 * (1 - progress / 100)}`}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-bold">{progress}%</span>
                  </div>
                </div>
                
                <p className="text-center text-sm px-4 mb-2">
                  {statusMessage}
                </p>
                {!statusMessage.includes('failed') && !statusMessage.includes('error') ? (
                  <p className="text-center text-xs text-gray-300 px-4">
                    ⏳ Please wait - this usually takes 60-180 seconds for better quality
                  </p>
                ) : (
                  <p className="text-center text-xs text-red-300 px-4">
                    ❌ Something went wrong - try again in a moment
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        videoJob.videoUrl && (
          <div className="space-y-4">
            {/* Synchronized video player with merged or synced audio */}
            <SynchronizedVideoPlayer 
              videoUrl={videoJob.videoUrl}
              audioUrl={videoJob.audioUrl}
              dialogue={videoJob.dialogue}
              poster={imageUrl}
              className="aspect-square"
              autoPlay={true}
            />
            
            <div className="text-center space-y-3">
              <p className="text-green-600 font-medium">
                🎉 Your speaking dog video is ready!
              </p>
              <p className="text-sm text-blue-600">
                🎬 Video with synchronized voice from ElevenLabs AI
              </p>
              
              {/* Action buttons */}
              <div className="flex space-x-3">
                <button
                  onClick={handleShare}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  📤 Share
                </button>
                <button
                  onClick={onBack}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  📷 New Photo
                </button>
              </div>
            </div>
          </div>
        )
      )}
      
      {/* Back button when not generating */}
      {!isGenerating && !videoJob?.videoUrl && (
        <button
          onClick={onBack}
          className="w-full bg-gray-100 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-200 transition-colors"
        >
          ← Back to Camera
        </button>
      )}
    </div>
  )
}