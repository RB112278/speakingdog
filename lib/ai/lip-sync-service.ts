/**
 * Advanced Lip Sync Service for Speaking Dog Video Generation
 * Supports multiple providers and optimized prompt engineering for accurate lip synchronization
 */

export interface LipSyncOptions {
  imageUrl: string
  audioUrl: string
  dialogue: string
  duration?: number
  provider?: 'runwayml' | 'tavus' | 'sync-labs' | 'auto'
}

export interface LipSyncResult {
  success: boolean
  videoUrl?: string
  provider?: string
  error?: string
  processingTime?: number
}

/**
 * Enhanced prompt engineering for accurate lip synchronization
 * Based on research of what makes mouth movements sync well with audio
 */
export function createLipSyncPrompt(dialogue: string): string {
  // Analyze dialogue for lip sync optimization
  const hasLabialSounds = /[bpmw]/gi.test(dialogue) // Sounds that require lip closure
  const hasDentalSounds = /[fv]/gi.test(dialogue) // Sounds that require lip-teeth contact
  const hasOpenVowels = /[aeiou]/gi.test(dialogue) // Sounds that require mouth opening
  const wordCount = dialogue.split(/\s+/).length
  const avgWordsPerSecond = wordCount / 10 // Assuming 10-second video
  
  // Create context-aware prompts based on dialogue characteristics
  const lipSyncPrompts = [
    // For dialogue with many labial sounds (b, p, m, w)
    hasLabialSounds ? 
      "Dog speaking with precise lip closure and opening patterns, clear B-P-M mouth shapes, visible lip compression and release cycles, synchronized jaw movements matching consonant articulation" : "",
    
    // For dialogue with dental sounds (f, v)
    hasDentalSounds ? 
      "Pet talking with subtle lip-to-teeth contact movements, gentle F-V sound articulation, nuanced lower lip positioning, refined mouth shape transitions" : "",
    
    // For dialogue with open vowels
    hasOpenVowels ? 
      "Talking dog with dynamic mouth opening for vowel sounds, clear A-E-I-O-U mouth positions, graduated jaw opening patterns, expressive tongue movements visible" : "",
    
    // For fast speech
    avgWordsPerSecond > 2 ? 
      "Rapid speech patterns with quick mouth transitions, fast-paced lip movements, energetic jaw articulation, animated facial expressions matching speech tempo" : 
      "Deliberate speech pacing with clear mouth movements, measured lip articulation, thoughtful jaw positioning, expressive pauses between words",
      
    // Universal synchronization elements
    "Perfect audio-visual synchronization, mouth movements precisely timed to dialogue rhythm, natural breathing patterns between phrases, realistic pause-and-speak cycles",
    
    // Facial expression enhancements
    "Engaging eye contact with camera, natural head micro-movements during speech, subtle eyebrow expressions emphasizing words, authentic pet personality shining through",
    
    // Technical quality requirements
    "Professional pet portrait cinematography, sharp facial details, clear mouth interior visibility, optimal lighting for lip reading clarity"
  ].filter(Boolean) // Remove empty strings
  
  // Combine prompts with dialogue-specific optimizations
  const combinedPrompt = lipSyncPrompts.join(', ')
  
  return `${combinedPrompt}. 10-second continuous speaking performance with dialogue: "${dialogue.substring(0, 100)}${dialogue.length > 100 ? '...' : ''}". Ultra-realistic talking pet video with frame-perfect lip synchronization.`
}

/**
 * Enhanced RunwayML generation with lip sync optimization
 */
export async function generateLipSyncWithRunwayML(options: LipSyncOptions): Promise<LipSyncResult> {
  const startTime = Date.now()
  
  try {
    console.log('🎬 Starting enhanced lip sync with RunwayML Gen-4...')
    
    // Create optimized prompt for lip synchronization
    const lipSyncPrompt = createLipSyncPrompt(options.dialogue)
    
    console.log('📝 Generated lip sync prompt:', lipSyncPrompt.substring(0, 200) + '...')
    
    // Import the video generation module and use the enhanced talking pet function
    const { generateTalkingPetVideo } = await import('./video-generation')
    
    // Generate video with enhanced lip sync prompting
    const result = await generateTalkingPetVideo({
      imageUrl: options.imageUrl,
      prompt: lipSyncPrompt,
      duration: options.duration || 10,
      audioUrl: options.audioUrl
    })
    
    const processingTime = Date.now() - startTime
    
    if (result.success) {
      return {
        success: true,
        jobId: result.jobId,
        status: result.status,
        videoUrl: result.videoUrl, // Will be undefined for processing status
        provider: 'runwayml-enhanced',
        processingTime
      }
    } else {
      return {
        success: false,
        error: result.error,
        processingTime
      }
    }
    
  } catch (error) {
    console.error('❌ Enhanced RunwayML lip sync failed:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Enhanced lip sync generation failed',
      processingTime: Date.now() - startTime
    }
  }
}

