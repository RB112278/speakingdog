import { NextRequest, NextResponse } from 'next/server'
import { generateTalkingPetVideoWithLipSync } from '@/lib/ai/video-generation'
import { generateLipSync } from '@/lib/ai/lip-sync-service'
import { generatePetVoice } from '@/lib/ai/elevenlabs'
import { generatePetDialogue } from '@/lib/ai/openai'

export async function POST(request: NextRequest) {
  try {
    const { imageUrl, dialogue, duration = 10, generateVoice = true } = await request.json()
    
    if (!imageUrl) {
      return NextResponse.json(
        { success: false, error: 'Image URL is required' },
        { status: 400 }
      )
    }

    console.log('Starting AI video generation...')
    console.log('Generate voice:', generateVoice)

    let finalDialogue = dialogue
    let audioUrl: string | null = null

    // If no dialogue provided, generate one using OpenAI
    if (!dialogue || dialogue.trim().length === 0) {
      console.log('No dialogue provided, generating with OpenAI...')
      try {
        finalDialogue = await generatePetDialogue(imageUrl)
        console.log('Generated dialogue:', finalDialogue.substring(0, 100) + '...')
      } catch (error) {
        console.warn('OpenAI dialogue generation failed, using default:', error)
        finalDialogue = 'Woof! I\'m so happy to see you! Look at me talk - isn\'t this amazing? I love being able to speak with you!'
      }
    }

    // Truncate dialogue if it's too long (RunwayML works better with shorter prompts)
    if (finalDialogue.length > 180) {
      finalDialogue = finalDialogue.substring(0, 177) + '...'
      console.log('Dialogue truncated to:', finalDialogue)
    }

    console.log('Final dialogue:', finalDialogue.substring(0, 50) + '...')

    // Generate voice audio if requested
    if (generateVoice) {
      console.log('Generating ElevenLabs voice...')
      try {
        const audioBuffer = await generatePetVoice(finalDialogue, 'dog')
        const audioBlob = new Blob([audioBuffer], { type: 'audio/mpeg' })
        
        // Convert audio to base64 for easy transmission
        const audioBase64 = Buffer.from(audioBuffer).toString('base64')
        audioUrl = `data:audio/mpeg;base64,${audioBase64}`
        console.log('✅ Voice generated successfully')
      } catch (error) {
        console.warn('ElevenLabs voice generation failed:', error)
        // Continue without voice - don't fail the whole request
      }
    }

    console.log('🎬 Starting enhanced lip sync video generation...')
    
    // Use enhanced lip sync service for better mouth synchronization
    const lipSyncResult = await generateLipSync({
      imageUrl,
      audioUrl: audioUrl || '',
      dialogue: finalDialogue,
      duration: Math.min(duration, 10),
      provider: 'auto' // Try best available provider
    })
    
    let result
    if (lipSyncResult.success) {
      if (lipSyncResult.status === 'completed' && lipSyncResult.videoUrl) {
        console.log('✅ Enhanced lip sync completed immediately!')
        result = {
          success: true,
          videoUrl: lipSyncResult.videoUrl,
          status: 'completed' as const,
          provider: lipSyncResult.provider,
          jobId: lipSyncResult.jobId || 'lipsync-' + Date.now()
        }
      } else {
        console.log('🎬 Enhanced lip sync started, processing...')
        result = {
          success: true,
          jobId: lipSyncResult.jobId || 'lipsync-' + Date.now(),
          status: lipSyncResult.status || 'processing',
          provider: lipSyncResult.provider,
          videoUrl: undefined
        }
      }
    } else {
      console.log('⚠️ Enhanced lip sync failed, falling back to standard video generation...')
      // Fallback to original method if enhanced lip sync fails
      result = await generateTalkingPetVideoWithLipSync({
        imageUrl,
        prompt: finalDialogue,
        duration: Math.min(duration, 10),
        audioUrl: audioUrl
      })
    }

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        jobId: result.jobId,
        status: result.status,
        videoUrl: result.videoUrl,
        provider: result.provider,
        dialogue: finalDialogue,
        audioUrl: audioUrl,
        estimatedTime: '30-120 seconds'
      }
    })

  } catch (error) {
    console.error('Video generation API error:', error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to generate video and voice'
      },
      { status: 500 }
    )
  }
}