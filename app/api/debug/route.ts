import { NextRequest, NextResponse } from 'next/server'
import { env } from '@/config/env'

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      success: true,
      data: {
        supabaseConfigured: !!env.NEXT_PUBLIC_SUPABASE_URL && !!env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        openaiConfigured: !!env.OPENAI_API_KEY,
        elevenlabsConfigured: !!env.ELEVENLABS_API_KEY,
        runwaymlConfigured: !!env.RUNWAYML_API_KEY,
        lumaConfigured: !!env.LUMA_API_KEY,
        runwayUseGen4: env.RUNWAY_USE_GEN4,
        runwayExploreMode: env.RUNWAY_EXPLORE_MODE,
        timestamp: new Date().toISOString()
      }
    })
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Debug check failed'
      },
      { status: 500 }
    )
  }
}