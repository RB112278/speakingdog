import { NextRequest, NextResponse } from 'next/server'
import { uploadImage } from '@/lib/storage/supabase'
import { generatePetDialogue } from '@/lib/ai/openai'

export async function POST(request: NextRequest) {
  try {
    // Get the form data
    const formData = await request.formData()
    const file = formData.get('image') as File
    
    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No image file provided' },
        { status: 400 }
      )
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { success: false, error: 'File must be an image' },
        { status: 400 }
      )
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: 'File size must be less than 10MB' },
        { status: 400 }
      )
    }

    console.log('Processing image:', file.name, file.size, file.type)

    // Upload image to Supabase
    const { url: imageUrl } = await uploadImage(file)
    console.log('Image uploaded:', imageUrl)

    // Generate AI dialogue
    const dialogue = await generatePetDialogue(imageUrl)
    console.log('Dialogue generated:', dialogue.substring(0, 100) + '...')

    // Return success response
    return NextResponse.json({
      success: true,
      data: {
        imageUrl,
        dialogue,
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('API Error:', error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    )
  }
}