# Speaking Dog - Project Overview

## Concept
A fun web application where users upload photos of their pets (dogs, cats, etc.) and receive AI-generated humorous dialogue as if the pet is speaking. The app analyzes the pet photo and generates contextual, funny commentary from the pet's perspective.

## Tech Stack Decision

### Frontend
- **Next.js 14** (App Router)
- **TypeScript** - Type safety and better developer experience
- **Tailwind CSS** - Rapid UI development
- **react-dropzone** - Drag-and-drop file upload interface

### Backend & Storage
- **Supabase** - Complete backend solution
  - **Storage**: Store pet photos securely with built-in CDN
  - **Database**: PostgreSQL for storing jokes, metadata, and user data
  - **Auth**: Optional user accounts with magic links or OAuth
  - **Real-time**: Potential for live feed of funny pet posts

### AI Integration
- **OpenAI GPT-4 Vision API** - Single API call to analyze pet photo and generate contextual humor
  - Accepts image input directly
  - Returns pet-appropriate jokes/dialogue
  - Context-aware responses based on pet appearance

### Hosting
- **Vercel** - Seamless Next.js deployment with automatic CI/CD

## Why This Stack?

1. **Rapid Prototyping**: Can build working MVP in 2-4 hours
2. **Scalability**: All services have generous free tiers and scale well
3. **Developer Experience**: TypeScript + Next.js + Supabase SDK = smooth development
4. **User Experience**: Fast, responsive, works on all devices
5. **Cost Effective**: Free tier covers prototype needs:
   - Supabase: 1GB storage, 2GB bandwidth
   - Vercel: Generous free hosting
   - OpenAI: Pay-per-use, minimal for testing

## Core User Flow
1. User visits site
2. Uploads/drags pet photo
3. Photo stored in Supabase Storage
4. Image sent to GPT-4 Vision
5. AI generates funny pet dialogue
6. Result displayed with photo
7. (Optional) Save to gallery/share

## Data Schema
```sql
-- Core table for storing pet jokes
CREATE TABLE pet_jokes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users (OPTIONAL),
  photo_url TEXT NOT NULL,
  joke TEXT NOT NULL,
  pet_type TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## Environment Variables Needed
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `OPENAI_API_KEY`

## Codebase Structure

```
speakingdog/
├── app/                          # Next.js 14 App Router
│   ├── (auth)/                   # Auth routes group (future)
│   │   ├── login/
│   │   └── register/
│   ├── api/
│   │   ├── generate/             # AI joke generation
│   │   │   └── route.ts
│   │   ├── upload/               # Image upload handling
│   │   │   └── route.ts
│   │   └── webhook/              # Supabase webhooks (future)
│   ├── gallery/                  # Public gallery (future)
│   │   └── page.tsx
│   ├── layout.tsx               # Root layout with providers
│   ├── page.tsx                 # Landing/upload page
│   └── globals.css
│
├── components/
│   ├── ui/                      # Reusable UI primitives
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   └── spinner.tsx
│   ├── upload/
│   │   ├── upload-zone.tsx      # Drag-drop component
│   │   └── upload-preview.tsx   # Image preview
│   └── result/
│       ├── pet-dialogue.tsx     # Result display
│       └── share-buttons.tsx    # Social sharing
│
├── lib/                          # Core business logic
│   ├── ai/
│   │   ├── openai.ts            # OpenAI client wrapper
│   │   └── prompts.ts           # Prompt templates
│   ├── storage/
│   │   ├── supabase.ts          # Supabase client
│   │   └── upload.ts            # Upload utilities
│   ├── db/
│   │   └── queries.ts           # Database operations
│   ├── utils/
│   │   ├── image.ts             # Image processing
│   │   └── format.ts            # Formatters
│   └── constants.ts             # App constants
│
├── hooks/                        # Custom React hooks
│   ├── use-upload.ts
│   └── use-pet-joke.ts
│
├── types/                        # TypeScript definitions
│   ├── api.ts
│   ├── database.ts
│   └── index.ts
│
├── config/
│   ├── site.ts                  # Site metadata
│   └── env.ts                   # Env validation
│
├── public/
│   ├── images/
│   └── fonts/
│
├── middleware.ts                 # Edge middleware (auth, rate limiting)
├── .env.local
├── .env.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## Architecture Principles

### 1. Service Abstraction Layer
All external services are wrapped in interfaces for easy swapping:
```typescript
// lib/ai/openai.ts
export interface AIService {
  generatePetDialogue(imageUrl: string): Promise<string>
}
```

### 2. Repository Pattern
Data access is abstracted through repository classes:
```typescript
// lib/db/queries.ts
export class PetJokeRepository {
  async create(data: CreatePetJokeDTO): Promise<PetJoke>
  async findById(id: string): Promise<PetJoke>
  async findRecent(limit: number): Promise<PetJoke[]>
}
```

### 3. Clean API Design
API routes are thin controllers that delegate to services:
```typescript
// app/api/generate/route.ts
export async function POST(request: Request) {
  const { imageUrl } = await validateRequest(request)
  const joke = await aiService.generatePetDialogue(imageUrl)
  const saved = await repository.create({ imageUrl, joke })
  return NextResponse.json({ success: true, data: saved })
}
```

### 4. Feature Flags
Progressive feature rollout without code changes:
```typescript
// config/features.ts
export const features = {
  auth: process.env.ENABLE_AUTH === 'true',
  gallery: process.env.ENABLE_GALLERY === 'true',
  sharing: process.env.ENABLE_SHARING === 'true',
}
```

### 5. Error Handling
Centralized error handling with custom error classes:
```typescript
// lib/utils/error.ts
export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number
  ) {
    super(message)
  }
}
```

## Scaling Path

### MVP Phase (Now)
- Focus on core files: `app/page.tsx`, `api/generate`, `lib/ai`
- Minimal dependencies
- 2-3 hour build time

### Growth Phase (Later)
- Enable auth with `(auth)` route group
- Add public gallery feature
- Implement rate limiting in middleware
- Add background jobs for image processing

### SaaS Phase (Future)
- Add `app/admin` dashboard
- Integrate Stripe in `lib/billing`
- Implement usage-based pricing
- Add team/organization support
- Scale with queue workers

## Next Steps
1. Initialize Next.js project with TypeScript and Tailwind
2. Set up Supabase project and configure storage bucket
3. Create core folder structure
4. Implement upload component with react-dropzone
5. Build API route for OpenAI integration
6. Create UI for displaying results
7. Deploy to Vercel