function getRequiredEnv(key: string): string {
  const value = process.env[key]
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return value
}

function getOptionalEnv(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue
}

export const env = {
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: getRequiredEnv('NEXT_PUBLIC_SUPABASE_URL'),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: getRequiredEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
  
  // OpenAI
  OPENAI_API_KEY: getRequiredEnv('OPENAI_API_KEY'),
  
  // ElevenLabs
  ELEVENLABS_API_KEY: getRequiredEnv('ELEVENLABS_API_KEY'),
  
  // AI Video Generation (optional - at least one required for video features)
  RUNWAYML_API_KEY: getOptionalEnv('RUNWAYML_API_KEY', ''),
  PIKALABS_API_KEY: getOptionalEnv('PIKALABS_API_KEY', ''),
  LUMA_API_KEY: getOptionalEnv('LUMA_API_KEY', ''),
  
  // RunwayML Gen-4 settings
  RUNWAY_USE_GEN4: getOptionalEnv('RUNWAY_USE_GEN4', 'true') === 'true',
  RUNWAY_EXPLORE_MODE: getOptionalEnv('RUNWAY_EXPLORE_MODE', 'false') === 'true',
  
  // Feature flags
  ENABLE_AUTH: getOptionalEnv('ENABLE_AUTH', 'false') === 'true',
  ENABLE_GALLERY: getOptionalEnv('ENABLE_GALLERY', 'false') === 'true',
  ENABLE_SHARING: getOptionalEnv('ENABLE_SHARING', 'true') === 'true',
  
  // App settings
  NODE_ENV: getOptionalEnv('NODE_ENV', 'development'),
} as const