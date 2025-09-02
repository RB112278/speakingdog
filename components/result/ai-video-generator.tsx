'use client'

import { useState, useEffect } from 'react'
import { VideoPlayer } from './video-player'

interface AIVideoGeneratorProps {
  imageUrl: string
  dialogue: string
  onVideoReady?: (videoUrl: string) => void
  className?: string
}

interface VideoJob {
  jobId: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  videoUrl?: string
  error?: string
}

export function AIVideoGenerator({ imageUrl, dialogue, onVideoReady, className = '' }: AIVideoGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [videoJob, setVideoJob] = useState<VideoJob | null>(null)
  const [progress, setProgress] = useState(0)
  const [statusMessage, setStatusMessage] = useState('')

  const generateVideo = async () => {
    try {
      setIsGenerating(true)
      setProgress(10)
      setStatusMessage('Initiating AI video generation...')

      const response = await fetch('/api/video/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageUrl,
          dialogue,
          duration: 5
        }),
      })

      const data = await response.json()

      if (data.success) {
        setVideoJob({
          jobId: data.data.jobId,
          status: data.data.status,
          videoUrl: data.data.videoUrl
        })
        setProgress(20)
        setStatusMessage('Video generation started...')

        // Start polling for status if needed
        if (data.data.status !== 'completed') {
          pollVideoStatus(data.data.jobId)
        } else if (data.data.videoUrl) {
          handleVideoReady(data.data.videoUrl)
        }
      } else {
        throw new Error(data.error || 'Failed to start video generation')
      }

    } catch (error) {
      console.error('Video generation error:', error)
      setStatusMessage(error instanceof Error ? error.message : 'Failed to generate video')
      setIsGenerating(false)
    }
  }

  const pollVideoStatus = async (jobId: string) => {
    let attempts = 0
    const maxAttempts = 60 // 5 minutes max (5 second intervals)
    
    const poll = async () => {
      try {
        const response = await fetch(`/api/video/status/${jobId}`)
        const data = await response.json()

        if (data.success) {
          const { status, videoUrl, error } = data.data
          
          setVideoJob(prev => prev ? { ...prev, status, videoUrl, error } : null)
          
          // Update progress based on status
          if (status === 'processing') {
            const progressIncrement = Math.min(70, 20 + (attempts * 2))
            setProgress(progressIncrement)
            setStatusMessage('AI is creating your talking pet video...')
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

          // Continue polling if still processing
          if (status === 'processing' && attempts < maxAttempts) {
            attempts++
            setTimeout(poll, 5000) // Poll every 5 seconds
          } else if (attempts >= maxAttempts) {
            setStatusMessage('Video generation is taking longer than expected. Please try again.')
            setIsGenerating(false)
          }
        } else {
          throw new Error(data.error || 'Failed to check video status')
        }

      } catch (error) {
        console.error('Status polling error:', error)
        if (attempts < 3) { // Retry a few times for network errors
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
    setStatusMessage('Your talking pet video is ready!')
    setIsGenerating(false)
    onVideoReady?.(videoUrl)
  }

  return (
    <div className={`w-full space-y-4 ${className}`}>
      {!videoJob?.videoUrl ? (
        <div className="relative">
          {/* Static image with generate button */}
          <div className="relative bg-white/50 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden aspect-square">
            <img 
              src={imageUrl} 
              alt="Pet photo" 
              className="w-full h-full object-cover"
            />
            
            {/* Generate overlay */}
            {!isGenerating ? (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <button
                  onClick={generateVideo}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95"
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">🎬</span>
                    <span>Generate Talking Video</span>
                  </div>
                </button>
              </div>
            ) : (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white">
                {/* Progress circle */}
                <div className="relative w-16 h-16 mb-4">
                  <svg className="w-16 h-16 transform -rotate-90">
                    <circle
                      cx="32"
                      cy="32"
                      r="28"
                      fill="none"
                      stroke="rgba(255,255,255,0.3)"
                      strokeWidth="4"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="28"
                      fill="none"
                      stroke="white"
                      strokeWidth="4"
                      strokeDasharray={`${2 * Math.PI * 28}`}
                      strokeDashoffset={`${2 * Math.PI * 28 * (1 - progress / 100)}`}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold">{progress}%</span>
                  </div>
                </div>
                
                <p className="text-center text-sm px-4">
                  {statusMessage}
                </p>
                <p className="text-center text-xs text-gray-300 mt-1 px-4">
                  This may take 30-120 seconds
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        videoJob.videoUrl && (
          <div className="space-y-4">
            <VideoPlayer 
              videoUrl={videoJob.videoUrl}
              poster={imageUrl}
              className="aspect-square"
              autoPlay={true}
            />
            <div className="text-center">
              <p className="text-green-600 font-medium text-sm">
                🎉 Your pet is now talking! Share this amazing AI-generated video!
              </p>
            </div>
          </div>
        )
      )}
    </div>
  )
}