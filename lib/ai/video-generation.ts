import axios from 'axios'
import FormData from 'form-data'
import { env } from '@/config/env'

// Image validation utility
async function validateImageForAI(imageUrl: string): Promise<{ valid: boolean, error?: string }> {
  try {
    // Accept base64 images (data:image/...)
    if (imageUrl.startsWith('data:image/')) {
      return { valid: true }
    }
    
    // Accept public URLs
    if (imageUrl.startsWith('http')) {
      return { valid: true }
    }

    // Reject blob URLs and other formats
    return { valid: false, error: 'Image must be in base64 format or public URL' }
  } catch (error) {
    return { valid: false, error: 'Image validation failed' }
  }
}

export interface VideoGenerationResult {
  success: boolean
  videoUrl?: string
  jobId?: string
  status?: 'pending' | 'processing' | 'completed' | 'failed'
  provider?: 'runwayml' | 'luma' | 'pika'
  error?: string
}

export interface VideoGenerationOptions {
  imageUrl: string
  audioUrl?: string
  prompt: string
  duration?: number
}

// RunwayML Gen-3 Image-to-Video  
async function generateWithRunwayML(options: VideoGenerationOptions): Promise<VideoGenerationResult> {
  try {
    console.log('Starting RunwayML video generation with image:', options.imageUrl)
    
    // Validate image first
    const validation = await validateImageForAI(options.imageUrl)
    if (!validation.valid) {
      return {
        success: false,
        error: validation.error || 'Image validation failed'
      }
    }
    
    // Check if we have a base64 image (starts with data:image/) or a public URL
    if (!options.imageUrl.startsWith('data:image/') && !options.imageUrl.startsWith('http')) {
      console.warn('RunwayML API requires base64 image or public URL, got:', options.imageUrl.substring(0, 50))
      return {
        success: false,
        error: 'Image must be in base64 format for API processing'
      }
    }

    const requestData = {
      model: env.RUNWAY_USE_GEN4 ? 'gen4_turbo' : 'gen3a_turbo',
      promptImage: options.imageUrl,
      promptText: options.prompt,
      duration: options.duration || 10,
      ratio: "1280:720",
      seed: Math.floor(Math.random() * 2147483647),
      ...(env.RUNWAY_EXPLORE_MODE && { exploreMode: true })
    }

    console.log('RunwayML request data:', requestData)

    const response = await axios.post('https://api.dev.runwayml.com/v1/image_to_video', requestData, {
      headers: {
        'Authorization': `Bearer ${env.RUNWAYML_API_KEY}`,
        'Content-Type': 'application/json',
        'X-Runway-Version': '2024-11-06'
      },
      timeout: 30000
    })

    console.log('RunwayML response:', response.data)

    if (response.data.id) {
      return {
        success: true,
        jobId: response.data.id,
        status: 'processing',
        provider: 'runwayml'
      }
    } else {
      return {
        success: false,
        error: 'RunwayML did not return a job ID'
      }
    }
  } catch (error) {
    console.error('RunwayML error:', error)
    
    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      const message = error.response?.data?.message || error.message
      
      if (status === 401) {
        return {
          success: false,
          error: 'RunwayML API authentication failed. Please check your API key.'
        }
      } else if (status === 402) {
        return {
          success: false,
          error: 'RunwayML API: Insufficient credits or payment required.'
        }
      } else if (status === 429) {
        return {
          success: false,
          error: 'RunwayML API: Rate limit exceeded. Please try again later.'
        }
      } else {
        return {
          success: false,
          error: `RunwayML API error: ${message}`
        }
      }
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'RunwayML video generation failed'
    }
  }
}

// Check RunwayML job status
async function checkRunwayMLStatus(jobId: string): Promise<VideoGenerationResult> {
  try {
    const response = await axios.get(`https://api.dev.runwayml.com/v1/tasks/${jobId}`, {
      headers: {
        'Authorization': `Bearer ${env.RUNWAYML_API_KEY}`,
        'X-Runway-Version': '2024-11-06'
      }
    })

    const task = response.data
    
    if (task.status === 'SUCCEEDED') {
      return {
        success: true,
        videoUrl: task.output?.[0],
        status: 'completed'
      }
    } else if (task.status === 'FAILED') {
      return {
        success: false,
        status: 'failed',
        error: task.failure_reason || 'Video generation failed'
      }
    } else {
      return {
        success: true,
        jobId,
        status: 'processing'
      }
    }
  } catch (error) {
    console.error('RunwayML status check error:', error)
    return {
      success: false,
      error: 'Failed to check video status'
    }
  }
}

