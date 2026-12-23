import { describe, expect, it } from 'vitest'
import {
  EARLY_WARNING_SIGNS,
  MITIGATION_PHASES,
  MITIGATION_STATUSES,
} from '../../data/mitigationContent'

describe('mitigation content', () => {
  it('defines all four official status levels in order', () => {
    expect(MITIGATION_STATUSES.map((item) => item.level)).toEqual([
      'Level I',
      'Level II',
      'Level III',
      'Level IV',
    ])
  })

  it('defines before, during, and after safety phases', () => {
    expect(MITIGATION_PHASES.map((item) => item.id)).toEqual([
      'before',
      'during',
      'after',
    ])
  })

  it('defines six early-warning natural signs', () => {
    expect(EARLY_WARNING_SIGNS).toHaveLength(6)
    expect(new Set(EARLY_WARNING_SIGNS.map((item) => item.id)).size).toBe(6)
    expect(EARLY_WARNING_SIGNS.every((item) => item.geologyTag)).toBe(true)
  })
})
