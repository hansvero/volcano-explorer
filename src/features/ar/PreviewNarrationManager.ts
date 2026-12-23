import type { GeologicalStageId } from './geologicalSimulation'

export type NarrationStatus =
  | 'idle'
  | 'playing'
  | 'paused'
  | 'ended'
  | 'blocked'
  | 'unavailable'
  | 'disabled'

export interface NarrationAudioElement {
  src: string
  currentTime: number
  duration: number
  muted: boolean
  playbackRate: number
  preload: string
  load(): void
  pause(): void
  play(): Promise<void>
  removeAttribute(name: string): void
  addEventListener(
    type: 'ended' | 'error' | 'loadedmetadata',
    listener: () => void,
  ): void
  removeEventListener(
    type: 'ended' | 'error' | 'loadedmetadata',
    listener: () => void,
  ): void
}

export const NARRATION_AUDIO_FILES: Readonly<
  Record<GeologicalStageId, string>
> = {
  NORMAL: '/audio/narration/narration-stage-01.mp3',
  PEMBENTUKAN_MAGMA: '/audio/narration/narration-stage-02.mp3',
  PERGERAKAN_MAGMA: '/audio/narration/narration-stage-03.mp3',
  AKUMULASI_MAGMA: '/audio/narration/narration-stage-04.mp3',
  PENINGKATAN_TEKANAN: '/audio/narration/narration-stage-05.mp3',
  AKTIVITAS_VULKANIK: '/audio/narration/narration-stage-06.mp3',
  ERUPSI: '/audio/narration/narration-stage-07.mp3',
}

export class PreviewNarrationManager {
  private readonly audio: NarrationAudioElement
  private readonly onStatus: (status: NarrationStatus) => void
  private enabled = true
  private status: NarrationStatus = 'idle'
  private playbackRate = 1
  private playbackRequestPending = false
  private requestVersion = 0
  private metadataGeneration = 0
  private preparedStage: GeologicalStageId | null = null
  private readonly durations = new Map<GeologicalStageId, number>()
  private readonly metadataPromises = new Map<
    GeologicalStageId,
    Promise<number | null>
  >()
  private readonly cancelMetadataLoads = new Map<
    GeologicalStageId,
    () => void
  >()

  constructor(
    onStatus: (status: NarrationStatus) => void,
    audio: NarrationAudioElement = new Audio(),
  ) {
    this.onStatus = onStatus
    this.audio = audio
    this.audio.preload = 'auto'
    this.audio.addEventListener('ended', this.handleEnded)
    this.audio.addEventListener('error', this.handleError)
  }

  setEnabled(enabled: boolean): void {
    if (this.enabled === enabled) return
    this.enabled = enabled
    if (!enabled) {
      this.requestVersion += 1
      this.playbackRequestPending = false
      this.stopCurrent()
      this.emit('disabled')
      return
    }
    this.emit('idle')
  }

  setMuted(muted: boolean): void {
    this.audio.muted = muted
  }

  setPlaybackRate(rate: number): void {
    if (!Number.isFinite(rate) || rate <= 0) return
    this.playbackRate = rate
    this.audio.playbackRate = rate
  }

  async playStage(stage: GeologicalStageId): Promise<void> {
    const request = ++this.requestVersion
    if (!this.enabled) {
      this.emit('disabled')
      return
    }
    if (this.status === 'playing' && this.preparedStage === stage) return

    this.playbackRequestPending = true
    const cachedDuration = this.durations.get(stage)
    if (cachedDuration !== undefined) {
      if (this.preparedStage !== stage) {
        this.stopCurrent()
        this.audio.src = NARRATION_AUDIO_FILES[stage]
        this.preparedStage = stage
      }
      if (this.audio.currentTime >= cachedDuration) {
        this.audio.currentTime = 0
      }
      this.playbackRequestPending = false
      await this.startPlayback(request)
      return
    }

    let duration: number | null
    try {
      duration = await this.prepareStage(stage)
    } catch (error: unknown) {
      if (request === this.requestVersion) {
        this.playbackRequestPending = false
        console.warn(
          `[PreviewNarrationManager] Failed to prepare ${NARRATION_AUDIO_FILES[stage]}.`,
          error,
        )
        this.emit('unavailable')
      }
      return
    }
    if (request !== this.requestVersion) return
    this.playbackRequestPending = false
    if (duration === null) {
      this.emit('unavailable')
      return
    }
    await this.startPlayback(request)
  }