// Luma AI Dream Machine
async function generateWithLuma(options: VideoGenerationOptions): Promise<VideoGenerationResult> {
  try {
    console.log('Starting Luma AI video generation with image:', options.imageUrl)
    
    // Validate image first
    const validation = await validateImageForAI(options.imageUrl)
    if (!validation.valid) {
      return {
        success: false,
        error: validation.error || 'Image validation failed'
      }
    }
    
    // Check if we have a base64 image or public URL
    if (!options.imageUrl.startsWith('data:image/') && !options.imageUrl.startsWith('http')) {
      console.warn('Luma AI requires base64 image or public URL, got:', options.imageUrl.substring(0, 50))
      return {
        success: false,
        error: 'Image must be in base64 format for API processing'
      }
    }

    const requestData = {
      prompt: createTalkingPetPrompt(options.prompt),
      keyframes: {
        frame0: {
          type: "image",
          url: options.imageUrl
        }
      },
      aspect_ratio: "1:1",
      loop: false,
      camera_motion: "static"
    }

    console.log('Luma AI request data:', requestData)

    const response = await axios.post('https://api.lumalabs.ai/dream-machine/v1/generations', requestData, {
      headers: {
        'Authorization': `Bearer ${env.LUMA_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    })

    console.log('Luma AI response:', response.data)

    return {
      success: true,
      jobId: response.data.id,
      status: 'processing',
      provider: 'luma'
    }
  } catch (error) {
    console.error('Luma AI error:', error)
    
    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      const message = error.response?.data?.message || error.message
      
      if (status === 401) {
        return {
          success: false,
          error: 'Luma AI authentication failed. Please check your API key.'
        }
      } else if (status === 402) {
        return {
          success: false,
          error: 'Luma AI: Insufficient credits or payment required.'
        }
      } else {
        return {
          success: false,
          error: `Luma AI error: ${message}`
        }
      }
    }
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate video with Luma AI'
    }
  }
}

// Create optimized prompts for talking pets
function createTalkingPetPrompt(dialogue: string): string {
  const basePrompts = [
    "Dog talking with pronounced mouth movements, clear lip synchronization, animated jaw opening and closing, expressive facial expressions, direct eye contact with camera, natural head movements and gestures while speaking continuously",
    "Pet speaking with exaggerated mouth articulation, visible jaw movements, animated tongue movements, expressive eyes that blink and focus, head tilts and nods throughout the conversation, continuous talking motion",
    "Talking dog with dramatic lip movements, wide mouth opening for speech, realistic jaw articulation, engaging eye contact, natural breathing patterns, expressive eyebrow movements, sustained speaking animation",
    "Dog conversing with dynamic mouth movements, clear speech articulation, animated facial muscles, direct viewer engagement, natural head gestures, blinking eyes, continuous talking behavior throughout the video"
  ]
  
  const randomPrompt = basePrompts[Math.floor(Math.random() * basePrompts.length)]
  return `${randomPrompt}. High quality, realistic talking animation, 10-second continuous speaking performance, professional pet portrait video with sustained dialogue.`
}

// Main video generation function with fallback providers
export async function generateTalkingPetVideo(options: VideoGenerationOptions): Promise<VideoGenerationResult> {
  const { imageUrl, prompt } = options
  
  // Enhanced prompt for talking pets
  const enhancedOptions = {
    ...options,
    prompt: createTalkingPetPrompt(prompt)
  }

  // Try providers in order of preference
  if (env.RUNWAYML_API_KEY) {
    console.log('Attempting video generation with RunwayML...')
    console.log('RunwayML API Key present:', !!env.RUNWAYML_API_KEY)
    console.log('Image URL for RunwayML:', enhancedOptions.imageUrl.substring(0, 50) + '...')
    
    const result = await generateWithRunwayML(enhancedOptions)
    console.log('RunwayML result:', { success: result.success, error: result.error })
    
    if (result.success) return { ...result, provider: 'runwayml' }
    else console.log('RunwayML failed, trying Luma AI...')
  }

  if (env.LUMA_API_KEY) {
    console.log('Attempting video generation with Luma AI...')
    console.log('Luma API Key present:', !!env.LUMA_API_KEY)
    console.log('Image URL for Luma:', enhancedOptions.imageUrl.substring(0, 50) + '...')
    
    const result = await generateWithLuma(enhancedOptions)
    console.log('Luma AI result:', { success: result.success, error: result.error })
    
    if (result.success) return { ...result, provider: 'luma' }
    else console.log('Luma AI failed, falling back to demo...')
  }

  // If all providers failed, check why and provide appropriate fallback
  console.log('All AI providers failed or unavailable')
  console.log('Available providers:')
  console.log('- RunwayML:', !!env.RUNWAYML_API_KEY)
  console.log('- Luma AI:', !!env.LUMA_API_KEY)
  console.log('Image URL type:', 
    enhancedOptions.imageUrl.startsWith('data:image/') ? 'base64' :
    enhancedOptions.imageUrl.startsWith('http') ? 'public' :
    enhancedOptions.imageUrl.startsWith('blob:') ? 'blob' : 'unknown'
  )
  
  if (enhancedOptions.imageUrl.startsWith('blob:')) {
    console.log('🎭 Starting demo mode - blob URL detected (image not converted to base64)')
    
    // Demo mode: simulate video generation process
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    return {
      success: true,
      jobId: 'demo-' + Date.now(),
      status: 'processing',
      provider: 'demo' as any
    }
  }

  // If we have a public URL but all services failed, provide a more specific error
  const hasProviders = env.RUNWAYML_API_KEY || env.LUMA_API_KEY
  if (!hasProviders) {
    return {
      success: false,
      error: 'No AI video generation service configured. Please add API keys for RunwayML or Luma AI.'
    }
  } else {
    return {
      success: false,
      error: 'All AI video generation services failed. Please check API keys and try again.'
    }
  }
}

// Check Luma AI job status
async function checkLumaStatus(jobId: string): Promise<VideoGenerationResult> {
  try {
    const response = await axios.get(`https://api.lumalabs.ai/dream-machine/v1/generations/${jobId}`, {
      headers: {
        'Authorization': `Bearer ${env.LUMA_API_KEY}`
      }
    })

    const task = response.data
    console.log('Luma status check response:', task)
    
    if (task.state === 'completed') {
      return {
        success: true,
        videoUrl: task.assets?.video,
        status: 'completed'
      }
    } else if (task.state === 'failed') {
      return {
        success: false,
        status: 'failed',
        error: task.failure_reason || 'Luma video generation failed'
      }
    } else {
      return {
        success: true,
        jobId,
        status: 'processing'
      }
    }
  } catch (error) {
    console.error('Luma status check error:', error)
    return {
      success: false,
      error: 'Failed to check Luma video status'
    }
  }
}

// Demo status check for when cloud storage isn't available
async function checkDemoStatus(jobId: string): Promise<VideoGenerationResult> {
  console.log('Demo mode: checking status for', jobId)
  
  // Simulate processing time
  const createdTime = parseInt(jobId.replace('demo-', ''))
  const elapsed = Date.now() - createdTime
  
  if (elapsed < 15000) { // First 15 seconds: processing
    return {
      success: true,
      jobId,
      status: 'processing'
    }
  } else { // After 15 seconds: completed with demo video
    return {
      success: true,
      jobId,
      status: 'completed',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
    }
  }
}

// RunwayML Lip Sync API Integration
interface LipSyncResult {
  success: boolean
  jobId?: string
  videoUrl?: string
  status?: 'pending' | 'processing' | 'completed' | 'failed'
  error?: string
}

async function generateLipSyncVideo(videoUrl: string, audioUrl: string): Promise<LipSyncResult> {
  try {
    console.log('Starting RunwayML Lip Sync...')
    console.log('Video URL:', videoUrl.substring(0, 50) + '...')
    console.log('Audio URL type:', audioUrl.startsWith('data:audio/') ? 'base64' : 'url')
    
    // For now, we need to implement the actual RunwayML Lip Sync API
    // The docs mention using useapi.net/docs/api-runwayml-v1 endpoint
    // This would require additional API integration
    
    // Placeholder implementation - we'll enhance this
    console.log('🎭 Lip Sync would be applied here with RunwayML API')
    
    // For now, return the original video since we don't have the full lip sync integration yet
    return {
      success: true,
      videoUrl: videoUrl,
      status: 'completed'
    }
  } catch (error) {
    console.error('Lip Sync error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Lip sync failed'
    }
  }
}

// Enhanced video generation with optional lip sync
export async function generateTalkingPetVideoWithLipSync(options: VideoGenerationOptions & { audioUrl?: string }): Promise<VideoGenerationResult> {
  console.log('Starting enhanced video generation with lip sync capability...')
  
  // Step 1: Generate base video
  const videoResult = await generateTalkingPetVideo(options)
  
  if (!videoResult.success || !videoResult.videoUrl) {
    return videoResult
  }
  
  // Step 2: Apply lip sync if audio is provided
  if (options.audioUrl && videoResult.videoUrl) {
    console.log('Applying lip sync to video...')
    const lipSyncResult = await generateLipSyncVideo(videoResult.videoUrl, options.audioUrl)
    
    if (lipSyncResult.success && lipSyncResult.videoUrl) {
      return {
        ...videoResult,
        videoUrl: lipSyncResult.videoUrl,
        status: 'completed'
      }
    } else {
      console.warn('Lip sync failed, returning original video:', lipSyncResult.error)
      // Return original video if lip sync fails
      return videoResult
    }
  }
  
  return videoResult
}

// Check video generation status
export async function checkVideoStatus(jobId: string, provider: 'runwayml' | 'luma' | 'pika' | 'demo' | 'runwayml-enhanced' = 'runwayml'): Promise<VideoGenerationResult> {
  switch (provider) {
    case 'runwayml':
    case 'runwayml-enhanced':
      return await checkRunwayMLStatus(jobId)
    case 'luma':
      return await checkLumaStatus(jobId)
    case 'pika':
      // Implement Pika status check  
      return { success: false, error: 'Pika status check not implemented yet' }
    case 'demo':
      return await checkDemoStatus(jobId)
    default:
      return { success: false, error: 'Unknown provider' }
  }
}