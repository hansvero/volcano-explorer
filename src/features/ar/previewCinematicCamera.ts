import { MathUtils, Vector3 } from 'three'
import {
  getExploreComponent,
  type ExploreComponentId,
} from '../../data/exploreComponents'
import {
  type GeologicalSimulationSnapshot,
  type GeologicalStageId,
} from './geologicalSimulation'

export type PreviewCameraPreset =
  | 'overall'
  | 'subduction'
  | 'chamber'
  | 'eruption'

export interface PreviewCameraPresetDefinition {
  label: string
  position: [number, number, number]
  target: [number, number, number]
}

export const PREVIEW_CAMERA_PRESETS: Record<
  PreviewCameraPreset,
  PreviewCameraPresetDefinition
> = {
  overall: {
    label: 'Keseluruhan',
    position: [-0.36, 0.42, 1.18],
    target: [0, 0.22, 0],
  },
  subduction: {
    label: 'Subduksi & Mantel',
    position: [-0.32, 0.14, 1.24],
    target: [0, 0.04, 0.02],
  },
  chamber: {
    label: 'Dapur Magma & Gas',
    position: [-0.08, 0.26, 0.78],
    target: [-0.01, 0.18, 0.12],
  },
  eruption: {
    label: 'Kawah & Erupsi',
    position: [-0.42, 0.62, 1.42],
    target: [0, 0.46, 0],
  },
}

interface CameraPose {
  position: Vector3
  target: Vector3
}

interface StageCameraShot {
  start: CameraPose
  end: CameraPose
}

const TRANSITION_SECONDS = 1.25
const WORLD_UP = new Vector3(0, 1, 0)

function createWidePose(): CameraPose {
  const preset = PREVIEW_CAMERA_PRESETS.overall
  return {
    position: new Vector3(...preset.position),
    target: new Vector3(...preset.target),
  }
}

function createAnchorPose(
  getWorldPosition: (componentId: ExploreComponentId) => Vector3,
  cameraComponentId: ExploreComponentId,
  cameraDistance: number,
  focusComponentId: ExploreComponentId = cameraComponentId,
  orbitAngle = 0,
): CameraPose {
  const component = getExploreComponent(cameraComponentId)
  const offset = new Vector3(...component.cameraOffset)
    .multiplyScalar(cameraDistance)
    .applyAxisAngle(WORLD_UP, orbitAngle)

  return {
    position: getWorldPosition(cameraComponentId).add(offset),
    target: getWorldPosition(focusComponentId),
  }
}

function createFrontViewPose(
  getWorldPosition: (componentId: ExploreComponentId) => Vector3,
  componentId: ExploreComponentId,
  distanceScale: number,
): CameraPose {
  const component = getExploreComponent(componentId)
  const anchor = getWorldPosition(componentId)
  const frontCenterX = PREVIEW_CAMERA_PRESETS.overall.target[0]

  return {
    position: new Vector3(
      frontCenterX,
      anchor.y + component.cameraOffset[1] * distanceScale,
      anchor.z + component.cameraOffset[2] * distanceScale,
    ),
    target: new Vector3(frontCenterX, anchor.y, anchor.z),
  }
}

function createStageShots(
  getWorldPosition: (componentId: ExploreComponentId) => Vector3,
): Record<GeologicalStageId, StageCameraShot> {
  const wide = createWidePose()
  const chamber = createAnchorPose(
    getWorldPosition,
    'magma-chamber',
    0.72,
  )
  const subduction = createFrontViewPose(
    getWorldPosition,
    'subduction-mantle',
    0.68,
  )
  const ascentStart = createFrontViewPose(
    getWorldPosition,
    'subduction-mantle',
    0.68,
  )
  const ascentEnd = createFrontViewPose(
    getWorldPosition,
    'magma-chamber',
    0.72,
  )
  const chamberStart = createFrontViewPose(
    getWorldPosition,
    'magma-chamber',
    0.72,
  )
  const chamberEnd = createFrontViewPose(
    getWorldPosition,
    'magma-chamber',
    0.62,
  )
  const gasStart = createFrontViewPose(
    getWorldPosition,
    'magma-chamber',
    0.62,
  )
  const gasEnd = createFrontViewPose(
    getWorldPosition,
    'conduit',
    0.62,
  )
  const activityStart = createFrontViewPose(
    getWorldPosition,
    'magma-chamber',
    0.72,
  )
  const activityEnd = createFrontViewPose(
    getWorldPosition,
    'crater',
    0.7,
  )
  const craterClose = createAnchorPose(getWorldPosition, 'crater', 0.58)

  return {
    NORMAL: { start: wide, end: chamber },
    PEMBENTUKAN_MAGMA: { start: subduction, end: subduction },
    PERGERAKAN_MAGMA: { start: ascentStart, end: ascentEnd },
    AKUMULASI_MAGMA: { start: chamberStart, end: chamberEnd },
    PENINGKATAN_TEKANAN: { start: gasStart, end: gasEnd },
    AKTIVITAS_VULKANIK: { start: activityStart, end: activityEnd },
    ERUPSI: { start: craterClose, end: wide },
  }
}

