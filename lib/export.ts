import { Idea } from './types'

export function exportToCSV(ideas: Idea[], niche: string) {
  const headers = ['#', 'Title', 'Format', 'Difficulty', 'Trending', 'Description', 'Hook', 'Caption', 'Hashtags']
  const rows = ideas.map((idea, i) => [
    i + 1,
    `"${idea.title.replace(/"/g, '""')}"`,
    idea.format,
    idea.difficulty,
    idea.trending ? 'Yes' : 'No',
    `"${idea.description.replace(/"/g, '""')}"`,
    `"${idea.hook.replace(/"/g, '""')}"`,
    `"${idea.caption.replace(/"/g, '""')}"`,
    `"${idea.hashtags.map(h => '#' + h).join(' ')}"`,
  ])

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `instagram-ideas-${niche.replace(/\s+/g, '-')}-${Date.now()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export function exportToText(ideas: Idea[], niche: string) {
  const lines: string[] = [
    `INSTAGRAM IDEAS — ${niche.toUpperCase()}`,
    `Generated: ${new Date().toLocaleDateString()}`,
    '='.repeat(50),
    '',
  ]

  ideas.forEach((idea, i) => {
    lines.push(`${i + 1}. ${idea.title}`)
    lines.push(`   Format: ${idea.format} | Difficulty: ${idea.difficulty}${idea.trending ? ' | 🔥 Trending' : ''}`)
    lines.push(`   ${idea.description}`)
    lines.push(``)
    lines.push(`   Hook: "${idea.hook}"`)
    lines.push(``)
    lines.push(`   Caption:`)
    lines.push(`   ${idea.caption}`)
    lines.push(``)
    lines.push(`   Hashtags: ${idea.hashtags.map(h => '#' + h).join(' ')}`)
    lines.push('')
    lines.push('-'.repeat(50))
    lines.push('')
  })

  const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `instagram-ideas-${niche.replace(/\s+/g, '-')}.txt`
  a.click()
  URL.revokeObjectURL(url)
}
