import { Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import {
  EXPLORE_COMPONENTS,
  getExploreComponent,
  type ExploreComponentId,
} from '../../../data/exploreComponents'
import {
  GEOLOGICAL_STAGE_ORDER,
  GeologicalSimulationController,
  type GeologicalSimulationSnapshot,
  type GeologicalStageId,
  type SimulationPlaybackState,
} from '../../../features/ar/geologicalSimulation'
import {
  PREVIEW_CAMERA_PRESETS,
  PreviewCinematicCamera,
} from '../../../features/ar/previewCinematicCamera'

const getWorldPosition = (componentId: ExploreComponentId) => {
  const component = EXPLORE_COMPONENTS.find(({ id }) => id === componentId)
  if (!component) throw new Error(`Unknown exploration component: ${componentId}`)
  return new Vector3(...component.position)
}

function createSnapshot(
  stage: GeologicalStageId,
  stageProgress: number,
  playbackState: SimulationPlaybackState,
): GeologicalSimulationSnapshot {
  const base = new GeologicalSimulationController().getSnapshot()
  return {
    ...base,
    stage,
    stageIndex: GEOLOGICAL_STAGE_ORDER.indexOf(stage),
    stageProgress,
    playbackState,
  }
}

function createCamera() {
  return {
    position: new Vector3(...PREVIEW_CAMERA_PRESETS.overall.position),
    target: new Vector3(...PREVIEW_CAMERA_PRESETS.overall.target),
  }
}

function getStagePose(stage: GeologicalStageId, stageProgress: number) {
  const sequence = new PreviewCinematicCamera(getWorldPosition)
  const camera = {
    position: new Vector3(0, 0, 1),
    target: new Vector3(0, 0, 0),
  }
  sequence.update(
    camera.position,
    camera.target,
    1.25,
    createSnapshot(stage, stageProgress, 'running'),
  )
  return camera
}

describe('Preview cinematic camera', () => {
  it('resolves a finite camera composition for all seven geological stages', () => {
    const sequence = new PreviewCinematicCamera(getWorldPosition)
    const camera = createCamera()
    sequence.update(
      camera.position,
      camera.target,
      0.016,
      createSnapshot('NORMAL', 0, 'idle'),
    )

    for (const stage of GEOLOGICAL_STAGE_ORDER) {
      const snapshot = createSnapshot(stage, 0.5, 'running')
      for (let frame = 0; frame < 16; frame += 1) {
        sequence.update(camera.position, camera.target, 0.1, snapshot)
      }

      expect(camera.position.toArray().every(Number.isFinite)).toBe(true)
      expect(camera.target.toArray().every(Number.isFinite)).toBe(true)
    }
  })

  it('freezes camera progress while paused and continues it after resume', () => {
    const sequence = new PreviewCinematicCamera(getWorldPosition)
    const camera = createCamera()
    const running = createSnapshot('NORMAL', 0.4, 'running')
    sequence.update(camera.position, camera.target, 0.016, running)
    sequence.update(camera.position, camera.target, 0.4, running)

    const paused = createSnapshot('NORMAL', 0.4, 'paused')
    sequence.update(camera.position, camera.target, 0.4, paused)
    const frozenPosition = camera.position.clone()
    const frozenTarget = camera.target.clone()
    for (let frame = 0; frame < 8; frame += 1) {
      sequence.update(camera.position, camera.target, 0.1, paused)
    }
    expect(camera.position.equals(frozenPosition)).toBe(true)
    expect(camera.target.equals(frozenTarget)).toBe(true)

    sequence.update(
      camera.position,
      camera.target,
      0.1,
      createSnapshot('NORMAL', 0.8, 'running'),
    )
    expect(camera.position.equals(frozenPosition)).toBe(false)
  })

  it('keeps stages 3–6 centered on the model front axis', () => {
    const sequence = new PreviewCinematicCamera(getWorldPosition)
    const camera = {
      position: new Vector3(0, 0, 1),
      target: new Vector3(0, 0, 0),
    }

    for (const stage of GEOLOGICAL_STAGE_ORDER.slice(2, 6)) {
      for (const stageProgress of [0, 0.5, 1]) {
        sequence.update(
          camera.position,
          camera.target,
          0.1,
          createSnapshot(stage, stageProgress, 'running'),
        )
        expect(camera.position.x).toBe(0)
        expect(camera.target.x).toBe(0)
        expect(camera.position.z).toBeGreaterThan(camera.target.z)
      }
    }
  })

  it('enters stage 3 from stage 2 without a lateral camera transition', () => {
    const stageTwoPose = getStagePose('PEMBENTUKAN_MAGMA', 1)
    const stageThreePose = getStagePose('PERGERAKAN_MAGMA', 0)

    expect(stageTwoPose.position.x).toBe(stageThreePose.position.x)
    expect(stageTwoPose.target.x).toBe(stageThreePose.target.x)
    expect(stageTwoPose.position.toArray()).toEqual(
      stageThreePose.position.toArray(),
    )
    expect(stageTwoPose.target.toArray()).toEqual(
      stageThreePose.target.toArray(),
    )
  })

  it('tracks vertically from the magma source through the chamber and toward the crater', () => {
    const ascentStart = getStagePose('PERGERAKAN_MAGMA', 0)
    const ascentEnd = getStagePose('PERGERAKAN_MAGMA', 1)
    const chamberStart = getStagePose('AKUMULASI_MAGMA', 0)
    const chamberEnd = getStagePose('AKUMULASI_MAGMA', 1)
    const gasStart = getStagePose('PENINGKATAN_TEKANAN', 0)
    const gasEnd = getStagePose('PENINGKATAN_TEKANAN', 1)
    const activityStart = getStagePose('AKTIVITAS_VULKANIK', 0)
    const activityEnd = getStagePose('AKTIVITAS_VULKANIK', 1)

    expect(ascentStart.target.y).toBeCloseTo(
      getWorldPosition('subduction-mantle').y,
    )
    expect(ascentEnd.target.y).toBeCloseTo(
      getWorldPosition('magma-chamber').y,
    )
    expect(chamberStart.target.y).toBeCloseTo(
      getWorldPosition('magma-chamber').y,
    )
    expect(chamberEnd.target.y).toBeCloseTo(chamberStart.target.y)
    expect(chamberEnd.position.z - chamberEnd.target.z).toBeLessThan(
      chamberStart.position.z - chamberStart.target.z,
    )
    expect(gasEnd.target.y).toBeGreaterThan(gasStart.target.y)
    expect(activityEnd.target.y).toBeGreaterThan(activityStart.target.y)
  })

  it('holds through stage changes and eases toward the latest stage on release', () => {
    const sequence = new PreviewCinematicCamera(getWorldPosition)
    const camera = createCamera()
    const initial = createSnapshot('NORMAL', 0, 'idle')
    sequence.update(camera.position, camera.target, 0.016, initial)
    sequence.setHeld(true, camera.position, camera.target)

    const eruption = createSnapshot('ERUPSI', 0.5, 'running')
    for (let frame = 0; frame < 10; frame += 1) {
      sequence.update(camera.position, camera.target, 0.1, eruption)
    }
    const heldPosition = camera.position.clone()
    const heldTarget = camera.target.clone()
    expect(
      camera.position.equals(
        new Vector3(...PREVIEW_CAMERA_PRESETS.overall.position),
      ),
    ).toBe(true)
    expect(
      camera.target.equals(
        new Vector3(...PREVIEW_CAMERA_PRESETS.overall.target),
      ),
    ).toBe(true)

    sequence.setHeld(false, camera.position, camera.target)
    sequence.update(camera.position, camera.target, 0.1, eruption)
    expect(camera.position.equals(heldPosition)).toBe(false)
    expect(camera.position.distanceTo(heldPosition)).toBeLessThan(0.1)

    for (let frame = 0; frame < 16; frame += 1) {
      sequence.update(camera.position, camera.target, 0.1, eruption)
    }
    expect(camera.target.equals(heldTarget)).toBe(false)
  })

  it('pulls back toward the wide composition during the eruption stage', () => {
    const sequence = new PreviewCinematicCamera(getWorldPosition)
    const camera = createCamera()
    const crater = getExploreComponent('crater')
    const craterClosePosition = getWorldPosition('crater').add(
      new Vector3(...crater.cameraOffset).multiplyScalar(0.58),
    )
    const widePosition = new Vector3(...PREVIEW_CAMERA_PRESETS.overall.position)

    sequence.update(
      camera.position,
      camera.target,
      1.25,
      createSnapshot('ERUPSI', 0.5, 'running'),
    )

    expect(camera.position.distanceTo(widePosition)).toBeLessThan(
      craterClosePosition.distanceTo(widePosition) * 0.35,
    )
  })

  it('resets to the existing wide composition without overriding an active hold', () => {
    const sequence = new PreviewCinematicCamera(getWorldPosition)
    const camera = createCamera()
    sequence.update(
      camera.position,
      camera.target,
      0.016,
      createSnapshot('NORMAL', 0, 'idle'),
    )
    sequence.setHeld(true, camera.position, camera.target)

    const heldPosition = camera.position.clone()
    const heldTarget = camera.target.clone()
    sequence.reset(camera.position, camera.target)
    expect(camera.position.equals(heldPosition)).toBe(true)
    expect(camera.target.equals(heldTarget)).toBe(true)

    sequence.setHeld(false, camera.position, camera.target)
    sequence.update(
      camera.position,
      camera.target,
      1.25,
      createSnapshot('NORMAL', 0, 'idle'),
    )
    expect(camera.position.toArray()).toEqual(
      PREVIEW_CAMERA_PRESETS.overall.position,
    )
    expect(camera.target.toArray()).toEqual(PREVIEW_CAMERA_PRESETS.overall.target)
  })
})
