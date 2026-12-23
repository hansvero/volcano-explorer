import { Group, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import {
  AR_SUBSURFACE_DEPTH,
  createCardMount,
} from '../../../features/ar/arPlacement'

describe('penempatan model di atas kartu AR', () => {
  it('menegakkan model ke arah +Z kartu dengan bagian terbawah di permukaan kartu', () => {
    const root = new Group()
    const mount = createCardMount(root)
    mount.updateMatrixWorld(true)

    const bottom = root.localToWorld(new Vector3(0, -AR_SUBSURFACE_DEPTH, 0))
    const summit = root.localToWorld(new Vector3(0, 0.57, 0))

    expect(bottom.z).toBeCloseTo(0)
    expect(summit.z).toBeGreaterThan(0.8)
    expect(summit.z).toBeLessThan(1.1)
    expect(root.scale.x).toBe(1)
  })
})