export class PreviewCinematicCamera {
  private readonly shots: Record<GeologicalStageId, StageCameraShot>
  private readonly desiredPosition = new Vector3()
  private readonly desiredTarget = new Vector3()
  private readonly transitionStartPosition = new Vector3()
  private readonly transitionStartTarget = new Vector3()
  private activeStage: GeologicalStageId | null = null
  private transitionElapsed = 0
  private transitionActive = false
  private transitionWhilePaused = false
  private held = false
  private resetPending = false

  constructor(
    getWorldPosition: (componentId: ExploreComponentId) => Vector3,
  ) {
    this.shots = createStageShots(getWorldPosition)
  }

  update(
    cameraPosition: Vector3,
    cameraTarget: Vector3,
    deltaSeconds: number,
    snapshot: GeologicalSimulationSnapshot,
  ): void {
    const stageChanged = snapshot.stage !== this.activeStage
    if (stageChanged) {
      this.beginTransition(cameraPosition, cameraTarget)
      this.activeStage = snapshot.stage
      this.transitionWhilePaused = snapshot.playbackState !== 'running'
      this.resetPending = false
    }

    this.updateDesiredPose(snapshot)
    if (this.held) return

    if (this.resetPending) {
      this.beginTransition(cameraPosition, cameraTarget)
      this.activeStage = 'NORMAL'
      this.transitionWhilePaused = true
      this.resetPending = false
    }

    const canMove =
      snapshot.playbackState === 'running' ||
      snapshot.playbackState === 'complete' ||
      this.transitionWhilePaused
    if (!canMove) return

    const delta = Math.max(0, deltaSeconds)
    if (this.transitionActive) {
      this.transitionElapsed += delta
      const progress = MathUtils.smoothstep(
        this.transitionElapsed,
        0,
        TRANSITION_SECONDS,
      )
      cameraPosition
        .copy(this.transitionStartPosition)
        .lerp(this.desiredPosition, progress)
      cameraTarget
        .copy(this.transitionStartTarget)
        .lerp(this.desiredTarget, progress)
      if (this.transitionElapsed >= TRANSITION_SECONDS) {
        this.transitionActive = false
        this.transitionWhilePaused = false
      }
      return
    }

    const follow = 1 - Math.exp(-delta * 3.2)
    cameraPosition.lerp(this.desiredPosition, follow)
    cameraTarget.lerp(this.desiredTarget, follow)
  }

  setHeld(held: boolean, cameraPosition: Vector3, cameraTarget: Vector3): void {
    if (this.held === held) return
    this.held = held
    if (!held) {
      this.beginTransition(cameraPosition, cameraTarget)
      this.transitionWhilePaused = true
    }
  }

  reset(cameraPosition: Vector3, cameraTarget: Vector3): void {
    this.activeStage = 'NORMAL'
    this.transitionActive = false
    this.transitionElapsed = 0
    this.transitionWhilePaused = false
    this.desiredPosition.copy(this.shots.NORMAL.start.position)
    this.desiredTarget.copy(this.shots.NORMAL.start.target)
    if (this.held) {
      this.resetPending = true
      return
    }

    cameraPosition.copy(this.shots.NORMAL.start.position)
    cameraTarget.copy(this.shots.NORMAL.start.target)
    this.resetPending = false
  }

  private beginTransition(
    cameraPosition: Vector3,
    cameraTarget: Vector3,
  ): void {
    this.transitionStartPosition.copy(cameraPosition)
    this.transitionStartTarget.copy(cameraTarget)
    this.transitionElapsed = 0
    this.transitionActive = true
  }

  private updateDesiredPose(snapshot: Pick<
    GeologicalSimulationSnapshot,
    'stage' | 'stageProgress'
  >): void {
    const shot = this.shots[snapshot.stage]
    const stageProgress = MathUtils.clamp(snapshot.stageProgress, 0, 1)
    const progress =
      snapshot.stage === 'ERUPSI'
        ? 1 - (1 - stageProgress) ** 2
        : MathUtils.smoothstep(stageProgress, 0, 1)
    this.desiredPosition
      .copy(shot.start.position)
      .lerp(shot.end.position, progress)
    this.desiredTarget
      .copy(shot.start.target)
      .lerp(shot.end.target, progress)
  }
}
