import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { env } from '@/config/env'

const elevenlabs = new ElevenLabsClient({
  apiKey: env.ELEVENLABS_API_KEY,
})

export async function generatePetVoice(text: string, petType: 'dog' | 'cat' | 'auto' = 'auto'): Promise<ArrayBuffer> {
  try {
    // Choose voice based on pet type
    const voiceId = getVoiceForPetType(petType)
    
    const response = await elevenlabs.textToSpeech.convert(voiceId, {
      optimizeStreamingLatency: 0,
      outputFormat: "mp3_22050_32",
      text,
      voiceSettings: {
        similarityBoost: 0.8,
        stability: 0.7,
        style: 0.3,
        useSpeakerBoost: true
      }
    })

    // Convert the readable stream to ArrayBuffer
    const reader = response.getReader()
    const chunks: Uint8Array[] = []
    let done = false
    
    while (!done) {
      const { value, done: streamDone } = await reader.read()
      done = streamDone
      if (value) {
        chunks.push(value)
      }
    }
    
    // Combine all chunks into a single ArrayBuffer
    const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0)
    const combined = new Uint8Array(totalLength)
    let offset = 0
    
    for (const chunk of chunks) {
      combined.set(chunk, offset)
      offset += chunk.length
    }
    
    return combined.buffer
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