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
  references: readonly ExploreReference[]
  position: readonly [number, number, number]
  cameraOffset: readonly [number, number, number]
}

export interface ExploreReference {
  institution: string
  title: string
  url: string
}

export const EXPLORE_COMPONENTS: readonly ExploreComponent[] = [
  {
    id: 'crater',
    number: 1,
    name: 'Kawah',
    geologicalTerm: 'Crater',
    description:
      'Kawah merupakan cekungan berbentuk mangkuk atau corong yang umumnya terletak di puncak gunung berapi, tepat di atas lubang keluarnya material vulkanik. Kawah terbentuk melalui proses erupsi dan dapat menjadi tempat keluarnya gas serta material vulkanik.',
    fact: 'Kawah dapat menjadi tempat keluarnya gas dan material vulkanik.',
    references: [
      {
        institution: 'NPS',
        title: 'Volcanic Craters',
        url: 'https://www.nps.gov/articles/000/volcanic-craters.htm',
      },
    ],
    position: [0.048, 0.73, 0.05],
    cameraOffset: [0.48, 0.34, 0.82],
  },
  {
    id: 'conduit',
    number: 2,
    name: 'Pipa Kepundan',
    geologicalTerm: 'Main Conduit',
    description:
      'Pipa kepundan merupakan saluran di dalam tubuh gunung berapi yang menghubungkan tempat penyimpanan magma dengan lubang keluarnya magma di permukaan. Melalui saluran ini, magma dapat bergerak naik menuju kawah atau vent.',
    fact: 'Pipa kepundan menghubungkan penyimpanan magma dengan vent di permukaan.',
    references: [
      {
        institution: 'NPS',
        title: 'Anatomy of a Volcano',
        url: 'https://www.nps.gov/subjects/volcanoes/anatomy-of-a-volcano.htm',
      },
    ],
    position: [0.03, 0.2, 0.17],
    cameraOffset: [0.56, 0.28, 0.9],
  },
  {
    id: 'dike-sill',
    number: 3,
    name: 'Retakan Samping',
    geologicalTerm: 'Dike & Sill',
    description:
      'Retakan samping merupakan jalur intrusi magma di dalam batuan. Dike terbentuk ketika magma menyusup dan memotong lapisan batuan, sedangkan sill terbentuk ketika magma menyusup sejajar dengan lapisan batuan.',
    fact: 'Dike memotong lapisan batuan, sedangkan sill menyusup sejajar lapisan.',
    references: [
      {
        institution: 'USGS',
        title: 'Dike',
        url: 'https://volcanoes.usgs.gov/vsc/glossary/dike.html',
      },
      {
        institution: 'USGS',
        title: 'Principal Types of Volcanoes',
        url: 'https://pubs.usgs.gov/gip/volc/types.html',
      },
      {
        institution: 'Geology.com',
        title: 'Igneous Rocks and Volcanic Landforms',
        url: 'https://geology.com/rocks/igneous-and-volcanic-structures/',
      },
    ],
    position: [0.15, 0.02, 0.32],
    cameraOffset: [0.62, 0.25, 0.88],
  },
  {
    id: 'strata',
    number: 4,
    name: 'Lapisan Stratovolkano',
    geologicalTerm: 'Strata Layers',
    description:
      'Lapisan stratovolkano merupakan susunan material vulkanik yang terbentuk dari aktivitas erupsi berulang. Lapisan ini umumnya terdiri atas endapan aliran lava yang berselang-seling dengan abu dan material piroklastik yang mengendap di tubuh gunung berapi.',
    fact: 'Lapisan tefra yang berselang-seling dengan aliran lava membentuk stratovolkano.',
    references: [
      {
        institution: 'USGS',
        title: 'Principal Types of Volcanoes',
        url: 'https://pubs.usgs.gov/gip/volc/types.html',
      },
      {
        institution: 'USGS',
        title: 'Volcanoes!: Lesson 1',
        url: 'https://pubs.usgs.gov/gip/70043848/lesson-1.pdf',
      },
    ],
    position: [-0.18, 0.34, 0.46],
    cameraOffset: [0.66, 0.32, 0.92],
  },
  {
    id: 'magma-chamber',
    number: 5,
    name: 'Dapur Magma',
    geologicalTerm: 'Magma Chamber',
    description:
      'Dapur magma merupakan zona di bawah gunung berapi tempat magma tersimpan sebelum mengalami pergerakan menuju permukaan atau memicu erupsi.',
    fact: 'Dapur magma adalah zona penyimpanan magma di bawah vent sebelum erupsi.',
    references: [
      {
        institution: 'USGS',
        title: 'Magma Chamber',
        url: 'https://volcano.wr.usgs.gov/vsc/glossary/magma_chamber.html',
      },
      {
        institution: 'NPS',
        title: 'Anatomy of a Volcano',
        url: 'https://www.nps.gov/subjects/volcanoes/anatomy-of-a-volcano.htm',
      },
    ],
    position: [-0.05, -0.48, 0.65],
    cameraOffset: [0.66, 0.18, 0.82],
  },
  {
    id: 'subduction-mantle',
    number: 6,
    name: 'Zona Subduksi & Mantel',
    geologicalTerm: 'Subduction Zone & Mantle',
    description:
      'Zona subduksi merupakan wilayah pertemuan lempeng tektonik tempat lempeng samudra menunjam ke bawah lempeng lainnya. Pada kedalaman tertentu, fluida yang dilepaskan dari lempeng yang menunjam membantu proses pelelehan sebagian mantel di atasnya sehingga menghasilkan magma.',
    fact: 'Fluida dari lempeng yang menunjam membantu pelelehan sebagian mantel di atasnya.',
    references: [
      {
        institution: 'USGS',
        title: 'Dynamic Planet',
        url: 'https://volcanoes.usgs.gov/about/edu/dynamicplanet/nutshell.php',
      },
      {
        institution: 'NPS',
        title: 'Subduction Zones',
        url: 'https://www.nps.gov/subjects/geology/plate-tectonics-subduction-zones.htm',
      },
    ],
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