/**
 * Tavus API integration for lip synchronization
 * (Ready for implementation when API keys are available)
 */
export async function generateLipSyncWithTavus(options: LipSyncOptions): Promise<LipSyncResult> {
  const startTime = Date.now()
  
  try {
    console.log('🎭 Starting Tavus Hummingbird lip sync...')
    
    // TODO: Implement Tavus API integration when keys are available
    // const response = await fetch('https://api.tavus.io/v2/hummingbird/sync', {
    //   method: 'POST',
    //   headers: {
    //     'x-api-key': process.env.TAVUS_API_KEY,
    //     'Content-Type': 'application/json'
    //   },
    //   body: JSON.stringify({
    //     video_url: options.imageUrl, // or video URL
    //     audio_url: options.audioUrl,
    //     duration: options.duration || 10
    //   })
    // })
    
    // Placeholder for now
    return {
      success: false,
      error: 'Tavus API integration requires API key setup',
      processingTime: Date.now() - startTime
    }
    
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Tavus lip sync failed',
      processingTime: Date.now() - startTime
    }
  }
}

/**
 * Sync Labs integration for lip synchronization
 * (Ready for implementation when API keys are available)
 */
export async function generateLipSyncWithSyncLabs(options: LipSyncOptions): Promise<LipSyncResult> {
  const startTime = Date.now()
  
  try {
    console.log('🔄 Starting Sync Labs lip sync...')
    
    // TODO: Implement Sync Labs API integration when keys are available
    // const response = await fetch('https://api.sync.so/v1/lipsync', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${process.env.SYNC_LABS_API_KEY}`,
    //     'Content-Type': 'application/json'
    //   },
    //   body: JSON.stringify({
    //     image_url: options.imageUrl,
    //     audio_url: options.audioUrl,
    //     duration: options.duration || 10
    //   })
    // })
    
    // Placeholder for now
    return {
      success: false,
      error: 'Sync Labs API integration requires API key setup',
      processingTime: Date.now() - startTime
    }
    
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Sync Labs lip sync failed',
      processingTime: Date.now() - startTime
    }
  }
}

/**
 * Main lip sync generation function with provider fallback
 */
export async function generateLipSync(options: LipSyncOptions): Promise<LipSyncResult> {
  console.log('🎯 Starting intelligent lip sync generation...')
  console.log('📊 Options:', {
    provider: options.provider,
    dialogueLength: options.dialogue.length,
    duration: options.duration
  })
  
  const provider = options.provider || 'auto'
  
  // If specific provider requested, use it
  if (provider === 'runwayml') {
    return await generateLipSyncWithRunwayML(options)
  }
  
  if (provider === 'tavus') {
    return await generateLipSyncWithTavus(options)
  }
  
  if (provider === 'sync-labs') {
    return await generateLipSyncWithSyncLabs(options)
  }
  
  // Auto mode: try providers in order of preference
  console.log('🤖 Auto mode: trying providers in order of quality...')
  
  // 1. Try Tavus (when available) - highest quality
  const tavusResult = await generateLipSyncWithTavus(options)
  if (tavusResult.success) {
    console.log('✅ Tavus lip sync successful!')
    return tavusResult
  }
  
  // 2. Try Sync Labs (when available) - good quality
  const syncLabsResult = await generateLipSyncWithSyncLabs(options)
  if (syncLabsResult.success) {
    console.log('✅ Sync Labs lip sync successful!')
    return syncLabsResult
  }
  
  // 3. Fallback to enhanced RunwayML - best effort with current tools
  console.log('🔄 Falling back to enhanced RunwayML lip sync...')
  const runwayResult = await generateLipSyncWithRunwayML(options)
  
  if (runwayResult.success) {
    console.log('✅ Enhanced RunwayML lip sync completed!')
    return runwayResult
  }
  
  // All providers failed
  return {
    success: false,
    error: 'All lip sync providers failed. Please check configuration and try again.',
    processingTime: 0
  }
}

/**
 * Utility function to analyze dialogue for lip sync optimization
 */
export function analyzeLipSyncComplexity(dialogue: string) {
  const labialSounds = (dialogue.match(/[bpmw]/gi) || []).length
  const dentalSounds = (dialogue.match(/[fv]/gi) || []).length
  const openVowels = (dialogue.match(/[aeiou]/gi) || []).length
  const consonantClusters = (dialogue.match(/[bcdfghjklmnpqrstvwxyz]{2,}/gi) || []).length
  const wordCount = dialogue.split(/\s+/).length
  
  return {
    labialSounds,
    dentalSounds,
    openVowels,
    consonantClusters,
    wordCount,
    complexity: (labialSounds + dentalSounds + consonantClusters) / wordCount,
    estimatedSyncAccuracy: Math.max(0.6, 1 - ((consonantClusters / wordCount) * 0.3))
  }
}