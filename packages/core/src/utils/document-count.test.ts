import { describe, it, expect } from 'vitest'
import { toDocumentCountSummary } from './document-count'

describe('toDocumentCountSummary', () => {
  it('maps aggregate row fields to camelCase counts', () => {
    const summary = toDocumentCountSummary(
      { current_drafts: 3, published: 2 },
      '2026-01-01T00:00:00.000Z'
    )

    expect(summary).toEqual({
      currentDrafts: 3,
      published: 2,
      timestamp: '2026-01-01T00:00:00.000Z'
    })
  })

  it('treats null/missing rows as zero', () => {
    expect(toDocumentCountSummary(null, 't')).toEqual({
      currentDrafts: 0,
      published: 0,
      timestamp: 't'
    })
    expect(toDocumentCountSummary({ current_drafts: null, published: null }, 't')).toEqual({
      currentDrafts: 0,
      published: 0,
      timestamp: 't'
    })
  })
})
