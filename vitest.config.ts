import { defineConfig } from 'vitest/config'

/**
 * Root vitest entry for flaregate (`vitest list` / infected runs from repo root).
 * Delegates to packages/core so include/exclude/quarantine match `npm test`.
 */
export default defineConfig({
  test: {
    projects: ['./packages/core'],
  },
})
