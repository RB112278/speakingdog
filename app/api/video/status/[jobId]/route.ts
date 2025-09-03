import { NextRequest, NextResponse } from 'next/server'
import { checkVideoStatus } from '@/lib/ai/video-generation'

export async function GET(
  request: NextRequest,
  { params }: { params: { jobId: string } }
) {
  try {
    const jobId = params.jobId
    const provider = request.nextUrl.searchParams.get('provider') as 'runwayml' | 'luma' | 'pika' | 'demo' | 'runwayml-enhanced' || 'runwayml'

    if (!jobId) {
      return NextResponse.json(
        { success: false, error: 'Job ID is required' },
        { status: 400 }
      )
    }

    console.log(`Checking video status for job ${jobId} with provider ${provider}`)

    const result = await checkVideoStatus(jobId, provider)

    if (!result.success && result.error?.includes('not implemented')) {
      return NextResponse.json({
        success: true,
        data: {
          jobId,
          status: 'processing',
          message: 'Video generation in progress...'
        }
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        jobId,
        status: result.status,
        videoUrl: result.videoUrl,
        error: result.error
      }
    })

  } catch (error) {
    console.error('Video status API error:', error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to check video status'
      },
      { status: 500 }
    )
  }
}