/**
 * Document count summary helper
 *
 * Pure mapper for CMS document draft/published counts (tenant-scoped queries).
 */

export type DocumentCountRow = {
  current_drafts: number | null
  published: number | null
}

export type DocumentCountSummary = {
  currentDrafts: number
  published: number
  timestamp: string
}

/**
 * Normalize a SQL aggregate row into a stable JSON summary.
 */
export function toDocumentCountSummary(
  row: DocumentCountRow | null | undefined,
  timestamp: string = new Date().toISOString()
): DocumentCountSummary {
  return {
    currentDrafts: Number(row?.current_drafts ?? 0),
    published: Number(row?.published ?? 0),
    timestamp
  }
}
