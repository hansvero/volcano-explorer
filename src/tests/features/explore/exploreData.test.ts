import { Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { EXPLORE_COMPONENTS } from '../../../data/exploreComponents'
import {
  calculateFloatingCalloutLayout,
  isFocusComplete,
  lerpFocus,
} from '../../../features/explore/exploreFocus'

describe('exploration component data', () => {
  it('defines six ordered geology components with unique IDs', () => {
    expect(EXPLORE_COMPONENTS).toHaveLength(6)
    expect(EXPLORE_COMPONENTS.map((item) => item.number)).toEqual([
      1, 2, 3, 4, 5, 6,
    ])
    expect(EXPLORE_COMPONENTS.map((item) => item.geologicalTerm)).toEqual([
      'Crater',
      'Main Conduit',
      'Dike & Sill',
      'Strata Layers',
      'Magma Chamber',
      'Subduction Zone & Mantle',
    ])
    expect(new Set(EXPLORE_COMPONENTS.map((item) => item.id)).size).toBe(6)
    for (const component of EXPLORE_COMPONENTS) {
      expect(component.description).not.toBe('')
      expect(component.references.length).toBeGreaterThan(0)
      for (const reference of component.references) {
        expect(reference.institution).not.toBe('')
        expect(reference.title).not.toBe('')
        expect(reference.url).toMatch(/^https:\/\//)
      }
    }
  })

  it('lerps focus toward a target and detects completion', () => {
    const current = new Vector3(0, 0, 0)
    const target = new Vector3(1, 0, 0)
    const halfway = lerpFocus(current, target, 0.5)

    expect(halfway.x).toBeCloseTo(0.5)
    expect(isFocusComplete(halfway, target, 0.6)).toBe(true)
    expect(isFocusComplete(current, target, 0.01)).toBe(false)
  })

  it('clamps the floating callout inside the viewport and returns a leader edge', () => {
    const layout = calculateFloatingCalloutLayout(
      380,
      15,
      260,
      150,
      420,
      340,
    )

    expect(layout.cardLeft).toBeGreaterThanOrEqual(16)
    expect(layout.cardTop).toBeGreaterThanOrEqual(16)
    expect(layout.cardLeft + 260).toBeLessThanOrEqual(404)
    expect(layout.cardTop + 150).toBeLessThanOrEqual(324)
    expect(layout.lineEndX).toBeGreaterThanOrEqual(layout.cardLeft)
    expect(layout.lineEndX).toBeLessThanOrEqual(layout.cardLeft + 260)
  })
})
