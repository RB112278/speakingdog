import { NextRequest, NextResponse } from 'next/server'
import { generatePetVoice } from '@/lib/ai/elevenlabs'

export async function POST(request: NextRequest) {
  try {
    const { text, petType } = await request.json()
    
    if (!text || text.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Text is required for voice generation' },
        { status: 400 }
      )
    }

    if (text.length > 500) {
      return NextResponse.json(
        { success: false, error: 'Text must be less than 500 characters' },
        { status: 400 }
      )
    }

    console.log('Generating voice for text:', text.substring(0, 50) + '...')

    // Generate voice audio
    const audioBuffer = await generatePetVoice(text, petType)

    // Return audio as response
    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.byteLength.toString(),
        'Cache-Control': 'public, max-age=31536000', // Cache for 1 year
      },
    })

  } catch (error) {
    console.error('Voice API Error:', error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to generate voice'
      },
      { status: 500 }
    )
  }
}