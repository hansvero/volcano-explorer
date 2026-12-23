export type GeologicalStageId =
  | 'NORMAL'
  | 'PEMBENTUKAN_MAGMA'
  | 'PERGERAKAN_MAGMA'
  | 'AKUMULASI_MAGMA'
  | 'PENINGKATAN_TEKANAN'
  | 'AKTIVITAS_VULKANIK'
  | 'ERUPSI'

export type SimulationPlaybackState = 'idle' | 'running' | 'paused' | 'complete'

export type GeologicalSourceId =
  | 'restful-or-restless'
  | 'dynamic-planet'
  | 'nps-volcanic-eruptions'
  | 'how-can-we-tell'
  | 'how-do-volcanoes-erupt'
  | 'usgs-dike'

export interface GeologicalSourceReference {
  id: GeologicalSourceId
  agency: 'USGS' | 'NPS'
  title: string
  url: string
}

export interface GeologicalStageDefinition {
  id: GeologicalStageId
  order: number
  shortLabel: string
  title: string
  causeText: string
  scientificExplanation: string
  cautionNote?: string
  visualIndicators: readonly string[]
  defaultDurationSeconds: number
  sourceIds: readonly GeologicalSourceId[]
  reviewNote?: string
}

export interface GeologicalVisualWeights {
  /** Custom GLB shader vertical magma fill level (0.0 - 1.0) */
  magmaLevel: number
  /** Custom GLB shader thermal radiance intensity (0.0 - 3.0) */
  heat: number
  /** Stage 1-7: X-Ray mantle silhouette & curved tectonic slab base visibility (dim in Stage 1, clear in Stages 2-7) */
  mantleSilhouette: number
  /** Stage 2-7: inclined subduction flow lines & directional chevrons moving down the slab */
  subductionFlow: number
  /** Stage 2-7: focused pulsing molten glow at slab friction / partial-melting zone */
  mantleGlow: number
  /** Stage 3-7: wavy UV-scrolling magma tendrils & fine embers rising to chamber base */
  deepMagmaAscent: number
  /** Stage 4+: pulsing magma chamber PointLight & volumetric halo */
  chamberPulse: number
  /** Stage 5+: turbulent rising gas particles (THREE.Points) in conduit */
  gasBubbles: number
  /** Stage 3-7: chamber surface boiling bubbles, sparse to aggressive */
  boilingBubbles: number
  /** Stage 3-7: rising heat vapor from chamber toward crater pipe */
  heatVapor: number
  /** Stage 6-7: circular fading seismic wave rings */
  seismicWaves: number
  /** Stage 6-7: edifice micro-shake intensity (stronger in Stage 7) */
  shakeIntensity: number
  /** Stage 6: thin fumarole/crater smoke wisps */
  craterSmoke: number
  /** Stage 7: billowing eruption smoke/ash plume (THREE.Points) */
  ashColumn: number
  /** Stage 7: ballistic glowing fire sparks/ejecta with gravity */
  ejectaIntensity: number
  /** Stage 7: slope-hugging UV-scrolling lava flow progression */
  lavaFlowProgress: number
  /** Stage 6-7: summit crater PointLight & incandescent halo */
  craterGlow: number
  /** Relative particle simulation speed multiplier */
  particleSpeed: number
}

export interface GeologicalSimulationSnapshot {
  stage: GeologicalStageId
  stageIndex: number
  totalStages: number
  playbackState: SimulationPlaybackState
  stageElapsedSeconds: number
  stageDurationSeconds: number
  stageProgress: number
  overallProgress: number
  durationMultiplier: number
  totalTimeSeconds: number
  weights: GeologicalVisualWeights
}

export interface StageShaderSpec {
  readonly magmaLevel: number
  readonly heat: number
}

export const STAGE_SHADER_SPECS: Readonly<Record<GeologicalStageId, StageShaderSpec>> = {
  NORMAL: { magmaLevel: 0.0, heat: 0.0 },
  PEMBENTUKAN_MAGMA: { magmaLevel: 0.25, heat: 0.5 },
  PERGERAKAN_MAGMA: { magmaLevel: 0.4, heat: 1.0 },
  AKUMULASI_MAGMA: { magmaLevel: 0.55, heat: 1.5 },
  PENINGKATAN_TEKANAN: { magmaLevel: 0.78, heat: 1.9 },
  AKTIVITAS_VULKANIK: { magmaLevel: 0.95, heat: 2.3 },
  ERUPSI: { magmaLevel: 1.0, heat: 3.0 },
}

