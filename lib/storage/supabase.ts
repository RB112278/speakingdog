import { createClient } from '@supabase/supabase-js'
import { env } from '@/config/env'

export const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

// Convert file buffer to base64 data URL (for server-side)
async function fileToDataURL(file: File): Promise<string> {
  try {
    const buffer = Buffer.from(await file.arrayBuffer())
    const base64 = buffer.toString('base64')
    return `data:${file.type};base64,${base64}`
  } catch (error) {
    console.error('File conversion error:', error)
    throw new Error('Failed to convert file to base64')
  }
}

export async function uploadImage(file: File): Promise<{ url: string; path: string }> {
  try {
    // Convert to data URL (base64) to send directly to OpenAI
    // This bypasses Supabase storage temporarily
    const dataUrl = await fileToDataURL(file)
    
    return {
      url: dataUrl,
      path: `temp/${file.name}`
    }
  } catch (error) {
    console.error('Upload error:', error)
    throw new Error('Failed to process image')
  }
}

// Backup Supabase upload function (for when bucket is set up)
export async function uploadImageToSupabase(file: File): Promise<{ url: string; path: string }> {
  try {
    // Generate unique filename
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `pets/${fileName}`

    // Upload file to Supabase storage
    const { data, error } = await supabase.storage
      .from('pet-photos')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) {
      throw error
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from('pet-photos')
      .getPublicUrl(filePath)

    return {
      url: publicUrlData.publicUrl,
      path: filePath
    }
  } catch (error) {
    console.error('Upload error:', error)
    throw new Error('Failed to upload image')
  }
}