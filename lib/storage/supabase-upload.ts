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
    
    // First, let's try to list buckets to see what's available
    const { data: buckets, error: bucketError } = await supabase.storage.listBuckets()
    console.log('Available buckets:', buckets?.map(b => b.name) || 'none')
    
    if (bucketError) {
      console.error('Error listing buckets:', bucketError)
      return {
        success: false,
        error: `Cannot access Supabase storage: ${bucketError.message}`
      }
    }
    
    // Try to find an existing bucket or provide instructions
    let bucketName = 'speaking-dog'
    
    if (!buckets || buckets.length === 0) {
      console.error('No storage buckets found in Supabase project')
      return {
        success: false,
        error: 'No storage buckets found. Please create a bucket named "speaking-dog" in your Supabase Dashboard → Storage → Buckets (make it public).'
      }
    }
    
    // If speaking-dog bucket doesn't exist, use the first available bucket
    if (!buckets.some(b => b.name === bucketName)) {
      bucketName = buckets[0].name
      console.log(`Using existing bucket: ${bucketName} (speaking-dog not found)`)
    } else {
      console.log(`Using speaking-dog bucket`)
    }
    
    console.log(`Uploading to bucket: ${bucketName}`)
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      })
    
    console.log('Upload result:', { success: !error, error: error?.message })
    
    if (error) {
      console.error('Upload error:', error)
      return {
        success: false,
        error: `Upload failed: ${error.message}`
      }
    }
    
    const { data: { publicUrl } } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath)
    
    console.log('Generated public URL:', publicUrl)
    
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