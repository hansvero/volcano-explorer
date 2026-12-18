import { Group, type Object3D } from 'three'

// Satuan anchor MindAR: 1.0 = lebar kartu target (14 cm saat dicetak).
/** Lebar gunung ≈ 0.66 × 1.1 ≈ 73% lebar kartu (±10 cm). */
export const AR_MODEL_SCALE = 1.1
/** Titik terbawah penampang X-Ray (lempeng subduksi) berada ±0.29 di bawah alas gunung. */
export const AR_SUBSURFACE_DEPTH = 0.29

/**
 * Membungkus grup simulasi agar berdiri di atas kartu tanpa mengubah
 * transformasi grup itu sendiri (Pratinjau 3D tetap sama).
 */
export function createCardMount(simulationRoot: Object3D): Group {
  const mount = new Group()
  mount.name = 'AR card mount'
  // Model Y-up → tegak lurus bidang kartu (+Z MindAR)
  mount.rotation.x = Math.PI / 2
  mount.scale.setScalar(AR_MODEL_SCALE)
  mount.position.z = AR_SUBSURFACE_DEPTH * AR_MODEL_SCALE
  mount.add(simulationRoot)
  return mount
}
