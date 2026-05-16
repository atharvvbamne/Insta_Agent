'use client'
import { useState, useEffect } from 'react'
import { Idea } from '@/lib/types'
import { exportToCSV, exportToText } from '@/lib/export'
import IdeaCard from '@/components/IdeaCard'

const AGENT_STEPS = [
  { icon: '🔍', label: 'Searching trending topics…' },
  { icon: '📊', label: 'Analyzing your niche…' },
  { icon: '✍️', label: 'Crafting content ideas…' },
  { icon: '💬', label: 'Writing captions & hashtags…' },
]

export default function Home() {
  const [apiKey, setApiKey] = useState('')
  const [apiKeySaved, setApiKeySaved] = useState(false)
  const [niche, setNiche] = useState('')
  const [loading, setLoading] = useState(false)
  const [agentStep, setAgentStep] = useState(0)
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
  const [trendingSummary, setTrendingSummary] = useState('')
  const [error, setError] = useState('')
  const [showSavedOnly, setShowSavedOnly] = useState(false)
  const [toast, setToast] = useState('')
  const [filterFormat, setFilterFormat] = useState<string>('All')

  useEffect(() => {
    const saved = localStorage.getItem('ig_api_key')
    if (saved) { setApiKey(saved); setApiKeySaved(true) }
    const savedIdeas = localStorage.getItem('ig_saved_ideas')
    if (savedIdeas) setIdeas(JSON.parse(savedIdeas))
    const savedIds = localStorage.getItem('ig_saved_ids')
    if (savedIds) setSavedIds(new Set(JSON.parse(savedIds)))
  }, [])

  const saveApiKey = () => {
    localStorage.setItem('ig_api_key', apiKey)
    setApiKeySaved(true)
    showToast('API key saved!')
  }

  const showToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const handleGenerate = async () => {
    if (!apiKey || !niche.trim()) return
    setLoading(true)
    setError('')
    setIdeas([])
    setTrendingSummary('')
    setAgentStep(0)

    const stepInterval = setInterval(() => {
      setAgentStep(s => Math.min(s + 1, AGENT_STEPS.length - 1))
    }, 1800)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ niche, apiKey }),
      })
      const data = await res.json()
      if (data.error) { setError(data.error); return }
      setIdeas(data.ideas)
      setTrendingSummary(data.trendingSummary)
      localStorage.setItem('ig_saved_ideas', JSON.stringify(data.ideas))
    } catch (e) {
      setError('Network error. Check your API key and try again.')
    } finally {
      clearInterval(stepInterval)
      setLoading(false)
    }
  }

  const toggleSave = (id: string) => {
    setSavedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      localStorage.setItem('ig_saved_ids', JSON.stringify([...next]))
      return next
    })
  }

  const displayedIdeas = ideas
    .map(i => ({ ...i, saved: savedIds.has(i.id) }))
    .filter(i => !showSavedOnly || i.saved)
    .filter(i => filterFormat === 'All' || i.format === filterFormat)

  const savedCount = [...savedIds].filter(id => ideas.some(i => i.id === id)).length

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-gray-800 border border-gray-700 text-white text-sm px-4 py-2.5 rounded-xl shadow-lg">
          {toast}
        </div>
      )}

      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-ig-purple via-ig-pink to-ig-orange flex items-center justify-center text-white text-sm font-bold">ig</div>
            <span className="font-semibold text-white">Instagram Ideas Agent</span>
          </div>
          {savedCount > 0 && (
            <button
              onClick={() => setShowSavedOnly(s => !s)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${showSavedOnly ? 'bg-ig-pink/20 border-ig-pink/50 text-ig-pink' : 'border-gray-700 text-gray-400 hover:border-gray-600'}`}
            >
              ♥ {savedCount} saved
            </button>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {/* API Key */}
        {!apiKeySaved ? (
          <div className="card">
            <p className="text-sm font-medium text-gray-300 mb-1">Anthropic API Key</p>
            <p className="text-xs text-gray-500 mb-3">Stored locally in your browser. Never sent anywhere except the Anthropic API.</p>
            <div className="flex gap-2">
              <input
                type="password"
                className="input"
                placeholder="sk-ant-..."
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && saveApiKey()}
              />
              <button onClick={saveApiKey} disabled={!apiKey} className="btn-primary shrink-0">Save key</button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>✓ API key saved</span>
            <button onClick={() => { setApiKeySaved(false); setApiKey('') }} className="hover:text-gray-300 transition-colors">Change key</button>
          </div>
        )}

        {/* Generator */}
        <div className="card">
          <label className="block text-sm font-medium text-gray-300 mb-2">Your Instagram niche</label>
          <div className="flex gap-2">
            <input
              className="input"
              placeholder="e.g. sustainable fashion, home cooking, travel photography…"
              value={niche}
              onChange={e => setNiche(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !loading && handleGenerate()}
              disabled={loading}
            />
            <button
              onClick={handleGenerate}
              disabled={loading || !apiKey || !niche.trim()}
              className="btn-primary shrink-0"
            >
              {loading ? 'Generating…' : 'Generate ↗'}
            </button>
          </div>

          {/* Quick niche chips */}
          <div className="flex flex-wrap gap-2 mt-3">
            {['Fitness', 'Food', 'Travel', 'Tech', 'Fashion', 'Finance', 'Wellness', 'Photography'].map(n => (
              <button
                key={n}
                onClick={() => setNiche(n)}
                className="text-xs text-gray-500 border border-gray-800 hover:border-gray-600 hover:text-gray-300 px-2.5 py-1 rounded-lg transition-all"
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="card text-center py-8">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-ig-purple via-ig-pink to-ig-orange animate-pulse flex items-center justify-center text-2xl">
                {AGENT_STEPS[agentStep].icon}
              </div>
            </div>
            <p className="text-white font-medium mb-1">{AGENT_STEPS[agentStep].label}</p>
            <p className="text-gray-500 text-sm">The agent is researching and thinking…</p>
            <div className="flex justify-center gap-1.5 mt-4">
              {AGENT_STEPS.map((_, i) => (
                <div key={i} className={`h-1 rounded-full transition-all duration-500 ${i <= agentStep ? 'w-6 bg-ig-pink' : 'w-1.5 bg-gray-700'}`} />
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-950/40 border border-red-900/50 rounded-xl p-4 text-red-400 text-sm">{error}</div>
        )}

        {/* Trending summary */}
        {trendingSummary && !loading && (
          <div className="bg-rose-950/20 border border-rose-900/30 rounded-xl p-4">
            <p className="text-xs text-rose-400 font-semibold uppercase tracking-wide mb-1.5">🔥 Trending now in {niche}</p>
            <p className="text-gray-300 text-sm leading-relaxed">{trendingSummary}</p>
          </div>
        )}

        {/* Filter + Export bar */}
        {ideas.length > 0 && !loading && (
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex gap-1.5">
              {['All', 'Reel', 'Carousel', 'Story', 'Photo'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilterFormat(f)}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${filterFormat === f ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-800 text-gray-500 hover:border-gray-700 hover:text-gray-300'}`}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => exportToCSV(ideas.filter(i => !showSavedOnly || savedIds.has(i.id)), niche)}
                className="text-xs border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 px-3 py-1.5 rounded-lg transition-all"
              >
                ↓ CSV
              </button>
              <button
                onClick={() => exportToText(ideas.filter(i => !showSavedOnly || savedIds.has(i.id)), niche)}
                className="text-xs border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 px-3 py-1.5 rounded-lg transition-all"
              >
                ↓ TXT
              </button>
            </div>
          </div>
        )}

        {/* Ideas grid */}
        {displayedIdeas.length > 0 && !loading && (
          <div className="space-y-3">
            {displayedIdeas.map((idea, i) => (
              <IdeaCard
                key={idea.id}
                idea={idea}
                index={i}
                onSave={toggleSave}
                onCopyCaption={caption => {
                  navigator.clipboard.writeText(caption)
                  showToast('Caption copied!')
                }}
              />
            ))}
          </div>
        )}

        {showSavedOnly && savedCount === 0 && (
          <div className="text-center text-gray-500 text-sm py-8">No saved ideas yet. Click ♡ on any idea to save it.</div>
        )}
      </main>
    </div>
  )
}