export const GEOLOGICAL_STAGE_ORDER: readonly GeologicalStageId[] = [
  'NORMAL',
  'PEMBENTUKAN_MAGMA',
  'PERGERAKAN_MAGMA',
  'AKUMULASI_MAGMA',
  'PENINGKATAN_TEKANAN',
  'AKTIVITAS_VULKANIK',
  'ERUPSI',
]

export const GEOLOGICAL_SOURCE_REFERENCES: Readonly<
  Record<GeologicalSourceId, GeologicalSourceReference>
> = {
  'how-do-volcanoes-erupt': {
    id: 'how-do-volcanoes-erupt',
    agency: 'USGS',
    title: 'How Do Volcanoes Erupt?',
    url: 'https://www.usgs.gov/faqs/how-do-volcanoes-erupt',
  },
  'restful-or-restless': {
    id: 'restful-or-restless',
    agency: 'USGS',
    title: "Restful or restless? How we recognize volcanic 'unrest'",
    url: 'https://www.usgs.gov/observatories/calvo/news/restful-or-restless-how-we-recognize-volcanic-unrest',
  },
  'dynamic-planet': {
    id: 'dynamic-planet',
    agency: 'USGS',
    title: 'Dynamic Planet',
    url: 'https://volcanoes.usgs.gov/about/edu/dynamicplanet/nutshell.php',
  },
  'nps-volcanic-eruptions': {
    id: 'nps-volcanic-eruptions',
    agency: 'NPS',
    title: 'Volcanic Eruptions',
    url: 'https://www.nps.gov/subjects/volcanoes/volcanic-eruptions.htm',
  },
  'how-can-we-tell': {
    id: 'how-can-we-tell',
    agency: 'USGS',
    title: 'How can we tell when a volcano will erupt?',
    url: 'https://www.usgs.gov/faqs/how-can-we-tell-when-volcano-will-erupt',
  },
  'usgs-dike': {
    id: 'usgs-dike',
    agency: 'USGS',
    title: 'Dike',
    url: 'https://volcanoes.usgs.gov/vsc/glossary/dike.html',
  },
}

