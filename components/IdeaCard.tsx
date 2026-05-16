'use client'
import { useState } from 'react'
import { Idea } from '@/lib/types'

const FORMAT_STYLES: Record<string, string> = {
  Reel: 'bg-purple-900/50 text-purple-300 border border-purple-700/50',
  Carousel: 'bg-blue-900/50 text-blue-300 border border-blue-700/50',
  Story: 'bg-amber-900/50 text-amber-300 border border-amber-700/50',
  Photo: 'bg-pink-900/50 text-pink-300 border border-pink-700/50',
}

const FORMAT_ICONS: Record<string, string> = {
  Reel: '▶',
  Carousel: '⊞',
  Story: '◎',
  Photo: '⬡',
}

const DIFFICULTY_STYLES: Record<string, string> = {
  Easy: 'text-green-400',
  Medium: 'text-amber-400',
  Advanced: 'text-red-400',
}

interface Props {
  idea: Idea
  index: number
  onSave: (id: string) => void
  onCopyCaption: (caption: string) => void
}

export default function IdeaCard({ idea, index, onSave, onCopyCaption }: Props) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    onCopyCaption(idea.caption)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={`card transition-all duration-200 ${idea.saved ? 'border-ig-pink/40' : ''}`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-gray-500 text-xs font-mono">#{index + 1}</span>
          <span className={`tag ${FORMAT_STYLES[idea.format]}`}>
            {FORMAT_ICONS[idea.format]} {idea.format}
          </span>
          {idea.trending && (
            <span className="tag bg-rose-900/40 text-rose-300 border border-rose-700/40">
              🔥 Trending
            </span>
          )}
          <span className={`text-xs font-medium ${DIFFICULTY_STYLES[idea.difficulty]}`}>
            {idea.difficulty}
          </span>
        </div>
        <button
          onClick={() => onSave(idea.id)}
          className={`shrink-0 text-lg transition-all ${idea.saved ? 'text-ig-pink scale-110' : 'text-gray-600 hover:text-gray-400'}`}
          title={idea.saved ? 'Saved' : 'Save idea'}
        >
          {idea.saved ? '♥' : '♡'}
        </button>
      </div>

      <h3 className="font-semibold text-white text-base mb-1.5 leading-snug">{idea.title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed mb-3">{idea.description}</p>

      <div className="bg-gray-800/60 rounded-xl p-3 mb-3">
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Opening hook</p>
        <p className="text-gray-300 text-sm italic">"{idea.hook}"</p>
      </div>

      {idea.trendingContext && (
        <div className="bg-rose-950/30 border border-rose-900/40 rounded-xl p-3 mb-3">
          <p className="text-xs text-rose-400 font-medium uppercase tracking-wide mb-1">Why it's trending</p>
          <p className="text-gray-400 text-sm">{idea.trendingContext}</p>
        </div>
      )}

      <button
        onClick={() => setExpanded(!expanded)}
        className="text-xs text-gray-500 hover:text-gray-300 transition-colors mb-3 flex items-center gap-1"
      >
        <span>{expanded ? '▲' : '▼'}</span>
        {expanded ? 'Hide' : 'Show'} caption & hashtags
      </button>

      {expanded && (
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Caption</p>
              <button
                onClick={handleCopy}
                className="text-xs text-ig-pink hover:text-white transition-colors"
              >
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed bg-gray-800/60 rounded-xl p-3">{idea.caption}</p>
          </div>

          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-2">Hashtags</p>
            <div className="flex flex-wrap gap-1.5">
              {idea.hashtags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-gray-800 text-gray-400 px-2 py-1 rounded-lg hover:text-ig-pink cursor-pointer transition-colors"
                  onClick={() => navigator.clipboard.writeText(`#${tag}`)}
                  title="Click to copy"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
