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
              text: `Look at this pet photo and generate a hilarious, witty dialogue as if the pet is speaking directly to their human. Make it funny, relatable, and capture what the pet might actually be thinking. 

IMPORTANT: Keep it VERY SHORT - maximum 150 characters total (about 2-3 short sentences). This will be used for AI video generation that works better with concise prompts.

Examples of the RIGHT LENGTH:
- "Oh great, another photo session? I was literally just thinking about napping. Can we speed this up?"
- "Yes, I see the treats behind you. No, staring at me won't make me forget. Pay up, human."

Make it unique to this specific pet and photo, but KEEP IT SHORT!`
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
      max_tokens: 100,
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