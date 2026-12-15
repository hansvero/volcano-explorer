export type GeologicalStageId =
  | 'NORMAL'
  | 'PEMBENTUKAN_MAGMA'
  | 'PERGERAKAN_MAGMA'
  | 'AKUMULASI_MAGMA'
  | 'PENINGKATAN_TEKANAN'
  | 'AKTIVITAS_VULKANIK'
  | 'ERUPSI'

export type SimulationPlaybackState = 'idle' | 'running' | 'paused' | 'complete'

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

export const GEOLOGICAL_STAGES: readonly GeologicalStageDefinition[] = [
  {
    id: 'NORMAL',
    order: 1,
    shortLabel: '1. Normal',
    title: 'Tahap 1 — Kondisi Awal Gunung Berapi',
    causeText:
      'Pengantar sistem geologi: struktur permukaan dan bawah permukaan gunung berapi dalam keadaan dorman sebelum suplai magma aktif bergerak naik.',
    scientificExplanation:
      'Gunung berapi merupakan bagian dari sistem geologi yang dipengaruhi proses termal dan tektonik di dalam bumi. Di bawah tubuh stratovolcano terdapat lapisan batuan kerak, jalur rekahan, serta ruang penyimpanan magma yang pada kondisi dorman ini tampak dingin tanpa aktivitas permukaan.',
    cautionNote:
      'Pada kondisi awal ini pendaran magma diredupkan (dorman), tanpa partikel gas, asap, maupun getaran seismik.',
    visualIndicators: [
      'Jalur magma bawaan pada penampang berada dalam kondisi dingin/dorman',
      'Siluet mantel & lempeng subduksi bawah tanah tampak redup dan diam',
      'Tidak ada aliran magma naik, emisi gas, asap kawah, maupun getaran seismik',
    ],
    defaultDurationSeconds: 8,
  },
  {
    id: 'PEMBENTUKAN_MAGMA',
    order: 2,
    shortLabel: '2. Pembentukan',
    title: 'Tahap 2 — Proses Pembentukan Magma',
    causeText:
      'Sebab geologi: penunjaman lempeng subduksi memicu gesekan dan pelepasan fluida di mantel sehingga batuan mengalami peleburan sebagian (partial melting).',
    scientificExplanation:
      'Magma dapat terbentuk melalui beberapa mekanisme geologi: (1) penambahan fluida volatil dari lempeng yang menunjam ke baji mantel, (2) penurunan tekanan (dekompresi), atau (3) peningkatan suhu lokal. Pada penampang X-Ray bawah tanah ini, lempeng tektonik menunjam miring ke kanan bawah dan memicu zona pelelehan panas terfokus di titik gesekannya.',
    cautionNote:
      'Catatan ilmiah: tidak semua gunung berapi terbentuk karena subduksi; gunung api juga dapat terbentuk di punggung tengah samudra atau titik panas (hotspot).',
    visualIndicators: [
      'Penampang X-Ray lempeng subduksi dengan tepi bercahaya & garis alir bergerak miring ke bawah',
      'Zona pelelehan (melting zone) merah-oranye menyala terfokus dan berdenyut di titik gesekan lempeng',
      'Siluet lapisan mantel bawah tanah menyatu dengan alas penampang gunung',
    ],
    defaultDurationSeconds: 12,
  },
  {
    id: 'PERGERAKAN_MAGMA',
    order: 3,
    shortLabel: '3. Pergerakan',
    title: 'Tahap 3 — Pergerakan Magma Menuju Kerak Bumi',
    causeText:
      'Akibat peleburan sebagian: lelehan magma memiliki densitas lebih rendah daripada batuan padat di sekitarnya sehingga terdorong naik oleh gaya apung.',
    scientificExplanation:
      'Magma yang terbentuk di zona pelelehan memiliki massa jenis lebih rendah dibanding batuan mantel sekitarnya. Gaya apung (buoyancy) dan gradien tekanan mendorong sulur-sulur aliran magma pijar beserta partikel bara halus bergerak naik menuju dasar dapur magma.',
    visualIndicators: [
      'Jalur sulur magma membara (UV scrolling) & partikel bara halus naik dari titik pelelehan ke bawah dapur magma',
      'Dasar dapur magma pada tekstur penampang mulai menyala hangat',
      'Pergerakan lempeng subduksi dan denyut zona pelelehan terus memasok lelehan baru',
    ],
    defaultDurationSeconds: 11,
  },
  {
    id: 'AKUMULASI_MAGMA',
    order: 4,
    shortLabel: '4. Akumulasi',
    title: 'Tahap 4 — Akumulasi Magma di Dapur Magma',
    causeText:
      'Akibat kenaikan magma: ketika mencapai lapisan kerak dengan kontras densitas dan batuan penahan, magma tertahan dan terakumulasi.',
    scientificExplanation:
      'Saat menembus kerak bumi, magma terakumulasi di dalam dapur magma dan meningkatkan volume serta energi termal sistem. Dapur magma berpendar terang dan berdenyut secara konvektif, memantulkan cahaya panas ke dinding batuan penampang di sekelilingnya.',
    visualIndicators: [
      'Dapur magma pada tekstur penampang menyala terang dengan efek berdenyut (pulsing)',
      'Pantulan cahaya oranye-merah menerangi dinding batuan sekitar dapur magma',
      'Suplai magma dari mantel bawah tetap terhubung ke ruang akumulasi',
    ],
    defaultDurationSeconds: 11,
  },
  {
    id: 'PENINGKATAN_TEKANAN',
    order: 5,
    shortLabel: '5. Tekanan Gas',
    title: 'Tahap 5 — Peningkatan Tekanan dan Eksolusi Gas',
    causeText:
      'Akibat akumulasi & naiknya magma: penurunan tekanan keliling membuat gas volatil terlarut mengalami eksolusi dan mendorong magma ke pipa utama serta sill/dike.',
    scientificExplanation:
      'Magma mengandung gas terlarut seperti uap air (H₂O), karbon dioksida (CO₂), dan sulfur dioksida (SO₂). Saat magma mendesak naik mengisi pipa utama dan retakan samping (sill/dike), gas keluar dari larutan dan bergerak naik secara turbulen di sepanjang saluran.',
    visualIndicators: [
      'Pendaran magma naik mengisi pipa utama dan retakan samping (sill/dike)',
      'Partikel gas lembut semi-transparan naik bergoyang (turbulensi) di sepanjang pipa',
      'Intensitas panas dan denyut tekanan internal meningkat',
    ],
    defaultDurationSeconds: 12,
  },
  {
    id: 'AKTIVITAS_VULKANIK',
    order: 6,
    shortLabel: '6. Aktivitas',
    title: 'Tahap 6 — Aktivitas Vulkanik Menjelang Erupsi',
    causeText:
      'Akibat desakan magma & tekanan gas hingga dekat permukaan: batuan sekitar mengalami getaran seismik dan gas mulai keluar dari kawah.',
    scientificExplanation:
      'Ketika kolom magma menyala penuh mendekati bibir kawah, tegangan mekanis batuan memicu aktivitas gempa vulkanik yang merambat sebagai gelombang seismik serta getaran mikro pada tubuh gunung, disertai keluarnya hembusan asap tipis dari kawah.',
    cautionNote:
      'Penting: tidak seluruh gejala tersebut selalu muncul seragam pada setiap gunung berapi, dan simulasi ini bukan alat prediksi waktu erupsi.',
    visualIndicators: [
      'Saluran magma menyala penuh hingga mendekati bibir kawah',
      'Getaran mikro (micro-shake) halus pada tubuh gunung disertai gelombang seismik melingkar yang memudar',
      'Asap tipis mulai keluar dan membubung perlahan dari kawah puncak',
    ],
    defaultDurationSeconds: 13,
  },
  {
    id: 'ERUPSI',
    order: 7,
    shortLabel: '7. Erupsi',
    title: 'Tahap 7 — Erupsi Gunung Berapi',
    causeText:
      'Akibat pelampauan ambang tekanan & terbukanya kawah: ekspansi gas yang cepat melontarkan material pijar, kolom asap erupsi, dan mengalirkan lava di lereng.',
    scientificExplanation:
      'Saat tekanan magma dan gas melampaui daya tahan batuan penutup, erupsi melepaskan material vulkanik ke permukaan secara bersamaan: kolom asap dan abu lembut yang membubung dan membesar saat naik, percikan material pijar bergravitasi dari kawah, serta aliran lava membara yang menuruni kontur lereng.',
    cautionNote:
      'Visualisasi ini menyajikan komponen erupsi secara edukatif; pada kejadian nyata, karakter erupsi tiap gunung berapi bervariasi antara eksplosif dan efusif.',
    visualIndicators: [
      'Pendaran magma maksimal hingga kawah disertai getaran seismik yang lebih kuat',
      'Asap erupsi bertekstur awan lembut membubung, membesar, dan memudar saat naik',
      'Percikan api pijar terlontar dari kawah serta aliran lava membara menempel menuruni kontur lereng',
    ],
    defaultDurationSeconds: 16,
  },
]