export const GEOLOGICAL_STAGES: readonly GeologicalStageDefinition[] = [
  {
    id: 'NORMAL',
    order: 1,
    shortLabel: '1. Normal',
    title: 'Tahap 1 — Kondisi Awal Gunung Berapi',
    causeText:
      'Kondisi awal sistem gunung berapi: struktur permukaan dan bawah permukaan berada pada tingkat aktivitas dasar (background activity). Kondisi ini menjadi acuan untuk mengenali perubahan aktivitas seperti peningkatan gempa vulkanik, deformasi permukaan, dan perubahan emisi gas.',
    scientificExplanation:
      'Kondisi awal sistem gunung berapi: struktur permukaan dan bawah permukaan berada pada tingkat aktivitas dasar (background activity). Kondisi ini menjadi acuan untuk mengenali perubahan aktivitas seperti peningkatan gempa vulkanik, deformasi permukaan, dan perubahan emisi gas.',
    visualIndicators: [
      'Struktur permukaan dan bawah permukaan berada pada tingkat aktivitas dasar',
      'Gempa vulkanik, deformasi permukaan, dan emisi gas dibandingkan dengan kondisi dasar',
      'Perubahan aktivitas menjadi acuan untuk mengenali peningkatan aktivitas',
    ],
    defaultDurationSeconds: 8,
    sourceIds: ['restful-or-restless'],
  },
  {
    id: 'PEMBENTUKAN_MAGMA',
    order: 2,
    shortLabel: '2. Pembentukan',
    title: 'Tahap 2 — Proses Pembentukan Magma',
    causeText:
      'Proses geologi: pada zona subduksi, lempeng samudra yang menunjam melepaskan fluida ke mantel di atasnya. Fluida tersebut menurunkan temperatur leleh batuan mantel sehingga terjadi peleburan sebagian (partial melting) dan menghasilkan magma.',
    scientificExplanation:
      'Proses geologi: pada zona subduksi, lempeng samudra yang menunjam melepaskan fluida ke mantel di atasnya. Fluida tersebut menurunkan temperatur leleh batuan mantel sehingga terjadi peleburan sebagian (partial melting) dan menghasilkan magma.',
    visualIndicators: [
      'Lempeng samudra yang menunjam melepaskan fluida ke mantel di atasnya',
      'Fluida menurunkan temperatur leleh batuan mantel',
      'Peleburan sebagian menghasilkan magma',
    ],
    defaultDurationSeconds: 12,
    sourceIds: ['dynamic-planet'],
  },
  {
    id: 'PERGERAKAN_MAGMA',
    order: 3,
    shortLabel: '3. Pergerakan',
    title: 'Tahap 3 — Pergerakan Magma Menuju Kerak Bumi',
    causeText:
      'Akibat peleburan sebagian: magma memiliki densitas lebih rendah daripada batuan padat di sekitarnya sehingga cenderung naik akibat gaya apung. Dalam perjalanannya, magma dapat bergerak melalui rekahan batuan atau jalur intrusi yang disebut dike.',
    scientificExplanation:
      'Akibat peleburan sebagian: magma memiliki densitas lebih rendah daripada batuan padat di sekitarnya sehingga cenderung naik akibat gaya apung. Dalam perjalanannya, magma dapat bergerak melalui rekahan batuan atau jalur intrusi yang disebut dike.',
    visualIndicators: [
      'Magma memiliki densitas lebih rendah daripada batuan padat di sekitarnya',
      'Gaya apung mendorong magma naik',
      'Magma bergerak melalui rekahan batuan atau jalur intrusi dike',
    ],
    defaultDurationSeconds: 11,
    sourceIds: ['nps-volcanic-eruptions', 'usgs-dike'],
  },
  {
    id: 'AKUMULASI_MAGMA',
    order: 4,
    shortLabel: '4. Akumulasi',
    title: 'Tahap 4 — Akumulasi Magma di Dapur Magma',
    causeText:
      'Akibat kenaikan magma: magma dapat berkumpul di bagian bawah kerak bumi atau membentuk dapur magma ketika mencapai wilayah dengan kondisi keseimbangan gaya apung dan tekanan terhadap batuan di sekitarnya.',
    scientificExplanation:
      'Akibat kenaikan magma: magma dapat berkumpul di bagian bawah kerak bumi atau membentuk dapur magma ketika mencapai wilayah dengan kondisi keseimbangan gaya apung dan tekanan terhadap batuan di sekitarnya.',
    visualIndicators: [
      'Magma dapat berkumpul di bagian bawah kerak bumi',
      'Dapur magma terbentuk pada wilayah keseimbangan gaya apung dan tekanan',
      'Akumulasi magma terjadi pada kondisi keseimbangan terhadap batuan di sekitarnya',
    ],
    defaultDurationSeconds: 11,
    sourceIds: ['nps-volcanic-eruptions'],
  },
  {
    id: 'PENINGKATAN_TEKANAN',
    order: 5,
    shortLabel: '5. Tekanan Gas',
    title: 'Tahap 5 — Peningkatan Tekanan dan Eksolusi Gas',
    causeText:
      'Akibat akumulasi dan kenaikan magma: ketika magma bergerak mendekati permukaan, tekanan di sekitarnya menurun sehingga gas volatil yang sebelumnya terlarut mulai keluar dari magma dan membentuk gelembung. Ekspansi gas tersebut meningkatkan tekanan dan dapat membantu mendorong magma menuju permukaan.',
    scientificExplanation:
      'Akibat akumulasi dan kenaikan magma: ketika magma bergerak mendekati permukaan, tekanan di sekitarnya menurun sehingga gas volatil yang sebelumnya terlarut mulai keluar dari magma dan membentuk gelembung. Ekspansi gas tersebut meningkatkan tekanan dan dapat membantu mendorong magma menuju permukaan.',
    visualIndicators: [
      'Tekanan di sekitar magma menurun saat mendekati permukaan',
      'Gas volatil terlarut keluar dan membentuk gelembung',
      'Ekspansi gas meningkatkan tekanan dan membantu mendorong magma',
    ],
    defaultDurationSeconds: 12,
    sourceIds: ['nps-volcanic-eruptions'],
  },
  {
    id: 'AKTIVITAS_VULKANIK',
    order: 6,
    shortLabel: '6. Aktivitas',
    title: 'Tahap 6 — Aktivitas Vulkanik Menjelang Erupsi',
    causeText:
      'Akibat meningkatnya aktivitas sistem magmatik: pergerakan magma dapat memicu peningkatan gempa vulkanik, deformasi permukaan, serta perubahan aktivitas fumarola dan emisi gas. Gejala tersebut menjadi indikator peningkatan aktivitas gunung berapi, tetapi tidak selalu berakhir dengan erupsi.',
    scientificExplanation:
      'Akibat meningkatnya aktivitas sistem magmatik: pergerakan magma dapat memicu peningkatan gempa vulkanik, deformasi permukaan, serta perubahan aktivitas fumarola dan emisi gas. Gejala tersebut menjadi indikator peningkatan aktivitas gunung berapi, tetapi tidak selalu berakhir dengan erupsi.',
    visualIndicators: [
      'Pergerakan magma dapat meningkatkan gempa vulkanik',
      'Deformasi permukaan serta perubahan fumarola dan emisi gas dapat muncul',
      'Gejala tersebut tidak selalu berakhir dengan erupsi',
    ],
    defaultDurationSeconds: 13,
    sourceIds: ['how-can-we-tell'],
  },
  {
    id: 'ERUPSI',
    order: 7,
    shortLabel: '7. Erupsi',
    title: 'Tahap 7 — Erupsi Gunung Berapi',
    causeText:
      'Akibat meningkatnya tekanan gas dan keluarnya magma ke permukaan: erupsi dapat menghasilkan material vulkanik seperti abu, fragmen batuan, dan material pijar. Bergantung pada karakteristik magma dan tipe erupsi, aktivitas tersebut juga dapat membentuk kolom erupsi atau aliran lava di lereng gunung.',
    scientificExplanation:
      'Akibat meningkatnya tekanan gas dan keluarnya magma ke permukaan: erupsi dapat menghasilkan material vulkanik seperti abu, fragmen batuan, dan material pijar. Bergantung pada karakteristik magma dan tipe erupsi, aktivitas tersebut juga dapat membentuk kolom erupsi atau aliran lava di lereng gunung.',
    visualIndicators: [
      'Erupsi dapat menghasilkan abu, fragmen batuan, dan material pijar',
      'Kolom erupsi dapat terbentuk bergantung karakteristik magma dan tipe erupsi',
      'Aliran lava dapat terbentuk di lereng gunung pada tipe erupsi tertentu',
    ],
    defaultDurationSeconds: 16,
    sourceIds: ['how-do-volcanoes-erupt'],
  },
]