  async prepareStage(stage: GeologicalStageId): Promise<number | null> {
    const cached = this.durations.get(stage)
    if (cached !== undefined) return cached

    const pending = this.metadataPromises.get(stage)
    if (pending) return pending

    const generation = this.metadataGeneration
    this.stopCurrent()
    this.audio.src = NARRATION_AUDIO_FILES[stage]

    let settled = false
    const promise = new Promise<number | null>((resolve) => {
      const cleanup = () => {
        this.audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
        this.audio.removeEventListener('error', handleError)
      }
      const finish = (duration: number | null) => {
        if (settled) return
        settled = true
        cleanup()
        this.metadataPromises.delete(stage)
        this.cancelMetadataLoads.delete(stage)
        resolve(duration)
      }
      const handleLoadedMetadata = () => {
        if (generation !== this.metadataGeneration) {
          finish(null)
          return
        }
        const duration = this.audio.duration
        if (!Number.isFinite(duration) || duration <= 0) {
          finish(null)
          return
        }
        this.durations.set(stage, duration)
        this.preparedStage = stage
        finish(duration)
      }
      const handleError = () => finish(null)

      this.audio.addEventListener('loadedmetadata', handleLoadedMetadata)
      this.audio.addEventListener('error', handleError)
      this.cancelMetadataLoads.set(stage, () => finish(null))
      try {
        this.audio.load()
      } catch (error: unknown) {
        console.warn(
          `[PreviewNarrationManager] Failed to load ${NARRATION_AUDIO_FILES[stage]}.`,
          error,
        )
        finish(null)
      }
    })
    if (!settled) this.metadataPromises.set(stage, promise)
    return promise
  }

  pause(): void {
    if (
      !this.enabled ||
      (this.status !== 'playing' && !this.playbackRequestPending)
    ) {
      return
    }
    this.requestVersion += 1
    this.playbackRequestPending = false
    this.audio.pause()
    this.emit('paused')
  }

  async resume(): Promise<void> {
    if (!this.enabled || this.status !== 'paused') return
    await this.startPlayback(++this.requestVersion)
  }

  async replay(): Promise<void> {
    if (!this.enabled) return
    this.audio.currentTime = 0
    await this.startPlayback(++this.requestVersion)
  }

  stop(): void {
    this.requestVersion += 1
    this.metadataGeneration += 1
    this.playbackRequestPending = false
    this.stopCurrent()
    this.emit('idle')
  }

  dispose(): void {
    this.requestVersion += 1
    this.metadataGeneration += 1
    this.playbackRequestPending = false
    this.stopCurrent()
    this.audio.removeEventListener('ended', this.handleEnded)
    this.audio.removeEventListener('error', this.handleError)
  }

  private async startPlayback(request: number): Promise<void> {
    try {
      this.audio.playbackRate = this.playbackRate
      await this.audio.play()
      if (request === this.requestVersion && this.enabled) {
        this.emit('playing')
      }
    } catch (error: unknown) {
      if (request !== this.requestVersion || !this.enabled) return
      const errorName =
        typeof error === 'object' && error !== null && 'name' in error
          ? String(error.name)
          : ''
      this.emit(errorName === 'NotAllowedError' ? 'blocked' : 'unavailable')
    }
  }

  private stopCurrent(): void {
    for (const cancel of this.cancelMetadataLoads.values()) {
      cancel()
    }
    this.audio.pause()
    this.audio.currentTime = 0
    this.audio.removeAttribute('src')
    this.preparedStage = null
  }

  private emit(status: NarrationStatus): void {
    this.status = status
    this.onStatus(status)
  }

  private readonly handleEnded = (): void => {
    this.emit('ended')
  }

  private readonly handleError = (): void => {
    this.emit('unavailable')
  }
}
