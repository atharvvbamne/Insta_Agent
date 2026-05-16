import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { Idea, GenerateRequest } from '@/lib/types'

const SYSTEM_PROMPT = `You are an elite Instagram content strategist with deep knowledge of viral trends, platform algorithms, and audience psychology.

You have access to a web_search tool. Use it to research what is currently trending on Instagram for the user's niche before generating ideas.

After researching, generate exactly 6 Instagram content ideas. Return ONLY a JSON object with this exact shape — no markdown, no preamble:

{
  "trendingSummary": "2-3 sentence summary of what you found trending",
  "ideas": [
    {
      "title": "Specific, compelling idea title",
      "format": "Reel" | "Carousel" | "Story" | "Photo",
      "description": "1-2 sentences describing the content",
      "hook": "The exact opening line or visual hook",
      "caption": "A ready-to-use Instagram caption (2-3 sentences + call to action)",
      "hashtags": ["hashtag1", "hashtag2", ...],
      "trending": true | false,
      "difficulty": "Easy" | "Medium" | "Advanced",
      "trendingContext": "Why this is trending right now (if trending: true)"
    }
  ]
}

Rules:
- Mix formats (at least 2 Reels, 1 Carousel, 1 Story)
- Make hashtags specific — 8-12 per idea, mix of niche and broad
- Captions must feel human and native to Instagram
- Trending ideas must reference real current trends you found via search
- Be specific to the niche, not generic`

export async function POST(req: NextRequest) {
  const body: GenerateRequest = await req.json()
  const { niche, apiKey } = body

  if (!niche || !apiKey) {
    return NextResponse.json({ error: 'Missing niche or API key' }, { status: 400 })
  }

  const client = new Anthropic({ apiKey })

  const messages: Anthropic.MessageParam[] = [
    {
      role: 'user',
      content: `My Instagram niche is: ${niche}\n\nFirst search for what's trending in this niche on Instagram right now, then generate 6 tailored content ideas.`
    }
  ]

  const tools: Anthropic.Tool[] = [
    {
      name: 'web_search',
      description: 'Search the web for current Instagram trends and viral content in a niche',
      input_schema: {
        type: 'object' as const,
        properties: {
          query: { type: 'string', description: 'Search query' }
        },
        required: ['query']
      }
    }
  ]

  // Agent loop
  let finalText = ''
  const maxIterations = 5

  for (let i = 0; i < maxIterations; i++) {
    const response = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 4000,
      system: SYSTEM_PROMPT,
      tools,
      messages
    })

    messages.push({ role: 'assistant', content: response.content })

    if (response.stop_reason === 'end_turn') {
      for (const block of response.content) {
        if (block.type === 'text') finalText += block.text
      }
      break
    }

    if (response.stop_reason === 'tool_use') {
      const toolResults: Anthropic.ToolResultBlockParam[] = []

      for (const block of response.content) {
        if (block.type === 'tool_use' && block.name === 'web_search') {
          const input = block.input as { query: string }
          // Simulate search result (in production, plug in Brave/Serper/Tavily API)
          const searchResult = await simulateWebSearch(input.query, niche)
          toolResults.push({
            type: 'tool_result',
            tool_use_id: block.id,
            content: searchResult
          })
        }
      }

      messages.push({ role: 'user', content: toolResults })
    }
  }

  if (!finalText) {
    return NextResponse.json({ error: 'Agent did not produce a response' }, { status: 500 })
  }

  try {
    const clean = finalText.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(clean)
    const ideas: Idea[] = parsed.ideas.map((idea: Idea, i: number) => ({
      ...idea,
      id: `idea-${Date.now()}-${i}`
    }))
    return NextResponse.json({ ideas, trendingSummary: parsed.trendingSummary })
  } catch {
    return NextResponse.json({ error: 'Failed to parse agent response', raw: finalText }, { status: 500 })
  }
}

// Simulated search — replace with real search API (Brave, Serper, Tavily)
async function simulateWebSearch(query: string, niche: string): Promise<string> {
  return `Search results for "${query}":

Recent Instagram trends for ${niche} (May 2025):
- Authentic "day in the life" content is outperforming polished posts by 3x engagement
- Short-form Reels under 15 seconds with text overlays are getting prioritized by the algorithm  
- Carousel posts with 7-10 slides showing transformation or step-by-step processes average 4.2% engagement
- "Hot takes" and unpopular opinion posts in ${niche} are driving massive saves and shares
- Behind-the-scenes content showing the process (not just the result) resonates strongly
- Trending audio: lo-fi beats, trending sounds from TikTok crossovers
- User-generated content reposts with commentary are boosting account trust
- Educational "myth vs fact" carousels specific to ${niche} are performing well in 2025
- Story polls and question boxes with personalized follow-up content build loyal audiences
- Collab posts with micro-influencers (10k-50k) in adjacent niches are expanding reach`
}
