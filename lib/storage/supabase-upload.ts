import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

let supabase: ReturnType<typeof createClient> | null = null

if (supabaseUrl && supabaseKey) {
  supabase = createClient(supabaseUrl, supabaseKey)
}

export interface UploadResult {
  success: boolean
  url?: string
  error?: string
}

export async function uploadImageToSupabase(file: File): Promise<UploadResult> {
  if (!supabase) {
    console.warn('Supabase client not initialized, skipping upload')
    return {
      success: false,
      error: 'Supabase not configured'
    }
  }
  
  try {
    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `dog-photos/${fileName}`

    console.log('Attempting to upload to Supabase:', filePath)
    
    const { data, error } = await supabase.storage
      .from('speaking-dog')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })
      
    console.log('Supabase upload result:', { data, error })

    if (error) {
      console.error('Supabase upload error:', error)
      return {
        success: false,
        error: `Upload failed: ${error.message}`
      }
    }

    const { data: { publicUrl } } = supabase.storage
      .from('speaking-dog')
      .getPublicUrl(filePath)

    return {
      success: true,
      url: publicUrl
    }
  } catch (error) {
    console.error('Upload error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed'
    }
  }
}

export async function uploadBase64ToSupabase(base64Data: string, filename: string): Promise<UploadResult> {
  if (!supabase) {
    console.warn('Supabase client not initialized, skipping upload')
    return {
      success: false,
      error: 'Supabase not configured'
    }
  }
  
  try {
    // Convert base64 to blob
    const response = await fetch(base64Data)
    const blob = await response.blob()
    
    const fileExt = filename.split('.').pop() || 'jpg'
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `dog-photos/${fileName}`

    const { data, error } = await supabase.storage
      .from('speaking-dog')
      .upload(filePath, blob, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) {
      console.error('Supabase upload error:', error)
      return {
        success: false,
        error: `Upload failed: ${error.message}`
      }
    }

    const { data: { publicUrl } } = supabase.storage
      .from('speaking-dog')
      .getPublicUrl(filePath)

    return {
      success: true,
      url: publicUrl
    }
  } catch (error) {
    console.error('Upload error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed'
    }
  }
}