export type Format = 'Reel' | 'Carousel' | 'Story' | 'Photo'
export type Difficulty = 'Easy' | 'Medium' | 'Advanced'

export interface Idea {
  id: string
  title: string
  format: Format
  description: string
  hook: string
  caption: string
  hashtags: string[]
  trending: boolean
  difficulty: Difficulty
  trendingContext?: string
  saved?: boolean
}

export interface GenerateRequest {
  niche: string
  apiKey: string
}

export interface GenerateResponse {
  ideas: Idea[]
  trendingSummary: string
  error?: string
}
