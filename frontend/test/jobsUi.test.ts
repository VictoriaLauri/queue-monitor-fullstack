/// <reference types="vitest/globals" />
import { cardAccentStyles, formatDateTime, statusLabels, statusStyles } from '../src/lib/jobsUi'

describe('jobsUi helpers', () => {
  it('has labels for all known statuses', () => {
    expect(statusLabels.queued).toBe('Queued')
    expect(statusLabels.processing).toBe('Processing')
    expect(statusLabels.done).toBe('Done')
    expect(statusLabels.failed).toBe('Failed')
  })

  it('has style mappings for all known statuses', () => {
    expect(statusStyles.queued).toContain('bg-')
    expect(statusStyles.processing).toContain('bg-')
    expect(statusStyles.done).toContain('bg-')
    expect(statusStyles.failed).toContain('bg-')

    expect(cardAccentStyles.queued).toContain('border-l-4')
    expect(cardAccentStyles.processing).toContain('border-l-4')
    expect(cardAccentStyles.done).toContain('border-l-4')
    expect(cardAccentStyles.failed).toContain('border-l-4')
  })

  it('returns the original string when date is invalid', () => {
    const invalidInput = 'not-a-date'
    expect(formatDateTime(invalidInput)).toBe(invalidInput)
  })

  it('formats valid date-like input into a non-empty string', () => {
    const result = formatDateTime('2026-03-15T12:00:00.000Z')
    expect(result).toBeTypeOf('string')
    expect(result.length).toBeGreaterThan(0)
  })
})
