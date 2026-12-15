export type ExploreComponentId =
  | 'crater'
  | 'conduit'
  | 'dike-sill'
  | 'strata'
  | 'magma-chamber'
  | 'subduction-mantle'

export interface ExploreComponent {
  id: ExploreComponentId
  number: number
  name: string
  geologicalTerm: string
  description: string
  fact: string
  position: readonly [number, number, number]
  cameraOffset: readonly [number, number, number]
}

export const EXPLORE_COMPONENTS: readonly ExploreComponent[] = [
  {
    id: 'crater',
    number: 1,
    name: 'Kawah',
    geologicalTerm: 'Crater',
    description:
      'Cekungan di puncak gunung yang menjadi saluran keluarnya magma, gas vulkanik, dan material erupsi ke permukaan.',
    fact:
      'Bentuk kawah dapat melebar atau berubah setelah letusan kuat karena runtuhan tepi dan pengikisan material.',
    position: [0.048, 0.73, 0.05],
    cameraOffset: [0.48, 0.34, 0.82],
  },
  {
    id: 'conduit',
    number: 2,
    name: 'Pipa Kepundan',
    geologicalTerm: 'Main Conduit / Vent',
    description:
      'Saluran vertikal utama di tengah tubuh gunung yang menghubungkan dapur magma langsung menuju puncak kawah.',
    fact:
      'Tekanan gas dan magma dapat berubah sepanjang pipa, sehingga kecepatan keluarnya material erupsi juga bervariasi.',
    position: [0.03, 0.2, 0.17],
    cameraOffset: [0.56, 0.28, 0.9],
  },
  {
    id: 'dike-sill',
    number: 3,
    name: 'Retakan Samping',
    geologicalTerm: 'Dike & Sill',
    description:
      'Jalur intrusi magma bercabang: dike memotong lapisan batuan secara vertikal atau miring, sedangkan sill menyusup sejajar lapisan.',
    fact:
      'Intrusi samping dapat membuka jalur baru bagi magma dan membentuk kubah atau vent tambahan di lereng.',
    position: [0.15, 0.02, 0.32],
    cameraOffset: [0.62, 0.25, 0.88],
  },
  {
    id: 'strata',
    number: 4,
    name: 'Lapisan Stratovolkano',
    geologicalTerm: 'Strata Layers',
    description:
      'Susunan berlapis antara aliran lava beku dan endapan material piroklastik dari rangkaian letusan masa lalu.',
    fact:
      'Perbedaan warna dan ketebalan lapisan membantu membaca sejarah aktivitas serta jenis erupsi yang pernah terjadi.',
    position: [-0.18, 0.34, 0.46],
    cameraOffset: [0.66, 0.32, 0.92],
  },
  {
    id: 'magma-chamber',
    number: 5,
    name: 'Dapur Magma',
    geologicalTerm: 'Magma Chamber',
    description:
      'Rongga penampungan magma cair bersuhu tinggi dan bertekanan besar di bagian bawah tubuh gunung berapi.',
    fact:
      'Magma dapat bermigrasi, bercampur, atau mengembangkan gas sebelum naik menuju pipa kepundan.',
    position: [-0.05, -0.48, 0.65],
    cameraOffset: [0.66, 0.18, 0.82],
  },
  {
    id: 'subduction-mantle',
    number: 6,
    name: 'Zona Subduksi & Mantel',
    geologicalTerm: 'Subduction Zone & Mantle',
    description:
      'Area penunjaman lempeng tektonik di bawah kerak bumi yang memicu pelelehan batuan mantel menjadi pasokan magma baru.',
    fact:
      'Air dan material terubah pada lempeng yang menunjam menurunkan titik lebur mantel dan membantu pembentukan magma.',
    position: [-0.06, -1.09, 0.58],
    cameraOffset: [0.72, -0.12, 0.92],
  },
] as const

export function getExploreComponent(
  id: ExploreComponentId,
): ExploreComponent {
  return (
    EXPLORE_COMPONENTS.find((component) => component.id === id) ??
    EXPLORE_COMPONENTS[0]
  )
}
