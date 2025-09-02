import OpenAI from 'openai'
import { env } from '@/config/env'

const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
})

export async function generatePetDialogue(imageUrl: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Look at this pet photo and generate a hilarious, witty dialogue as if the pet is speaking directly to their human. Make it funny, relatable, and capture what the pet might actually be thinking. Keep it conversational and under 100 words. Be creative and use the pet's expression and situation in the photo.

Examples of the style I want:
- "Seriously, Karen? Another photo? I'm literally just sitting here thinking about treats and you're treating me like I'm some kind of supermodel. Can we speed this up? My bowl has been empty for like... 3 whole minutes."
- "Oh great, you caught me in my 'resting dog face' again. Yes, I'm judging your life choices. No, I don't want to go for a walk right now. Yes, I ate your sock. No regrets."

Make it unique to this specific pet and photo!`
            },
            {
              type: "image_url",
              image_url: {
                url: imageUrl,
              },
            },
          ],
        },
      ],
      max_tokens: 200,
    })

    const dialogue = response.choices[0]?.message?.content?.trim()
    
    if (!dialogue) {
      throw new Error('No dialogue generated')
    }

    return dialogue
  } catch (error) {
    console.error('OpenAI error:', error)
    throw new Error('Failed to generate pet dialogue')
  }
}