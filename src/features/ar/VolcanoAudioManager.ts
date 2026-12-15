import type { GeologicalStageId } from './geologicalSimulation'

type AudioContextWindow = Window & {
  AudioContext?: typeof AudioContext
  webkitAudioContext?: typeof AudioContext
}

interface ActiveVoice {
  stage: GeologicalStageId
  source: AudioBufferSourceNode
  gain: GainNode
}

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

export class VolcanoAudioManager {
  private context: AudioContext | null = null
  private masterGain: GainNode | null = null
  private activeVoice: ActiveVoice | null = null
  private readonly buffers = new Map<GeologicalStageId, AudioBuffer>()
  private readonly bufferPromises = new Map<
    GeologicalStageId,
    Promise<AudioBuffer | null>
  >()
  private currentStage: GeologicalStageId = 'NORMAL'
  private muted = false
  private requestVersion = 0

  async unlock(): Promise<void> {
    const context = await this.ensureContext()
    if (!context) return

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
    }
  }

  async start(stage: GeologicalStageId): Promise<void> {
    this.currentStage = stage
    await this.playStage(stage)
  }

  async selectStage(stage: GeologicalStageId): Promise<void> {
    this.currentStage = stage
    await this.playStage(stage)
  }

  async playStage(stage: GeologicalStageId): Promise<void> {
    const request = ++this.requestVersion
    this.currentStage = stage

    const context = await this.ensureContext()
    if (!context || request !== this.requestVersion) return

    const buffer = await this.loadBuffer(stage)
    if (!buffer || request !== this.requestVersion) return

    const current = this.activeVoice
    if (current?.stage === stage) {
      this.fadeGain(current.gain, 1, CROSSFADE_SECONDS)
      return
    }

    const next = this.createVoice(context, stage, buffer)
    this.activeVoice = next
    this.fadeGain(next.gain, 1, CROSSFADE_SECONDS)

    if (current) {
      this.fadeGain(current.gain, 0, CROSSFADE_SECONDS)
      current.source.stop(context.currentTime + CROSSFADE_SECONDS + 0.05)
    }
  }

  pause(): void {
    this.stopActive(PAUSE_FADE_SECONDS)
  }

  resume(): void {
    void this.playStage(this.currentStage)
  }

  complete(): void {
    void this.playStage(this.currentStage)
  }

  stop(): void {
    this.currentStage = 'NORMAL'
    this.stopActive(CROSSFADE_SECONDS)
  }

  toggleMute(): boolean {
    this.muted = !this.muted
    this.applyMute()
    return this.muted
  }

  dispose(): void {
    this.requestVersion += 1
    this.activeVoice?.source.stop()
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
      masterGain.gain.value = this.muted ? 0 : 1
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
  ): ActiveVoice {
    const source = context.createBufferSource()
    const gain = context.createGain()
    source.buffer = buffer
    source.loop = true
    gain.gain.value = 0
    source.connect(gain)
    gain.connect(this.masterGain ?? context.destination)
    source.start(0)
    return { stage, source, gain }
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
    const voice = this.activeVoice
    const context = this.context
    this.activeVoice = null
    if (!voice || !context) return

    this.fadeGain(voice.gain, 0, duration)
    voice.source.stop(context.currentTime + duration + 0.05)
  }

  private applyMute(): void {
    const gain = this.masterGain
    if (!gain || !this.context) return
    const now = this.context.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(
      this.muted ? 0 : 1,
      now + 0.12,
    )
  }
}
