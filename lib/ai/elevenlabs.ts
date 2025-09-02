import { ElevenLabsAPI } from '@elevenlabs/elevenlabs-js'
import { env } from '@/config/env'

const elevenlabs = new ElevenLabsAPI({
  apiKey: env.ELEVENLABS_API_KEY,
})

export async function generatePetVoice(text: string, petType: 'dog' | 'cat' | 'auto' = 'auto'): Promise<ArrayBuffer> {
  try {
    // Choose voice based on pet type
    const voiceId = getVoiceForPetType(petType)
    
    const response = await elevenlabs.textToSpeech.convert(voiceId, {
      optimize_streaming_latency: "0",
      output_format: "mp3_22050_32",
      text,
      voice_settings: {
        similarity_boost: 0.8,
        stability: 0.7,
        style: 0.3,
        use_speaker_boost: true
      }
    })

    // Convert the response to ArrayBuffer
    const audioBuffer = await response.arrayBuffer()
    return audioBuffer
  } catch (error) {
    console.error('ElevenLabs error:', error)
    throw new Error('Failed to generate voice audio')
  }
}

function getVoiceForPetType(petType: 'dog' | 'cat' | 'auto'): string {
  // ElevenLabs voice IDs for different pet personalities
  const voices = {
    dog: 'pNInz6obpgDQGcFmaJgB', // Adam - friendly, energetic
    cat: 'EXAVITQu4vr4xnSDxMaL', // Bella - sophisticated, slightly sassy
    auto: 'pNInz6obpgDQGcFmaJgB', // Default to dog voice
  }
  
  return voices[petType] || voices.auto
}

// Alternative voices for variety:
// 'TxGEqnHWrfWFTfGW9XjX' - Josh (young, friendly)
// '21m00Tcm4TlvDq8ikWAM' - Rachel (calm, clear)
// 'AZnzlk1XvdvUeBnXmlld' - Domi (confident)
// 'VR6AewLTigWG4xSOukaG' - Arnold (deep, authoritative)