const MIN_DURATION_MULTIPLIER = 0.5
const MAX_DURATION_MULTIPLIER = 2.5
const TRANSITION_BLEND_SECONDS = 0.75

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

export class GeologicalSimulationController {
  private currentStageIndex = 0
  private playback: SimulationPlaybackState = 'idle'
  private stageElapsed = 0
  private durationMultiplier = 1
  private totalTime = 0
  private previousWeights: GeologicalVisualWeights = computeTargetWeightsForStage('NORMAL', 0)
  private transitionElapsed = TRANSITION_BLEND_SECONDS

  get stage(): GeologicalStageId {
    return GEOLOGICAL_STAGE_ORDER[this.currentStageIndex]
  }

  get stageIndex(): number {
    return this.currentStageIndex
  }

  get playbackState(): SimulationPlaybackState {
    return this.playback
  }

  getStageDurationSeconds(index = this.currentStageIndex): number {
    const def = GEOLOGICAL_STAGES[index] ?? GEOLOGICAL_STAGES[0]
    return def.defaultDurationSeconds * this.durationMultiplier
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
    return this.getSnapshot()
  }

  update(deltaSeconds: number): GeologicalSimulationSnapshot {
    const dt = clamp(Number.isFinite(deltaSeconds) ? deltaSeconds : 0, 0, 0.05)
    this.totalTime += dt

    if (this.transitionElapsed < TRANSITION_BLEND_SECONDS) {
      this.transitionElapsed = Math.min(
        TRANSITION_BLEND_SECONDS,
        this.transitionElapsed + dt,
      )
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

    const totalDefaultSeconds = GEOLOGICAL_STAGES.reduce(
      (sum, item) => sum + item.defaultDurationSeconds * this.durationMultiplier,
      0,
    )
    let elapsedBeforeStage = 0
    for (let i = 0; i < this.currentStageIndex; i += 1) {
      elapsedBeforeStage += this.getStageDurationSeconds(i)
    }
    const overallProgress =
      totalDefaultSeconds > 0
        ? clamp01((elapsedBeforeStage + this.stageElapsed) / totalDefaultSeconds)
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
