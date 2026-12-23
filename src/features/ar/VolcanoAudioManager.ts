import type { GeologicalStageId } from './geologicalSimulation'

type AudioContextWindow = Window & {
  AudioContext?: typeof AudioContext
  webkitAudioContext?: typeof AudioContext
}

interface ActiveVoice {
  stage: GeologicalStageId
  source: AudioBufferSourceNode
  gain: GainNode
  offset: number
  startedAt: number
  duration: number
}

export type VolcanoAudioStatus = 'idle' | 'playing' | 'paused' | 'unavailable'

export const VOLCANO_AUDIO_FILES: Readonly<
  Record<GeologicalStageId, string>
> = {
  NORMAL: '/audio/01_normal_wind.mp3',
  PEMBENTUKAN_MAGMA: '/audio/02_subduction_rumble.mp3',
  PERGERAKAN_MAGMA: '/audio/03_magma_flow.mp3',
  AKUMULASI_MAGMA: '/audio/04_magma_bubbling.mp3',
  PENINGKATAN_TEKANAN: '/audio/05_gas_hiss.mp3',
  AKTIVITAS_VULKANIK: '/audio/06_seismic_activity.mp3',
  ERUPSI: '/audio/07_eruption_boom.mp3',
}

const CROSSFADE_SECONDS = 1
const PAUSE_FADE_SECONDS = 0.15

export function getNarrationMixGain(
  muted: boolean,
  narrationActive: boolean,
): number {
  if (muted) return 0
  return narrationActive ? 0.2 : 1
}

export class VolcanoAudioManager {
  private context: AudioContext | null = null
  private masterGain: GainNode | null = null
  private activeVoice: ActiveVoice | null = null
  private readonly activeVoices = new Set<ActiveVoice>()
  private readonly buffers = new Map<GeologicalStageId, AudioBuffer>()
  private readonly bufferPromises = new Map<
    GeologicalStageId,
    Promise<AudioBuffer | null>
  >()
  private currentStage: GeologicalStageId = 'NORMAL'
  private currentOffset = 0
  private muted = false
  private narrationActive = false
  private requestVersion = 0
  private readonly onStatus: (status: VolcanoAudioStatus) => void

  constructor(onStatus: (status: VolcanoAudioStatus) => void = () => {}) {
    this.onStatus = onStatus
  }

  async unlock(): Promise<void> {
    const context = await this.ensureContext()
    if (!context) {
      this.onStatus('unavailable')
      return
    }

    try {
      if (context.state === 'suspended') {
        await context.resume()
      }

      const buffer = context.createBuffer(1, 1, 22050)
      const source = context.createBufferSource()
      source.buffer = buffer
      source.connect(context.destination)
      source.start(0)
      source.stop(context.currentTime + 0.01)
    } catch (error) {
      console.warn('[VolcanoAudioManager] AudioContext unlock failed.', error)
      this.onStatus('unavailable')
    }
  }

  async start(stage: GeologicalStageId): Promise<void> {
    await this.playStage(stage)
  }

  async selectStage(stage: GeologicalStageId): Promise<void> {
    await this.playStage(stage)
  }

  async playStage(stage: GeologicalStageId): Promise<void> {
    const request = ++this.requestVersion
    if (stage !== this.currentStage) this.currentOffset = 0
    this.currentStage = stage

    const context = await this.ensureContext()
    if (!context || request !== this.requestVersion) {
      if (request === this.requestVersion) this.onStatus('unavailable')
      return
    }

    const buffer = await this.loadBuffer(stage)
    if (!buffer || request !== this.requestVersion) {
      if (request === this.requestVersion) this.onStatus('unavailable')
      return
    }
    if (context.state !== 'running') {
      this.onStatus('unavailable')
      return
    }

    const current = this.activeVoice
    if (current?.stage === stage) {
      this.fadeGain(current.gain, 1, CROSSFADE_SECONDS)
      this.onStatus('playing')
      return
    }

    const next = this.createVoice(context, stage, buffer, this.currentOffset)
    this.activeVoice = next
    this.currentOffset = next.offset
    this.fadeGain(next.gain, 1, CROSSFADE_SECONDS)

    if (current) {
      this.fadeGain(current.gain, 0, CROSSFADE_SECONDS)
      current.source.stop(context.currentTime + CROSSFADE_SECONDS + 0.05)
    }
    this.onStatus('playing')
  }

  pause(): void {
    this.requestVersion += 1
    const voice = this.activeVoice
    const context = this.context
    if (voice && context && voice.duration > 0) {
      const elapsed = Math.max(0, context.currentTime - voice.startedAt)
      this.currentOffset =
        (voice.offset + elapsed + PAUSE_FADE_SECONDS) % voice.duration
    }
    this.stopActive(PAUSE_FADE_SECONDS)
    this.onStatus('paused')
  }