const MIN_DURATION_MULTIPLIER = 0.5
const MAX_DURATION_MULTIPLIER = 2.5
const TRANSITION_BLEND_SECONDS = 0.75
export const NARRATION_POST_HOLD_SECONDS = 2.5

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function clamp01(value: number): number {
  return clamp(value, 0, 1)
}

export function smoothstep01(value: number): number {
  const t = clamp01(value)
  return t * t * (3 - 2 * t)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function lerpWeights(
  from: GeologicalVisualWeights,
  to: GeologicalVisualWeights,
  alpha: number,
): GeologicalVisualWeights {
  const t = smoothstep01(alpha)
  return {
    magmaLevel: lerp(from.magmaLevel, to.magmaLevel, t),
    heat: lerp(from.heat, to.heat, t),
    mantleSilhouette: lerp(from.mantleSilhouette, to.mantleSilhouette, t),
    subductionFlow: lerp(from.subductionFlow, to.subductionFlow, t),
    mantleGlow: lerp(from.mantleGlow, to.mantleGlow, t),
    deepMagmaAscent: lerp(from.deepMagmaAscent, to.deepMagmaAscent, t),
    chamberPulse: lerp(from.chamberPulse, to.chamberPulse, t),
    gasBubbles: lerp(from.gasBubbles, to.gasBubbles, t),
    boilingBubbles: lerp(from.boilingBubbles, to.boilingBubbles, t),
    heatVapor: lerp(from.heatVapor, to.heatVapor, t),
    seismicWaves: lerp(from.seismicWaves, to.seismicWaves, t),
    shakeIntensity: lerp(from.shakeIntensity, to.shakeIntensity, t),
    craterSmoke: lerp(from.craterSmoke, to.craterSmoke, t),
    ashColumn: lerp(from.ashColumn, to.ashColumn, t),
    ejectaIntensity: lerp(from.ejectaIntensity, to.ejectaIntensity, t),
    lavaFlowProgress: lerp(from.lavaFlowProgress, to.lavaFlowProgress, t),
    craterGlow: lerp(from.craterGlow, to.craterGlow, t),
    particleSpeed: lerp(from.particleSpeed, to.particleSpeed, t),
  }
}

export function computeTargetWeightsForStage(
  stage: GeologicalStageId,
  progressInput: number,
): GeologicalVisualWeights {
  const p = clamp01(progressInput)
  const s = smoothstep01(p)

  switch (stage) {
    case 'NORMAL':
      return {
        magmaLevel: 0.0,
        heat: 0.0,
        mantleSilhouette: 0.26,
        subductionFlow: 0.0,
        mantleGlow: 0.0,
        deepMagmaAscent: 0.0,
        chamberPulse: 0.0,
        gasBubbles: 0.0,
        boilingBubbles: 0.0,
        heatVapor: 0.0,
        seismicWaves: 0.0,
        shakeIntensity: 0.0,
        craterSmoke: 0.0,
        ashColumn: 0.0,
        ejectaIntensity: 0.0,
        lavaFlowProgress: 0.0,
        craterGlow: 0.0,
        particleSpeed: 0.0,
      }

    case 'PEMBENTUKAN_MAGMA':
      return {
        magmaLevel: lerp(0.08, STAGE_SHADER_SPECS.PEMBENTUKAN_MAGMA.magmaLevel, s),
        heat: lerp(0.18, STAGE_SHADER_SPECS.PEMBENTUKAN_MAGMA.heat, s),
        mantleSilhouette: lerp(0.55, 1.0, s),
        subductionFlow: clamp01(0.35 + s * 0.65),
        mantleGlow: clamp01(0.16 + s * 0.84),
        deepMagmaAscent: 0.0,
        chamberPulse: 0.0,
        gasBubbles: 0.0,
        boilingBubbles: 0.0,
        heatVapor: 0.0,
        seismicWaves: 0.0,
        shakeIntensity: 0.0,
        craterSmoke: 0.0,
        ashColumn: 0.0,
        ejectaIntensity: 0.0,
        lavaFlowProgress: 0.0,
        craterGlow: 0.0,
        particleSpeed: 0.65,
      }

    case 'PERGERAKAN_MAGMA':
      return {
        magmaLevel: lerp(0.26, STAGE_SHADER_SPECS.PERGERAKAN_MAGMA.magmaLevel, s),
        heat: lerp(0.55, STAGE_SHADER_SPECS.PERGERAKAN_MAGMA.heat, s),
        mantleSilhouette: 1.0,
        subductionFlow: 1.0,
        mantleGlow: 1.0,
        deepMagmaAscent: clamp01(0.14 + s * 0.86),
        chamberPulse: 0.25 * s,
        gasBubbles: 0.0,
        boilingBubbles: 0.18 * s,
        heatVapor: 0.14 * s,
        seismicWaves: 0.0,
        shakeIntensity: 0.0,
        craterSmoke: 0.0,
        ashColumn: 0.0,
        ejectaIntensity: 0.0,
        lavaFlowProgress: 0.0,
        craterGlow: 0.0,
        particleSpeed: 0.85,
      }

    case 'AKUMULASI_MAGMA':
      return {
        magmaLevel: lerp(0.42, STAGE_SHADER_SPECS.AKUMULASI_MAGMA.magmaLevel, s),
        heat: lerp(1.05, STAGE_SHADER_SPECS.AKUMULASI_MAGMA.heat, s),
        mantleSilhouette: 0.96,
        subductionFlow: 0.94,
        mantleGlow: 0.96,
        deepMagmaAscent: 1.0,
        chamberPulse: clamp01(0.45 + s * 0.55),
        gasBubbles: 0.0,
        boilingBubbles: clamp01(0.38 + s * 0.62),
        heatVapor: clamp01(0.32 + s * 0.68),
        seismicWaves: 0.0,
        shakeIntensity: 0.0,
        craterSmoke: 0.0,
        ashColumn: 0.0,
        ejectaIntensity: 0.0,
        lavaFlowProgress: 0.0,
        craterGlow: 0.0,
        particleSpeed: 1.0,
      }

    case 'PENINGKATAN_TEKANAN':
      return {
        magmaLevel: lerp(0.58, STAGE_SHADER_SPECS.PENINGKATAN_TEKANAN.magmaLevel, s),
        heat: lerp(1.55, STAGE_SHADER_SPECS.PENINGKATAN_TEKANAN.heat, s),
        mantleSilhouette: 0.94,
        subductionFlow: 0.92,
        mantleGlow: 0.95,
        deepMagmaAscent: 1.0,
        chamberPulse: 1.0,
        gasBubbles: clamp01(0.32 + s * 0.68),
        boilingBubbles: clamp01(0.68 + s * 0.32),
        heatVapor: clamp01(0.62 + s * 0.38),
        seismicWaves: 0.0,
        shakeIntensity: 0.0,
        craterSmoke: 0.0,
        ashColumn: 0.0,
        ejectaIntensity: 0.0,
        lavaFlowProgress: 0.0,
        craterGlow: 0.0,
        particleSpeed: 1.18,
      }

    case 'AKTIVITAS_VULKANIK':
      return {
        magmaLevel: lerp(0.8, STAGE_SHADER_SPECS.AKTIVITAS_VULKANIK.magmaLevel, s),
        heat: lerp(1.95, STAGE_SHADER_SPECS.AKTIVITAS_VULKANIK.heat, s),
        mantleSilhouette: 0.92,
        subductionFlow: 0.9,
        mantleGlow: 0.94,
        deepMagmaAscent: 1.0,
        chamberPulse: 1.0,
        gasBubbles: 0.92,
        boilingBubbles: 0.92,
        heatVapor: 0.88,
        seismicWaves: clamp01(0.4 + s * 0.6),
        shakeIntensity: lerp(0.25, 0.42, s),
        craterSmoke: clamp01(0.28 + s * 0.72),
        ashColumn: 0.0,
        ejectaIntensity: 0.0,
        lavaFlowProgress: 0.0,
        craterGlow: 0.32 * s,
        particleSpeed: 1.38,
      }

    case 'ERUPSI':
      return {
        magmaLevel: STAGE_SHADER_SPECS.ERUPSI.magmaLevel,
        heat: lerp(2.55, STAGE_SHADER_SPECS.ERUPSI.heat, smoothstep01(p / 0.35)),
        mantleSilhouette: 0.92,
        subductionFlow: 0.9,
        mantleGlow: 0.96,
        deepMagmaAscent: 1.0,
        chamberPulse: 1.0,
        gasBubbles: 1.0,
        boilingBubbles: 1.0,
        heatVapor: 1.0,
        seismicWaves: 0.72,
        shakeIntensity: lerp(0.75, 1.0, smoothstep01(p / 0.3)),
        craterSmoke: 0.45,
        ashColumn: clamp01(0.35 + smoothstep01(p / 0.35) * 0.65),
        ejectaIntensity: clamp01(0.38 + smoothstep01(p / 0.32) * 0.62),
        lavaFlowProgress: clamp01(smoothstep01((p - 0.03) / 0.82)),
        craterGlow: clamp01(0.65 + smoothstep01(p / 0.25) * 0.35),
        particleSpeed: 1.85,
      }
  }
}

export function getStageDefinition(stage: GeologicalStageId): GeologicalStageDefinition {
  const found = GEOLOGICAL_STAGES.find((item) => item.id === stage)
  return found ?? GEOLOGICAL_STAGES[0]
}

export function getStageSourceReferences(
  stage: GeologicalStageId,
): readonly GeologicalSourceReference[] {
  return getStageDefinition(stage).sourceIds.map(
    (sourceId) => GEOLOGICAL_SOURCE_REFERENCES[sourceId],
  )
}

export class GeologicalSimulationController {
  private currentStageIndex = 0
  private playback: SimulationPlaybackState = 'idle'
  private stageElapsed = 0
  private durationMultiplier = 1
  private totalTime = 0
  private previousWeights: GeologicalVisualWeights = computeTargetWeightsForStage('NORMAL', 0)
  private transitionElapsed = TRANSITION_BLEND_SECONDS
  private transitionWhilePaused = false
  private readonly narrationDurations = new Map<number, number>()

  get stage(): GeologicalStageId {
    return GEOLOGICAL_STAGE_ORDER[this.currentStageIndex]
  }

  get stageIndex(): number {
    return this.currentStageIndex
  }

  get playbackState(): SimulationPlaybackState {
    return this.playback
  }

  get isTransitioning(): boolean {
    return (
      (this.playback !== 'paused' || this.transitionWhilePaused) &&
      this.transitionElapsed < TRANSITION_BLEND_SECONDS
    )
  }

  getStageDurationSeconds(index = this.currentStageIndex): number {
    const def = GEOLOGICAL_STAGES[index] ?? GEOLOGICAL_STAGES[0]
    const narrationDuration = this.narrationDurations.get(index)
    if (narrationDuration !== undefined) {
      return (
        narrationDuration * this.durationMultiplier +
        NARRATION_POST_HOLD_SECONDS
      )
    }
    return def.defaultDurationSeconds * this.durationMultiplier
  }

  setNarrationStageDuration(index: number, durationSeconds: number): void {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= GEOLOGICAL_STAGE_ORDER.length ||
      !Number.isFinite(durationSeconds) ||
      durationSeconds <= 0
    ) {
      return
    }
    this.narrationDurations.set(index, durationSeconds)
  }

  clearNarrationStageDurations(): void {
    this.narrationDurations.clear()
  }

  setDurationMultiplier(multiplier: number): GeologicalSimulationSnapshot {
    const clamped = clamp(
      Number.isFinite(multiplier) ? multiplier : 1,
      MIN_DURATION_MULTIPLIER,
      MAX_DURATION_MULTIPLIER,
    )
    const oldDuration = this.getStageDurationSeconds()
    const progressFraction = oldDuration > 0 ? clamp01(this.stageElapsed / oldDuration) : 0
    this.durationMultiplier = clamped
    this.stageElapsed = progressFraction * this.getStageDurationSeconds()
    return this.getSnapshot()
  }

  start(): GeologicalSimulationSnapshot {
    if (this.playback === 'complete') {
      this.currentStageIndex = 0
      this.stageElapsed = 0
      this.beginTransition()
    }
    this.playback = 'running'
    return this.getSnapshot()
  }

  pause(): GeologicalSimulationSnapshot {
    if (this.playback === 'running') {
      this.playback = 'paused'
      this.transitionWhilePaused = false
    }
    return this.getSnapshot()
  }

  resume(): GeologicalSimulationSnapshot {
    if (this.playback === 'paused') {
      this.playback = 'running'
    }
    return this.getSnapshot()
  }

  reset(): GeologicalSimulationSnapshot {
    this.currentStageIndex = 0
    this.stageElapsed = 0
    this.playback = 'idle'
    this.previousWeights = computeTargetWeightsForStage('NORMAL', 0)
    this.transitionElapsed = TRANSITION_BLEND_SECONDS
    this.transitionWhilePaused = false
    return this.getSnapshot()
  }

  previousStage(): GeologicalSimulationSnapshot {
    this.beginTransition()
    if (this.currentStageIndex > 0) {
      this.currentStageIndex -= 1
    }
    this.stageElapsed = 0
    if (this.playback === 'running' || this.playback === 'complete') {
      this.playback = 'paused'
    }
    this.transitionWhilePaused = this.playback === 'paused'
    return this.getSnapshot()
  }

  nextStage(): GeologicalSimulationSnapshot {
    this.beginTransition()
    if (this.currentStageIndex < GEOLOGICAL_STAGE_ORDER.length - 1) {
      this.currentStageIndex += 1
    }
    this.stageElapsed = 0
    if (this.playback === 'running' || this.playback === 'complete') {
      this.playback = 'paused'
    }
    this.transitionWhilePaused = this.playback === 'paused'
    return this.getSnapshot()
  }

  goToStage(
    stageId: GeologicalStageId,
    initialProgress = 0,
  ): GeologicalSimulationSnapshot {
    const nextIndex = GEOLOGICAL_STAGE_ORDER.indexOf(stageId)
    if (nextIndex === -1) return this.getSnapshot()

    this.beginTransition()
    this.currentStageIndex = nextIndex
    const duration = this.getStageDurationSeconds(nextIndex)
    this.stageElapsed = clamp01(initialProgress) * duration
    if (this.playback === 'complete') {
      this.playback = 'paused'
    }
    this.transitionWhilePaused = this.playback === 'paused'
    return this.getSnapshot()
  }

  update(deltaSeconds: number): GeologicalSimulationSnapshot {
    const dt = clamp(Number.isFinite(deltaSeconds) ? deltaSeconds : 0, 0, 0.05)
    this.totalTime += dt

    if (
      (this.playback !== 'paused' || this.transitionWhilePaused) &&
      this.transitionElapsed < TRANSITION_BLEND_SECONDS
    ) {
      this.transitionElapsed = Math.min(
        TRANSITION_BLEND_SECONDS,
        this.transitionElapsed + dt,
      )
      if (this.transitionElapsed >= TRANSITION_BLEND_SECONDS) {
        this.transitionWhilePaused = false
      }
    }

    if (this.playback !== 'running') {
      return this.getSnapshot()
    }

    this.stageElapsed += dt
    const currentDuration = this.getStageDurationSeconds()

    if (this.stageElapsed >= currentDuration) {
      if (this.currentStageIndex < GEOLOGICAL_STAGE_ORDER.length - 1) {
        const overflow = this.stageElapsed - currentDuration
        this.beginTransition()
        this.currentStageIndex += 1
        this.stageElapsed = Math.min(overflow, this.getStageDurationSeconds() * 0.25)
      } else {
        this.stageElapsed = currentDuration
        this.playback = 'complete'
      }
    }

    return this.getSnapshot()
  }

  getSnapshot(): GeologicalSimulationSnapshot {
    const duration = this.getStageDurationSeconds()
    const rawProgress = duration > 0 ? clamp01(this.stageElapsed / duration) : 0
    // When jumping directly to a stage while idle/paused at stageElapsed === 0,
    // evaluate target weights at full stage target (1.0) so the user immediately sees
    // the exact specified magmaLevel, heat, and VFX for that stage.
    const effectiveVisualProgress =
      this.playback !== 'running' &&
      this.currentStageIndex > 0 &&
      this.stageElapsed === 0
        ? 1.0
        : rawProgress

    const targetWeights = computeTargetWeightsForStage(
      this.stage,
      effectiveVisualProgress,
    )
    if (
      this.stage === 'ERUPSI' &&
      this.stageElapsed === 0 &&
      this.playback !== 'running'
    ) {
      targetWeights.lavaFlowProgress = 0
    }
    const blendAlpha =
      this.transitionElapsed >= TRANSITION_BLEND_SECONDS
        ? 1
        : this.transitionElapsed / TRANSITION_BLEND_SECONDS
    const weights =
      blendAlpha >= 1
        ? targetWeights
        : lerpWeights(this.previousWeights, targetWeights, blendAlpha)

    const totalDurationSeconds = GEOLOGICAL_STAGES.reduce(
      (sum, _item, index) => sum + this.getStageDurationSeconds(index),
      0,
    )
    let elapsedBeforeStage = 0
    for (let i = 0; i < this.currentStageIndex; i += 1) {
      elapsedBeforeStage += this.getStageDurationSeconds(i)
    }
    const overallProgress =
      totalDurationSeconds > 0
        ? clamp01((elapsedBeforeStage + this.stageElapsed) / totalDurationSeconds)
        : 0

    return {
      stage: this.stage,
      stageIndex: this.currentStageIndex,
      totalStages: GEOLOGICAL_STAGE_ORDER.length,
      playbackState: this.playback,
      stageElapsedSeconds: this.stageElapsed,
      stageDurationSeconds: duration,
      stageProgress: rawProgress,
      overallProgress,
      durationMultiplier: this.durationMultiplier,
      totalTimeSeconds: this.totalTime,
      weights,
    }
  }

  private beginTransition(): void {
    this.previousWeights = this.getSnapshot().weights
    this.transitionElapsed = 0
  }
}
