/// <reference types="node" />

import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { GEOLOGICAL_STAGE_ORDER } from '../../../features/ar/geologicalSimulation'
import {
  NARRATION_AUDIO_FILES,
  PreviewNarrationManager,
  type NarrationAudioElement,
  type NarrationStatus,
} from '../../../features/ar/PreviewNarrationManager'
import {
  getNarrationMixGain,
  VOLCANO_AUDIO_FILES,
} from '../../../features/ar/VolcanoAudioManager'

class FakeNarrationAudio implements NarrationAudioElement {
  src = ''
  currentTime = 0
  duration = 20
  muted = false
  playbackRate = 1
  preload = ''
  playCalls = 0
  pauseCalls = 0
  loadCalls = 0
  removeAttributeCalls = 0
  failLoad = false
  deferMetadata = false
  private readonly listeners = new Map<
    'ended' | 'error' | 'loadedmetadata',
    Set<() => void>
  >()

  play(): Promise<void> {
    this.playCalls += 1
    return Promise.resolve()
  }

  pause(): void {
    this.pauseCalls += 1
  }

  load(): void {
    this.loadCalls += 1
    if (this.failLoad) {
      this.dispatch('error')
    } else if (!this.deferMetadata) {
      this.dispatch('loadedmetadata')
    }
  }

  dispatch(type: 'ended' | 'error' | 'loadedmetadata'): void {
    this.listeners.get(type)?.forEach((listener) => listener())
  }

  removeAttribute(name: string): void {
    this.removeAttributeCalls += 1
    if (name === 'src') this.src = ''
  }

  addEventListener(
    type: 'ended' | 'error' | 'loadedmetadata',
    listener: () => void,
  ): void {
    const listeners = this.listeners.get(type) ?? new Set()
    listeners.add(listener)
    this.listeners.set(type, listeners)
  }

  removeEventListener(
    type: 'ended' | 'error' | 'loadedmetadata',
    listener: () => void,
  ): void {
    this.listeners.get(type)?.delete(listener)
  }
}