  resume(): void {
    void this.playStage(this.currentStage)
  }

  complete(): void {
    void this.playStage(this.currentStage)
  }

  stop(): void {
    this.requestVersion += 1
    this.currentStage = 'NORMAL'
    this.currentOffset = 0
    this.stopActive(0)
    this.onStatus('idle')
  }

  toggleMute(): boolean {
    this.muted = !this.muted
    this.applyMute()
    return this.muted
  }

  setNarrationActive(active: boolean): void {
    this.narrationActive = active
    this.applyMixGain(0.35)
  }

  dispose(): void {
    this.requestVersion += 1
    for (const voice of this.activeVoices) {
      voice.source.stop()
    }
    this.activeVoices.clear()
    this.activeVoice = null
    this.masterGain = null

    const context = this.context
    this.context = null
    if (context && context.state !== 'closed') {
      void context.close().catch((error: unknown) => {
        console.warn('[VolcanoAudioManager] AudioContext close failed.', error)
      })
    }
  }

  private async ensureContext(): Promise<AudioContext | null> {
    if (this.context && this.context.state !== 'closed') {
      return this.context
    }

    const contextWindow = window as AudioContextWindow
    const ContextConstructor =
      contextWindow.AudioContext ?? contextWindow.webkitAudioContext
    if (!ContextConstructor) {
      console.warn(
        '[VolcanoAudioManager] Web Audio API is unavailable; audio is disabled.',
      )
      return null
    }

    try {
      const context = new ContextConstructor()
      const masterGain = context.createGain()
      masterGain.gain.value = this.getMixGain()
      masterGain.connect(context.destination)
      this.context = context
      this.masterGain = masterGain
      return context
    } catch (error) {
      console.warn(
        '[VolcanoAudioManager] AudioContext initialization failed.',
        error,
      )
      return null
    }
  }

  private async loadBuffer(
    stage: GeologicalStageId,
  ): Promise<AudioBuffer | null> {
    const cached = this.buffers.get(stage)
    if (cached) return cached

    const pending = this.bufferPromises.get(stage)
    if (pending) return pending

    const context = await this.ensureContext()
    if (!context) return null

    const promise = fetch(VOLCANO_AUDIO_FILES[stage], {
      cache: 'force-cache',
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(
            `Audio request failed (${response.status}) for ${VOLCANO_AUDIO_FILES[stage]}.`,
          )
        }
        const data = await response.arrayBuffer()
        return new Promise<AudioBuffer>((resolve, reject) => {
          context.decodeAudioData(data, resolve, reject)
        })
      })
      .then((buffer) => {
        this.buffers.set(stage, buffer)
        return buffer
      })
      .catch((error: unknown) => {
        console.warn(
          `[VolcanoAudioManager] Failed to load ${VOLCANO_AUDIO_FILES[stage]}.`,
          error,
        )
        this.bufferPromises.delete(stage)
        return null
      })

    this.bufferPromises.set(stage, promise)
    return promise
  }

  private createVoice(
    context: AudioContext,
    stage: GeologicalStageId,
    buffer: AudioBuffer,
    offset: number,
  ): ActiveVoice {
    const source = context.createBufferSource()
    const gain = context.createGain()
    const normalizedOffset =
      buffer.duration > 0 ? offset % buffer.duration : 0
    source.buffer = buffer
    source.loop = true
    gain.gain.value = 0
    source.connect(gain)
    gain.connect(this.masterGain ?? context.destination)
    source.start(0, normalizedOffset)
    const voice: ActiveVoice = {
      stage,
      source,
      gain,
      offset: normalizedOffset,
      startedAt: context.currentTime,
      duration: buffer.duration,
    }
    this.activeVoices.add(voice)
    source.onended = () => {
      this.activeVoices.delete(voice)
      if (this.activeVoice === voice) this.activeVoice = null
    }
    return voice
  }

  private fadeGain(gain: GainNode, target: number, duration: number): void {
    const context = this.context
    if (!context) return
    const now = context.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(target, now + duration)
  }

  private stopActive(duration: number): void {
    const context = this.context
    const voices = Array.from(this.activeVoices)
    this.activeVoices.clear()
    this.activeVoice = null
    if (!context) return

    for (const voice of voices) {
      this.fadeGain(voice.gain, 0, duration)
      voice.source.stop(context.currentTime + duration + 0.05)
    }
  }

  private applyMute(): void {
    this.applyMixGain(0.12)
  }

  private applyMixGain(duration: number): void {
    const gain = this.masterGain
    if (!gain || !this.context) return
    const now = this.context.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(
      this.getMixGain(),
      now + duration,
    )
  }

  private getMixGain(): number {
    return getNarrationMixGain(this.muted, this.narrationActive)
  }
}
