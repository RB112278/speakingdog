/**
 * Client-side video and audio merging utilities
 * Uses Web APIs to combine video and audio streams
 */

export interface VideoAudioMergeOptions {
  videoUrl: string
  audioUrl: string
  duration?: number
}

export interface MergeResult {
  success: boolean
  videoUrl?: string
  error?: string
}

/**
 * Merge video and audio using Web APIs (MediaRecorder + Canvas)
 * This creates a new video file with synchronized audio
 */
export async function mergeVideoWithAudio(options: VideoAudioMergeOptions): Promise<MergeResult> {
  try {
    console.log('🎬 Starting client-side video-audio merge...')
    
    // Check if browser supports required APIs
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      console.warn('Browser does not support video-audio merging APIs')
      return {
        success: false,
        error: 'Browser does not support video merging'
      }
    }

    // Create video and audio elements
    const videoElement = document.createElement('video')
    const audioElement = document.createElement('audio')
    
    // Set up video element
    videoElement.src = options.videoUrl
    videoElement.crossOrigin = 'anonymous'
    videoElement.muted = true // We'll add our own audio
    
    // Set up audio element  
    audioElement.src = options.audioUrl
    audioElement.crossOrigin = 'anonymous'
    
    // Wait for both to load
    await Promise.all([
      new Promise<void>((resolve, reject) => {
        videoElement.onloadeddata = () => resolve()
        videoElement.onerror = () => reject(new Error('Failed to load video'))
      }),
      new Promise<void>((resolve, reject) => {
        audioElement.onloadeddata = () => resolve()
        audioElement.onerror = () => reject(new Error('Failed to load audio'))
      })
    ])

    console.log('✅ Video and audio loaded successfully')

    // Create canvas for video processing
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    
    canvas.width = videoElement.videoWidth || 640
    canvas.height = videoElement.videoHeight || 480
    
    console.log(`📐 Canvas dimensions: ${canvas.width}x${canvas.height}`)

    // Get canvas stream
    const canvasStream = canvas.captureStream(30) // 30 FPS
    
    // Get audio stream
    const audioContext = new AudioContext()
    const audioSource = audioContext.createMediaElementSource(audioElement)
    const destination = audioContext.createMediaStreamDestination()
    audioSource.connect(destination)
    
    // Combine video and audio streams
    const combinedStream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...destination.stream.getAudioTracks()
    ])

    // Set up MediaRecorder
    const mediaRecorder = new MediaRecorder(combinedStream, {
      mimeType: 'video/webm;codecs=vp9,opus'
    })
    
    const recordedChunks: Blob[] = []
    
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunks.push(event.data)
      }
    }

    // Start recording
    mediaRecorder.start(100) // Collect data every 100ms
    
    // Play both video and audio synchronized
    videoElement.currentTime = 0
    audioElement.currentTime = 0
    
    await videoElement.play()
    await audioElement.play()
    
    console.log('🎥 Recording started...')
    
    // Render video frames to canvas
    const renderFrame = () => {
      if (!videoElement.paused && !videoElement.ended) {
        ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height)
        requestAnimationFrame(renderFrame)
      }
    }
    renderFrame()
    
    // Wait for video to finish or specified duration
    const duration = options.duration || videoElement.duration || 10
    await new Promise<void>((resolve) => {
      const checkEnd = () => {
        if (videoElement.ended || videoElement.currentTime >= duration) {
          resolve()
        } else {
          setTimeout(checkEnd, 100)
        }
      }
      checkEnd()
    })
    
    // Stop recording
    mediaRecorder.stop()
    videoElement.pause()
    audioElement.pause()
    
    console.log('🛑 Recording stopped')
    
    // Wait for final data and create blob
    return new Promise<MergeResult>((resolve) => {
      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' })
        const videoUrl = URL.createObjectURL(blob)
        
        console.log('✅ Video-audio merge complete!')
        console.log(`📊 Final video size: ${(blob.size / 1024 / 1024).toFixed(2)}MB`)
        
        resolve({
          success: true,
          videoUrl: videoUrl
        })
      }
    })
    
  } catch (error) {
    console.error('❌ Video-audio merge failed:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Video merge failed'
    }
  }
}

/**
 * Simple synchronized playback approach
 * Creates a wrapper that plays video and audio together
 */
export function createSynchronizedVideoPlayer(videoUrl: string, audioUrl: string): HTMLElement {
  const container = document.createElement('div')
  container.style.position = 'relative'
  container.style.display = 'inline-block'
  
  const videoElement = document.createElement('video')
  videoElement.src = videoUrl
  videoElement.controls = true
  videoElement.style.width = '100%'
  videoElement.style.height = 'auto'
  
  const audioElement = document.createElement('audio')
  audioElement.src = audioUrl
  audioElement.preload = 'metadata'
  
  // Synchronize playback
  const syncPlayback = () => {
    videoElement.currentTime = audioElement.currentTime
  }
  
  videoElement.addEventListener('play', () => {
    audioElement.currentTime = videoElement.currentTime
    audioElement.play()
  })
  
  videoElement.addEventListener('pause', () => {
    audioElement.pause()
  })
  
  videoElement.addEventListener('seeked', syncPlayback)
  audioElement.addEventListener('seeked', syncPlayback)
  
  container.appendChild(videoElement)
  
  return container
}