describe('Preview narration assets', () => {
  it('maps every geological stage to the expected MP3 path', () => {
    expect(Object.keys(NARRATION_AUDIO_FILES)).toEqual(
      GEOLOGICAL_STAGE_ORDER,
    )
    expect(NARRATION_AUDIO_FILES).toEqual({
      NORMAL: '/audio/narration/narration-stage-01.mp3',
      PEMBENTUKAN_MAGMA: '/audio/narration/narration-stage-02.mp3',
      PERGERAKAN_MAGMA: '/audio/narration/narration-stage-03.mp3',
      AKUMULASI_MAGMA: '/audio/narration/narration-stage-04.mp3',
      PENINGKATAN_TEKANAN: '/audio/narration/narration-stage-05.mp3',
      AKTIVITAS_VULKANIK: '/audio/narration/narration-stage-06.mp3',
      ERUPSI: '/audio/narration/narration-stage-07.mp3',
    })
  })

  it('finds seven valid MP3 files under the public narration folder', () => {
    for (const stage of GEOLOGICAL_STAGE_ORDER) {
      const path = NARRATION_AUDIO_FILES[stage]
      const filePath = resolve(process.cwd(), 'public', path.slice(1))
      expect(existsSync(filePath)).toBe(true)
      const header = readFileSync(filePath).subarray(0, 3)
      const isId3 =
        header[0] === 0x49 && header[1] === 0x44 && header[2] === 0x33
      const isMpegFrame =
        header[0] === 0xff && (header[1] & 0xe0) === 0xe0
      expect(isId3 || isMpegFrame).toBe(true)
    }
  })

  it('maps every geological stage to an existing sound effect MP3', () => {
    expect(Object.keys(VOLCANO_AUDIO_FILES)).toEqual(GEOLOGICAL_STAGE_ORDER)
    for (const stage of GEOLOGICAL_STAGE_ORDER) {
      const path = VOLCANO_AUDIO_FILES[stage]
      const filePath = resolve(process.cwd(), 'public', path.slice(1))
      expect(existsSync(filePath)).toBe(true)
      const header = readFileSync(filePath).subarray(0, 3)
      const isId3 =
        header[0] === 0x49 && header[1] === 0x44 && header[2] === 0x33
      const isMpegFrame =
        header[0] === 0xff && (header[1] & 0xe0) === 0xe0
      expect(isId3 || isMpegFrame).toBe(true)
    }
  })

  it('ducks sound effects to 20 percent while narration is active', () => {
    expect(getNarrationMixGain(false, true)).toBeCloseTo(0.2)
    expect(getNarrationMixGain(false, false)).toBeCloseTo(1)
    expect(getNarrationMixGain(true, true)).toBeCloseTo(0)
  })

  it('reads and caches actual metadata duration', async () => {
    const audio = new FakeNarrationAudio()
    const manager = new PreviewNarrationManager(() => {}, audio)

    const duration = await manager.prepareStage('NORMAL')

    expect(duration).toBe(20)
    expect(audio.loadCalls).toBe(1)
    expect(await manager.prepareStage('NORMAL')).toBe(20)
    expect(audio.loadCalls).toBe(1)
  })

  it('reuses cached metadata without disturbing the current audio source', async () => {
    const audio = new FakeNarrationAudio()
    const manager = new PreviewNarrationManager(() => {}, audio)
    await manager.prepareStage('NORMAL')
    await manager.prepareStage('PEMBENTUKAN_MAGMA')
    audio.currentTime = 7

    expect(await manager.prepareStage('NORMAL')).toBe(20)
    expect(audio.loadCalls).toBe(2)
    expect(audio.currentTime).toBe(7)
    expect(audio.src).toBe(NARRATION_AUDIO_FILES.PEMBENTUKAN_MAGMA)
    manager.dispose()
  })

  it('starts a cached stage without a metadata wait after stage preparation', async () => {
    const audio = new FakeNarrationAudio()
    const manager = new PreviewNarrationManager(() => {}, audio)
    await manager.prepareStage('NORMAL')
    await manager.prepareStage('PEMBENTUKAN_MAGMA')
    const loadCalls = audio.loadCalls

    await manager.playStage('NORMAL')

    expect(audio.loadCalls).toBe(loadCalls)
    expect(audio.src).toBe(NARRATION_AUDIO_FILES.NORMAL)
    expect(audio.playCalls).toBe(1)
    manager.dispose()
  })

  it('reports an asset load error without attempting playback', async () => {
    const audio = new FakeNarrationAudio()
    audio.failLoad = true
    const statuses: NarrationStatus[] = []
    const manager = new PreviewNarrationManager(
      (status) => statuses.push(status),
      audio,
    )

    await manager.playStage('NORMAL')

    expect(audio.playCalls).toBe(0)
    expect(statuses.at(-1)).toBe('unavailable')
  })

  it('cancels a pending start when simulation pause is pressed during loading', async () => {
    const audio = new FakeNarrationAudio()
    audio.deferMetadata = true
    const statuses: NarrationStatus[] = []
    const manager = new PreviewNarrationManager(
      (status) => statuses.push(status),
      audio,
    )

    const request = manager.playStage('NORMAL')
    manager.pause()
    expect(statuses.at(-1)).toBe('paused')
    audio.dispatch('loadedmetadata')
    await request

    expect(audio.playCalls).toBe(0)
    await manager.resume()
    expect(audio.playCalls).toBe(1)
    expect(statuses.at(-1)).toBe('playing')
  })

  it('plays, pauses, resumes, replays, and stops one narration audio', async () => {
    const audio = new FakeNarrationAudio()
    const statuses: NarrationStatus[] = []
    const manager = new PreviewNarrationManager(
      (status) => statuses.push(status),
      audio,
    )

    manager.setPlaybackRate(1.25)
    await manager.playStage('NORMAL')
    expect(audio.src).toBe('/audio/narration/narration-stage-01.mp3')
    expect(audio.playbackRate).toBe(1.25)
    expect(statuses.at(-1)).toBe('playing')

    manager.pause()
    expect(statuses.at(-1)).toBe('paused')

    await manager.resume()
    expect(statuses.at(-1)).toBe('playing')

    await manager.replay()
    expect(audio.currentTime).toBe(0)
    expect(audio.playCalls).toBe(3)

    manager.stop()
    expect(audio.removeAttributeCalls).toBeGreaterThan(0)
    expect(statuses.at(-1)).toBe('idle')
  })
})
