# Instagram Ideas Agent

An AI-powered Instagram content ideas generator with web trend research, caption writing, and hashtag suggestions.

## Features

- **Agent loop** — uses Claude with web search to research trending topics before generating ideas
- **6 tailored ideas** per niche: Reels, Carousels, Stories, Photos
- **Ready-to-use captions** for each idea
- **Hashtag suggestions** (8–12 per idea, click any to copy)
- **Opening hooks** — the first line or visual hook
- **Trending context** — why each trending idea is hot right now
- **Save ideas** — heart any idea, filter to saved only
- **Export** — download as CSV or TXT
- **API key stored locally** — never leaves your browser except to call Anthropic

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 3. Enter your Anthropic API key

Get one at [console.anthropic.com](https://console.anthropic.com). Paste it into the app — it's saved to localStorage only.

## Upgrade: Real web search

The app currently uses a simulated search result. To plug in real web search, replace the `simulateWebSearch` function in `app/api/generate/route.ts` with a real API call:

**Option A — Brave Search API (recommended, free tier available)**
```ts
const res = await fetch(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}`, {
  headers: { 'X-Subscription-Token': process.env.BRAVE_API_KEY! }
})
const data = await res.json()
return data.web.results.slice(0, 5).map((r: any) => `${r.title}: ${r.description}`).join('\n')
```

**Option B — Serper (Google results)**
```ts
const res = await fetch('https://google.serper.dev/search', {
  method: 'POST',
  headers: { 'X-API-KEY': process.env.SERPER_API_KEY!, 'Content-Type': 'application/json' },
  body: JSON.stringify({ q: query })
})
```

Add the key to `.env.local`:
```
BRAVE_API_KEY=your_key_here
```

## Project structure

```
app/
  page.tsx              — Main UI
  layout.tsx            — Root layout
  globals.css           — Tailwind + custom classes
  api/generate/
    route.ts            — Agent loop + tool execution
components/
  IdeaCard.tsx          — Individual idea card
lib/
  types.ts              — Shared TypeScript types
  export.ts             — CSV + TXT export logic
```

## Tech stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Anthropic SDK** with Claude claude-opus-4-5

## Build for production

```bash
npm run build
npm start
```

Or deploy to Vercel in one click — just add your `ANTHROPIC_API_KEY` as an env variable if you want to move the key server-side.
