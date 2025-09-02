import { NextRequest, NextResponse } from 'next/server'
import { generateTalkingPetVideo } from '@/lib/ai/video-generation'

export async function POST(request: NextRequest) {
  try {
    const { imageUrl, dialogue, duration = 5 } = await request.json()
    
    if (!imageUrl || !dialogue) {
      return NextResponse.json(
        { success: false, error: 'Image URL and dialogue are required' },
        { status: 400 }
      )
    }

    if (dialogue.length > 200) {
      return NextResponse.json(
        { success: false, error: 'Dialogue must be less than 200 characters for video generation' },
        { status: 400 }
      )
    }

    console.log('Starting AI video generation...')
    console.log('Dialogue:', dialogue.substring(0, 50) + '...')

    // Generate talking pet video
    const result = await generateTalkingPetVideo({
      imageUrl,
      prompt: dialogue,
      duration: Math.min(duration, 10) // Max 10 seconds
    })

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
        estimatedTime: '30-120 seconds'
      }
    })

  } catch (error) {
    console.error('Video generation API error:', error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to generate video'
      },
      { status: 500 }
    )
  }
}