import { useEffect, useRef, useState } from 'react'
import {
  DirectionalLight,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type {
  ArAnchor,
  MindARThreeInstance,
} from 'mind-ar/dist/mindar-image-three.prod.js'
import { getExploreComponent } from '../../data/exploreComponents'
import {
  GEOLOGICAL_STAGES,
  GEOLOGICAL_STAGE_ORDER,
  GeologicalSimulationController,
  type GeologicalSimulationSnapshot,
  type GeologicalStageId,
  getStageDefinition,
  getStageSourceReferences,
  type SimulationPlaybackState,
} from './geologicalSimulation'
import {
  VolcanoAudioManager,
  type VolcanoAudioStatus,
} from './VolcanoAudioManager'
import {
  PreviewNarrationManager,
  type NarrationStatus,
} from './PreviewNarrationManager'
import {
  PREVIEW_CAMERA_PRESETS,
  PreviewCinematicCamera,
  type PreviewCameraPreset,
} from './previewCinematicCamera'
import { VolcanoArScene } from './volcanoArScene'
import { createCardMount } from './arPlacement'
import {
  configureVolcanoPreviewLighting,
  configureVolcanoRenderer,
} from './volcanoRendering'
import './ArExperience.css'

type ArStatus =
  | 'idle'
  | 'loading-model'
  | 'requesting'
  | 'camera-active'
  | 'searching'
  | 'detected'
  | 'not-found'
  | 'denied'
  | 'model-error'
  | 'unsupported'
  | 'error'

type ExperienceDisplayMode = 'ar' | 'preview3d'

function getNarrationStatusLabel(status: NarrationStatus): string {
  switch (status) {
    case 'playing':
      return 'Sedang menjelaskan'
    case 'paused':
      return 'Dijeda'
    case 'ended':
      return 'Selesai'
    case 'blocked':
      return 'Audio diblokir browser'
    case 'unavailable':
      return 'Audio tidak tersedia'
    default:
      return 'Menunggu'
  }
}

const statusDetails: Record<ArStatus, { label: string; tone: string }> = {
  idle: { label: 'Kamera belum dimulai', tone: 'neutral' },
  'loading-model': { label: 'Menyiapkan model 3D…', tone: 'loading' },
  requesting: { label: 'Meminta izin kamera…', tone: 'loading' },
  'camera-active': { label: 'Arahkan kamera ke kartu target', tone: 'live' },
  searching: { label: 'Arahkan kamera ke kartu target', tone: 'live' },
  detected: { label: 'Target terdeteksi — siap disimulasikan', tone: 'found' },
  'not-found': {
    label: 'Arahkan kamera ke kartu target',
    tone: 'warning',
  },
  denied: { label: 'Izin kamera ditolak', tone: 'warning' },
  'model-error': { label: 'Model GLB gagal dimuat', tone: 'error' },
  unsupported: { label: 'Perangkat atau browser tidak didukung', tone: 'warning' },
  error: { label: 'WebAR tidak dapat dimulai', tone: 'error' },
}

const modelPath = '/assets/models/volcano-cutaway.glb'
const targetPath = '/assets/markers/volcano.mind'

const playbackStatusLabels: Record<SimulationPlaybackState, string> = {
  idle: 'Siap dimulai (manual)',
  running: 'Simulasi berjalan',
  paused: 'Simulasi dijeda',
  complete: 'Seluruh tahapan selesai',
}

const DURATION_PRESETS: ReadonlyArray<{ label: string; value: number }> = [
  { label: 'Cepat (0,6×)', value: 0.6 },
  { label: 'Standar (1,0×)', value: 1.0 },
  { label: 'Detail (1,5×)', value: 1.5 },
]

function getErrorName(error: unknown) {
  if (error instanceof DOMException) return error.name
  if (error instanceof Error) return error.name
  return ''
}

function stopRuntime(runtime: MindARThreeInstance, cameraStarted: boolean) {
  runtime.renderer.setAnimationLoop(null)

  if (cameraStarted && runtime.video) {
    runtime.stop()
    return
  }

  runtime.controller?.stopProcessVideo()
  const stream = runtime.video?.srcObject
  if (stream instanceof MediaStream) {
    stream.getTracks().forEach((track) => track.stop())
  }
  runtime.video?.remove()
}

async function startMindARRuntime(runtime: MindARThreeInstance) {
  const mediaDevices = navigator.mediaDevices
  const originalDescriptor = Object.getOwnPropertyDescriptor(
    mediaDevices,
    'getUserMedia',
  )
  const originalGetUserMedia = mediaDevices.getUserMedia.bind(mediaDevices)
  let cameraError: unknown

  Object.defineProperty(mediaDevices, 'getUserMedia', {
    configurable: true,
    value: (...args: Parameters<MediaDevices['getUserMedia']>) =>
      originalGetUserMedia(...args).catch((error: unknown) => {
        cameraError = error
        throw error
      }),
  })

  try {
    await runtime.start()
  } catch (error) {
    throw cameraError ?? error
  } finally {
    if (originalDescriptor) {
      Object.defineProperty(mediaDevices, 'getUserMedia', originalDescriptor)
    } else {
      Reflect.deleteProperty(mediaDevices, 'getUserMedia')
    }
  }
}

export function ArExperience() {
  const containerRef = useRef<HTMLDivElement>(null)
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)
  const runtimeRef = useRef<MindARThreeInstance | null>(null)
  const anchorRef = useRef<ArAnchor | null>(null)
  const arSceneRef = useRef<VolcanoArScene | null>(null)
  const previewCameraRef = useRef<PerspectiveCamera | null>(null)
  const previewControlsRef = useRef<OrbitControls | null>(null)
  const previewCinematicCameraRef = useRef<PreviewCinematicCamera | null>(null)
  const cameraStartedRef = useRef(false)
  const attemptRef = useRef(0)
  const noTargetTimerRef = useRef<number | null>(null)
  const lastUiSyncRef = useRef(0)
  const [narrationEnabled, setNarrationEnabled] = useState(true)
  const [narrationMuted, setNarrationMuted] = useState(false)
  const narrationEnabledRef = useRef(narrationEnabled)
  narrationEnabledRef.current = narrationEnabled
  const narrationMutedRef = useRef(narrationMuted)
  narrationMutedRef.current = narrationMuted
  const [narrationStatus, setNarrationStatus] =
    useState<NarrationStatus>('idle')
  const [soundEffectStatus, setSoundEffectStatus] =
    useState<VolcanoAudioStatus>('idle')
  const [narrationAssetsReady, setNarrationAssetsReady] = useState(false)
  const audioManagerRef = useRef<VolcanoAudioManager | null>(null)
  const narrationStageRef = useRef<GeologicalStageId | null>(null)
  const [completedStages] = useState(() => new Set<GeologicalStageId>())
  if (!audioManagerRef.current) {
    audioManagerRef.current = new VolcanoAudioManager(setSoundEffectStatus)
  }
  const narrationManagerRef = useRef<PreviewNarrationManager | null>(null)
  if (!narrationManagerRef.current) {
    narrationManagerRef.current = new PreviewNarrationManager(
      (status) => {
        setNarrationStatus(status)
        audioManagerRef.current?.setNarrationActive(
          status === 'playing' && !narrationMutedRef.current,
        )
      },
    )
  }

  const [displayMode, setDisplayMode] = useState<ExperienceDisplayMode>('ar')
  const [status, setStatus] = useState<ArStatus>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [previewReady, setPreviewReady] = useState(false)
  const [cameraPreset, setCameraPreset] = useState<PreviewCameraPreset>('overall')
  const [audioMuted, setAudioMuted] = useState(false)
  const [snapshot, setSnapshot] = useState<GeologicalSimulationSnapshot>(() =>
    new GeologicalSimulationController().getSnapshot(),
  )
  const snapshotRef = useRef(snapshot)
  snapshotRef.current = snapshot

  function syncSnapshot(next: GeologicalSimulationSnapshot) {
    setSnapshot(next)
  }

  async function prepareNarrationStageDurations(
    scene: VolcanoArScene,
    isActive: () => boolean,
  ): Promise<{ active: boolean; available: boolean }> {
    const manager = narrationManagerRef.current
    if (!manager) return { active: isActive(), available: false }

    manager.setPlaybackRate(1 / snapshotRef.current.durationMultiplier)
    scene.clearNarrationStageDurations()
    let available = true
    for (let index = 0; index < GEOLOGICAL_STAGE_ORDER.length; index += 1) {
      const stage = GEOLOGICAL_STAGE_ORDER[index]
      const duration = await manager.prepareStage(stage)
      if (!isActive()) return { active: false, available: false }
      if (duration === null) {
        available = false
        continue
      }
      scene.setNarrationStageDuration(index, duration)
    }
    return { active: true, available }
  }

  function clearNoTargetTimer() {
    if (noTargetTimerRef.current !== null) {
      window.clearTimeout(noTargetTimerRef.current)
      noTargetTimerRef.current = null
    }
  }

  async function ensureArSceneLoaded(currentAttempt: number): Promise<VolcanoArScene | null> {
    if (arSceneRef.current) {
      return arSceneRef.current
    }
    setStatus('loading-model')
    const gltf = await new GLTFLoader().loadAsync(modelPath)
    const arScene = new VolcanoArScene(gltf.scene)
    if (currentAttempt !== attemptRef.current) {
      arScene.dispose()
      return null
    }
    arScene.setDurationMultiplier(snapshot.durationMultiplier)
    arSceneRef.current = arScene
    syncSnapshot(arScene.getSnapshot())
    return arScene
  }

  function stopCamera() {
    attemptRef.current += 1
    clearNoTargetTimer()
    const simulation = arSceneRef.current
    const wasRunning = simulation?.simulationState === 'running'
    if (simulation) {
      syncSnapshot(simulation.pause())
    }
    if (wasRunning || simulation?.simulationState === 'paused') {
      audioManagerRef.current?.pause()
      narrationManagerRef.current?.pause()
    } else {
      audioManagerRef.current?.stop()
      narrationManagerRef.current?.stop()
    }
    const runtime = runtimeRef.current
    if (runtime) {
      stopRuntime(runtime, cameraStartedRef.current)
      // Hapus frame 3D terakhir agar tidak membeku di viewport
      runtime.renderer.clear()
    }
    cameraStartedRef.current = false
    if (anchorRef.current) {
      anchorRef.current.group.visible = false
      anchorRef.current.visible = false
    }
    setStatus('idle')
    setErrorMessage('')
  }

  // Cleanup everything on unmount
  useEffect(
    () => () => {
      attemptRef.current += 1
      clearNoTargetTimer()
      const runtime = runtimeRef.current
      if (runtime) {
        stopRuntime(runtime, cameraStartedRef.current)
        runtime.renderer.dispose()
        runtime.renderer.domElement.remove()
        runtime.cssRenderer.domElement.remove()
        runtime.video?.remove()
      }
      arSceneRef.current?.root.removeFromParent()
      arSceneRef.current?.dispose()
      arSceneRef.current = null
      audioManagerRef.current?.dispose()
      narrationManagerRef.current?.dispose()
      runtimeRef.current = null
      cameraStartedRef.current = false
    },
    [],
  )

  useEffect(() => {
    const audioManager = audioManagerRef.current
    if (!audioManager) return

    if (snapshot.playbackState === 'running') {
      void audioManager.playStage(snapshot.stage)
    } else if (
      snapshot.playbackState === 'paused' ||
      snapshot.playbackState === 'complete'
    ) {
      audioManager.pause()
    } else {
      audioManager.stop()
    }
  }, [displayMode, snapshot.playbackState, snapshot.stage])

  useEffect(() => {
    const manager = narrationManagerRef.current
    if (!manager) return

    if (!narrationEnabled) {
      manager.setEnabled(false)
      return
    }

    manager.setEnabled(true)
  }, [narrationEnabled])

  // Non-AR 3D Interactive Preview lifecycle when displayMode === 'preview3d'
  useEffect(() => {
    if (displayMode !== 'preview3d') {
      setPreviewReady(false)
      previewCameraRef.current = null
      previewControlsRef.current = null
      return
    }

    // Ensure MindAR camera and DOM elements are stopped and cleaned up while in 3D preview mode
    if (cameraStartedRef.current || runtimeRef.current) {
      const runtime = runtimeRef.current
      if (runtime) {
        stopRuntime(runtime, cameraStartedRef.current)
        runtime.renderer.dispose()
        runtime.renderer.domElement.remove()
        runtime.cssRenderer.domElement.remove()
        runtime.video?.remove()
      }
      runtimeRef.current = null
      anchorRef.current = null
      cameraStartedRef.current = false
    }

    const canvas = previewCanvasRef.current
    if (!canvas) return

    let active = true
    let renderer: WebGLRenderer | null = null
    let controls: OrbitControls | null = null
    let disposePointerHold: (() => void) | null = null
    let resizeObserver: ResizeObserver | null = null
    const currentAttempt = attemptRef.current + 1
    attemptRef.current = currentAttempt
    setErrorMessage('')

    void (async () => {
      try {
        const arScene = await ensureArSceneLoaded(currentAttempt)
        if (!active || !arScene || !previewCanvasRef.current) return

        const previewScene = new Scene()
        configureVolcanoPreviewLighting(previewScene)

        const simulationRoot = arScene.getSimulationRoot()
        simulationRoot.removeFromParent()
        previewScene.add(simulationRoot)

        const camera = new PerspectiveCamera(38, 1, 0.02, 40)
        camera.zoom = 1.08
        camera.updateProjectionMatrix()
        const preset = PREVIEW_CAMERA_PRESETS[cameraPreset]
        camera.position.set(...preset.position)

        renderer = new WebGLRenderer({ canvas, antialias: true })
        configureVolcanoRenderer(renderer)

        const orbitControls = new OrbitControls(camera, canvas)
        controls = orbitControls
        orbitControls.enableDamping = true
        orbitControls.dampingFactor = 0.08
        orbitControls.minDistance = 0.32
        orbitControls.maxDistance = 4.2
        orbitControls.target.set(...preset.target)
        orbitControls.update()

        const cinematicCamera = new PreviewCinematicCamera((componentId) =>
          arScene.getExplorationHotspotWorldPosition(
            getExploreComponent(componentId).position,
          ),
        )
        previewCinematicCameraRef.current = cinematicCamera

        let heldPointerId: number | null = null
        const releaseHold = (
          pointerId: number,
          releaseCapture: boolean,
        ) => {
          if (heldPointerId !== pointerId) return
          heldPointerId = null
          cinematicCamera.setHeld(false, camera.position, orbitControls.target)
          if (releaseCapture && canvas.hasPointerCapture(pointerId)) {
            canvas.releasePointerCapture(pointerId)
          }
        }
        const handlePointerDown = (event: PointerEvent) => {
          if (
            event.target !== canvas ||
            event.button !== 0 ||
            !event.isPrimary
          ) {
            return
          }
          heldPointerId = event.pointerId
          cinematicCamera.setHeld(true, camera.position, orbitControls.target)
          canvas.setPointerCapture(event.pointerId)
        }
        const handlePointerUp = (event: PointerEvent) =>
          releaseHold(event.pointerId, true)
        const handlePointerCancel = (event: PointerEvent) =>
          releaseHold(event.pointerId, false)
        const handleLostPointerCapture = (event: PointerEvent) =>
          releaseHold(event.pointerId, false)
        const handlePointerLeave = (event: PointerEvent) => {
          if (heldPointerId !== event.pointerId) return
          const bounds = canvas.getBoundingClientRect()
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          ) {
            releaseHold(event.pointerId, true)
          }
        }
        const handleWindowBlur = () => {
          if (heldPointerId !== null) releaseHold(heldPointerId, true)
        }
        canvas.addEventListener('pointerdown', handlePointerDown)
        canvas.addEventListener('pointerup', handlePointerUp)
        canvas.addEventListener('pointercancel', handlePointerCancel)
        canvas.addEventListener(
          'lostpointercapture',
          handleLostPointerCapture,
        )
        canvas.addEventListener('pointerleave', handlePointerLeave)
        window.addEventListener('blur', handleWindowBlur)
        disposePointerHold = () => {
          if (heldPointerId !== null) releaseHold(heldPointerId, true)
          canvas.removeEventListener('pointerdown', handlePointerDown)
          canvas.removeEventListener('pointerup', handlePointerUp)
          canvas.removeEventListener('pointercancel', handlePointerCancel)
          canvas.removeEventListener(
            'lostpointercapture',
            handleLostPointerCapture,
          )
          canvas.removeEventListener('pointerleave', handlePointerLeave)
          window.removeEventListener('blur', handleWindowBlur)
        }

        previewCameraRef.current = camera
        previewControlsRef.current = orbitControls

        const handleResize = () => {
          const width = canvas.clientWidth
          const height = canvas.clientHeight
          if (!renderer || width <= 0 || height <= 0) return
          renderer.setSize(width, height, false)
          camera.aspect = width / height
          camera.updateProjectionMatrix()
        }

        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(handleResize)
          resizeObserver.observe(canvas.parentElement ?? canvas)
        }
        handleResize()

        const narrationPreparation =
          await prepareNarrationStageDurations(arScene, () => active)
        if (!active || !narrationPreparation.active) return
        if (!narrationPreparation.available) {
          setNarrationStatus('unavailable')
        }

        setStatus('idle')
        setPreviewReady(true)

        let prevTime: number | null = null
        narrationStageRef.current = arScene.getSnapshot().stage
        renderer.setAnimationLoop((time) => {
          const delta =
            prevTime === null
              ? 0
              : Math.min(Math.max((time - prevTime) / 1000, 0), 0.05)
          prevTime = time
          const nextSnap = arScene.update(delta)
          if (nextSnap.stage !== narrationStageRef.current) {
            if (
              narrationStageRef.current !== null &&
              nextSnap.playbackState === 'running'
            ) {
              completedStages.add(narrationStageRef.current)
            }
            narrationStageRef.current = nextSnap.stage
            if (
              nextSnap.playbackState === 'running' &&
              narrationEnabledRef.current
            ) {
              void narrationManagerRef.current?.playStage(nextSnap.stage)
            }
          }
          if (nextSnap.playbackState === 'complete') {
            completedStages.add(nextSnap.stage)
          }
          if (
            time - lastUiSyncRef.current > 90 ||
            nextSnap.playbackState !== arScene.simulationState
          ) {
            lastUiSyncRef.current = time
            syncSnapshot(nextSnap)
          }
          cinematicCamera.update(
            camera.position,
            orbitControls.target,
            delta,
            nextSnap,
          )
          orbitControls.update()

          renderer?.render(previewScene, camera)
        })
      } catch (error) {
        if (!active) return
        setStatus('model-error')
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Model 3D gagal dimuat untuk pratinjau.',
        )
      }
    })()

    return () => {
      active = false
      disposePointerHold?.()
      resizeObserver?.disconnect()
      controls?.dispose()
      if (renderer) {
        renderer.setAnimationLoop(null)
        renderer.dispose()
      }
      previewCameraRef.current = null
      previewControlsRef.current = null
      previewCinematicCameraRef.current = null
    }
  }, [displayMode])

  function applyPreviewCameraPreset(presetKey: PreviewCameraPreset) {
    setCameraPreset(presetKey)
    const cam = previewCameraRef.current
    const ctrls = previewControlsRef.current
    if (cam && ctrls) {
      const p = PREVIEW_CAMERA_PRESETS[presetKey]
      cam.position.set(...p.position)
      ctrls.target.set(...p.target)
      ctrls.update()
    }
  }

  async function startCamera() {
    if (displayMode !== 'ar') {
      setDisplayMode('ar')
    }
    setNarrationAssetsReady(false)
    const currentAttempt = attemptRef.current + 1
    attemptRef.current = currentAttempt
    clearNoTargetTimer()
    setErrorMessage('')

    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported')
      setErrorMessage(
        'Akses kamera memerlukan browser yang mendukung WebGL dan koneksi HTTPS atau localhost.',
      )
      return
    }

    try {
      if (currentAttempt !== attemptRef.current || !containerRef.current) {
        return
      }

      const arScene = await ensureArSceneLoaded(currentAttempt)
      if (!arScene || currentAttempt !== attemptRef.current) return
      void prepareNarrationStageDurations(arScene, () =>
        currentAttempt === attemptRef.current,
      )
        .then((result) => {
          if (!result.active || currentAttempt !== attemptRef.current) return
          setNarrationAssetsReady(true)
          if (!result.available) setNarrationStatus('unavailable')
        })
        .catch((error: unknown) => {
          if (currentAttempt !== attemptRef.current) return
          console.warn(
            '[ArExperience] Failed to prepare narration audio for WebAR.',
            error,
          )
          setNarrationStatus('unavailable')
          setNarrationAssetsReady(true)
        })

      try {
        if (!runtimeRef.current) {
          const { MindARThree } = await import(
            'mind-ar/dist/mindar-image-three.prod.js'
          )
          if (currentAttempt !== attemptRef.current || !containerRef.current) return

          const runtime = new MindARThree({
            container: containerRef.current,
            imageTargetSrc: targetPath,
            maxTrack: 1,
            uiLoading: 'no',
            uiScanning: 'no',
            uiError: 'no',
          })
          runtime.renderer.setClearColor(0x000000, 0)
          configureVolcanoRenderer(runtime.renderer)

          const ambientLight = new HemisphereLight(0xffeedb, 0x3c3028, 2.25)
          const keyLight = new DirectionalLight(0xfff1dc, 3.1)
          keyLight.position.set(1.4, 2.5, 3.0)
          runtime.scene.add(ambientLight, keyLight)

          const anchor = runtime.addAnchor(0)
          // Integrasi AR: tambatkan grup simulasi 7 tahap di atas kartu target
          anchor.group.add(createCardMount(arScene.getSimulationRoot()))

          // Mandatory rule: Do NOT auto-start simulation when marker is detected
          anchor.onTargetFound = () => {
            clearNoTargetTimer()
            setStatus('detected')
          }
          anchor.onTargetLost = () => {
            const simulation = arSceneRef.current
            const wasRunning = simulation?.simulationState === 'running'
            if (simulation) {
              syncSnapshot(simulation.pause())
            }
            if (wasRunning || simulation?.simulationState === 'paused') {
              audioManagerRef.current?.pause()
              narrationManagerRef.current?.pause()
            } else {
              audioManagerRef.current?.stop()
              narrationManagerRef.current?.stop()
            }
            setStatus('not-found')
          }
          runtimeRef.current = runtime
          anchorRef.current = anchor
        }

        const runtime = runtimeRef.current
        if (!runtime) throw new Error('Inisialisasi MindAR tidak berhasil.')

        setStatus('requesting')
        await startMindARRuntime(runtime)
        if (currentAttempt !== attemptRef.current) {
          stopRuntime(runtime, true)
          return
        }

        cameraStartedRef.current = true
        let previousFrameTime: number | null = null
        narrationStageRef.current = arScene.getSnapshot().stage
        runtime.renderer.setAnimationLoop((time) => {
          const delta =
            previousFrameTime === null
              ? 0
              : Math.min(Math.max((time - previousFrameTime) / 1000, 0), 0.05)
          previousFrameTime = time
          const simulation = arSceneRef.current
          if (simulation) {
            const nextSnap = simulation.update(delta)
            if (nextSnap.stage !== narrationStageRef.current) {
              if (
                narrationStageRef.current !== null &&
                nextSnap.playbackState === 'running'
              ) {
                completedStages.add(narrationStageRef.current)
              }
              narrationStageRef.current = nextSnap.stage
              if (
                nextSnap.playbackState === 'running' &&
                narrationEnabledRef.current
              ) {
                void narrationManagerRef.current?.playStage(nextSnap.stage)
              } else if (nextSnap.playbackState !== 'running') {
                narrationManagerRef.current?.stop()
              }
            }
            if (nextSnap.playbackState === 'complete') {
              completedStages.add(nextSnap.stage)
            }
            if (time - lastUiSyncRef.current > 90) {
              lastUiSyncRef.current = time
              syncSnapshot(nextSnap)
            }
          }
          runtime.renderer.render(runtime.scene, runtime.camera)
        })

        setStatus('camera-active')
        window.setTimeout(() => {
          if (currentAttempt === attemptRef.current) {
            setStatus(anchorRef.current?.visible ? 'detected' : 'searching')
          }
        }, 700)
        noTargetTimerRef.current = window.setTimeout(() => {
          if (currentAttempt === attemptRef.current && !anchorRef.current?.visible) {
            setStatus('not-found')
          }
        }, 12000)
      } catch (error) {
        const runtime = runtimeRef.current
        if (runtime) stopRuntime(runtime, cameraStartedRef.current)
        cameraStartedRef.current = false
        if (currentAttempt !== attemptRef.current) return

        const errorName = getErrorName(error)
        if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
          setStatus('denied')
          setErrorMessage(
            'Izinkan akses kamera untuk situs ini, lalu tekan Mulai kamera lagi (atau gunakan Pratinjau 3D Non-AR untuk mempelajari tahapan simulasi).',
          )
        } else if (errorName === 'NotFoundError' || errorName === 'OverconstrainedError') {
          setStatus('unsupported')
          setErrorMessage(
            'Browser tidak menemukan kamera yang dapat digunakan. Anda tetap dapat mempelajari seluruh tahapan pada mode Pratinjau 3D Non-AR.',
          )
        } else {
          setStatus('error')
          setErrorMessage(
            'Periksa izin kamera, koneksi HTTPS/localhost, dan dukungan WebGL pada browser ini.',
          )
        }
      }
    } catch (error) {
      if (currentAttempt !== attemptRef.current) return
      setStatus('model-error')
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Periksa koneksi, lalu coba muat ulang halaman.',
      )
    }
  }

  async function resetCameraView() {
    stopCamera()
    await startCamera()
  }

  function switchDisplayMode(nextMode: ExperienceDisplayMode) {
    if (nextMode === displayMode) return
    if (nextMode === 'preview3d') {
      stopCamera()
    } else if (arSceneRef.current) {
      narrationManagerRef.current?.pause()
      syncSnapshot(arSceneRef.current.pause())
    }
    setDisplayMode(nextMode)
  }

  // Simulation control handlers
  function handleStartSimulation() {
    void audioManagerRef.current?.unlock()
    const sim = arSceneRef.current
    if (sim) {
      if (snapshot.playbackState === 'complete') {
        completedStages.clear()
      }
      const next = sim.start()
      syncSnapshot(next)
      narrationStageRef.current = next.stage
      if (narrationEnabled) {
        void narrationManagerRef.current?.playStage(next.stage)
      }
    }
  }

  function handlePauseSimulation() {
    audioManagerRef.current?.pause()
    narrationManagerRef.current?.pause()
    const sim = arSceneRef.current
    if (sim) syncSnapshot(sim.pause())
  }

  function handleResumeSimulation() {
    void audioManagerRef.current?.unlock()
    const sim = arSceneRef.current
    if (sim) {
      const next = sim.resume()
      syncSnapshot(next)
      if (narrationEnabled) {
        if (narrationStatus === 'paused') {
          void narrationManagerRef.current?.resume()
        } else {
          void narrationManagerRef.current?.playStage(next.stage)
        }
      }
    }
  }

  function handlePreviousStage() {
    const sim = arSceneRef.current
    if (sim) {
      const next = sim.previousStage()
      syncSnapshot(next)
      narrationStageRef.current = next.stage
      narrationManagerRef.current?.stop()
    }
  }

  function handleNextStage() {
    const sim = arSceneRef.current
    if (sim) {
      const next = sim.nextStage()
      syncSnapshot(next)
      narrationStageRef.current = next.stage
      narrationManagerRef.current?.stop()
    }
  }

  function handleRestartSimulation() {
    const sim = arSceneRef.current
    if (sim) {
      const next = sim.reset()
      syncSnapshot(next)
      narrationStageRef.current = next.stage
      completedStages.clear()
      audioManagerRef.current?.stop()
      narrationManagerRef.current?.stop()
      if (displayMode === 'preview3d') {
        const camera = previewCameraRef.current
        const controls = previewControlsRef.current
        if (camera && controls) {
          previewCinematicCameraRef.current?.reset(
            camera.position,
            controls.target,
          )
          controls.update()
        }
        setCameraPreset('overall')
      }
    }
  }

  function handleSelectStage(stageId: GeologicalStageId) {
    const sim = arSceneRef.current
    if (sim) {
      const next = sim.goToStage(stageId)
      syncSnapshot(next)
      narrationStageRef.current = next.stage
      if (next.playbackState === 'running' && narrationEnabled) {
        void narrationManagerRef.current?.playStage(next.stage)
      } else {
        narrationManagerRef.current?.stop()
      }
    }
  }

  function handleToggleAudio() {
    const muted = audioManagerRef.current?.toggleMute() ?? false
    setAudioMuted(muted)
  }

  function handleNarrationReplay() {
    if (!narrationEnabled || snapshot.playbackState !== 'running') return
    void narrationManagerRef.current?.replay()
  }

  function handleNarrationToggleEnabled() {
    const next = !narrationEnabled
    narrationManagerRef.current?.setEnabled(next)
    if (next && snapshot.playbackState === 'running') {
      void narrationManagerRef.current?.playStage(snapshot.stage)
    }
    setNarrationEnabled(next)
  }

  function handleNarrationToggleMute() {
    const next = !narrationMuted
    narrationManagerRef.current?.setMuted(next)
    narrationMutedRef.current = next
    audioManagerRef.current?.setNarrationActive(
      narrationStatus === 'playing' && !next && narrationEnabled,
    )
    setNarrationMuted(next)
  }

  function handleDurationChange(multiplier: number) {
    const sim = arSceneRef.current
    narrationManagerRef.current?.setPlaybackRate(1 / multiplier)
    if (sim) {
      syncSnapshot(sim.setDurationMultiplier(multiplier))
    } else {
      setSnapshot((prev) => ({
        ...prev,
        durationMultiplier: multiplier,
        stageDurationSeconds:
          getStageDefinition(prev.stage).defaultDurationSeconds * multiplier,
      }))
    }
  }

  const isCameraRunning =
    status === 'camera-active' ||
    status === 'searching' ||
    status === 'detected' ||
    status === 'not-found'
  const isBusy = status === 'loading-model' || status === 'requesting'
  const isTargetDetected = status === 'detected'
  const canControlSimulation =
    displayMode === 'preview3d'
      ? previewReady
      : isTargetDetected && narrationAssetsReady
  const currentStatus = statusDetails[status]
  const currentStatusLabel =
    isTargetDetected && !narrationAssetsReady
      ? 'Menyiapkan audio narasi…'
      : currentStatus.label
  const activeStageDef = getStageDefinition(snapshot.stage)
  const activeStageSources = getStageSourceReferences(snapshot.stage)
  const narrationStatusLabel = getNarrationStatusLabel(narrationStatus)
  const stagePercent = Math.round(snapshot.stageProgress * 100)
  const overallPercent = Math.round(snapshot.overallProgress * 100)

  function renderStageCard(className: string) {
    return (
      <article aria-live="polite" className={className}>
        <div className="ar-stage-card__meta">
          <span className="ar-stage-card__code">
            STATUS: {activeStageDef.id}
          </span>
          <span>
            Tahap {activeStageDef.order} dari {GEOLOGICAL_STAGES.length}
          </span>
        </div>
        <h2 className="ar-stage-card__title">{activeStageDef.title}</h2>
        <p className="ar-stage-card__cause">
          <strong>Hubungan Sebab-Akibat:</strong> {activeStageDef.causeText}
        </p>
        {activeStageDef.scientificExplanation !== activeStageDef.causeText && (
          <p className="ar-stage-card__body">
            {activeStageDef.scientificExplanation}
          </p>
        )}
        {activeStageDef.cautionNote && (
          <p className="ar-stage-card__caution">
            {activeStageDef.cautionNote}
          </p>
        )}
        <div className="ar-stage-card__indicators">
          <span>VISUALISASI AKTIF PADA MODEL 3D:</span>
          <ul>
            {activeStageDef.visualIndicators.map((indicator) => (
              <li key={indicator}>{indicator}</li>
            ))}
          </ul>
        </div>
        {activeStageDef.reviewNote && (
          <p className="ar-stage-card__review">
            <strong>Catatan sumber:</strong> {activeStageDef.reviewNote}
          </p>
        )}
        <div className="ar-stage-card__sources">
          <h3>Sumber Materi</h3>
          <ul>
            {activeStageSources.map((source) => (
              <li key={source.id}>
                <strong>{source.agency}</strong>
                <span>{source.title}</span>
                <a
                  href={source.url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Baca sumber asli
                </a>
              </li>
            ))}
          </ul>
        </div>
      </article>
    )
  }

  return (
    <section
      aria-labelledby="ar-title"
      className={`ar-page${displayMode === 'preview3d' ? ' ar-page--preview3d' : ''}`}
    >
      <div className="ar-page__intro">
        <p className="eyebrow">
          <span className="eyebrow__line" />
          SIMULASI GEOLOGI INTERAKTIF
        </p>
        <h1 id="ar-title">
          {displayMode === 'preview3d' ? 'Volcano Explorer' : 'Volcano Explorer AR'}
        </h1>
        <p>
          {displayMode === 'preview3d'
            ? 'Jelajahi proses terbentuknya magma hingga erupsi gunung berapi melalui simulasi penampang 3D interaktif. Amati bagaimana magma terbentuk, bergerak menuju permukaan, terakumulasi di dapur magma, mengalami peningkatan tekanan gas, hingga memicu aktivitas vulkanik dan erupsi.'
            : 'Pelajari perjalanan proses geologi gunung berapi melalui simulasi interaktif tujuh tahap. Amati pembentukan magma, pergerakannya menuju dapur magma, peningkatan tekanan gas, aktivitas vulkanik, hingga terjadinya erupsi.'}
        </p>
      </div>

      <div
        className={`ar-workspace${displayMode === 'preview3d' ? ' ar-workspace--preview3d' : ''}`}
      >
        <section
          aria-label="Area visualisasi dan pengendali simulasi"
          className={`ar-scanner${displayMode === 'preview3d' ? ' ar-scanner--preview3d' : ''}`}
        >
          <div className="ar-mode-switcher" role="tablist" aria-label="Mode tampilan">
            <button
              aria-selected={displayMode === 'ar'}
              className={`ar-mode-tab ${displayMode === 'ar' ? 'ar-mode-tab--active' : ''}`}
              onClick={() => switchDisplayMode('ar')}
              role="tab"
              type="button"
            >
              Kamera WebAR (MindAR)
            </button>
            <button
              aria-selected={displayMode === 'preview3d'}
              className={`ar-mode-tab ${displayMode === 'preview3d' ? 'ar-mode-tab--active' : ''}`}
              onClick={() => switchDisplayMode('preview3d')}
              role="tab"
              type="button"
            >
              Eksplorasi 3D Interaktif
            </button>
          </div>

          {displayMode === 'ar' ? (
            <div
              aria-label="Tampilan kamera dan model augmented reality"
              className="ar-scanner__viewport"
              key="webar-mindar-viewport"
              ref={containerRef}
            >
              <div className="ar-viewport-badge">
                <span>WEBAR · MINDAR</span>
                <strong>
                  Tahap {activeStageDef.order}/7 · {activeStageDef.shortLabel.slice(3)}
                </strong>
              </div>
              <button
                aria-label={
                  audioMuted ? 'Aktifkan efek suara' : 'Bisukan efek suara'
                }
                aria-pressed={audioMuted}
                className="ar-audio-toggle"
                onClick={handleToggleAudio}
                title={audioMuted ? 'Aktifkan efek suara' : 'Bisukan efek suara'}
                type="button"
              >
                <span aria-hidden="true">{audioMuted ? '🔇' : '🔊'}</span>
              </button>

              {!isCameraRunning && (
                <div className="ar-scanner__idle">
                  <span aria-hidden="true" className="ar-scanner__reticle">
                    <i />
                  </span>
                </div>
              )}
              <div className="ar-scanner__frame" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
          ) : (
            <div
              aria-label="Pratinjau 3D interaktif non-AR"
              className="ar-scanner__viewport ar-scanner__viewport--preview"
              key="non-ar-preview-viewport"
            >
              <canvas
                aria-label="Kanvas 3D simulasi geologi gunung berapi"
                className="ar-preview-canvas"
                ref={previewCanvasRef}
              />
              <div className="ar-viewport-badge ar-viewport-badge--preview">
                <span>PRATINJAU 3D · NON-AR</span>
                <strong>
                  Tahap {activeStageDef.order}/7 · {activeStageDef.shortLabel.slice(3)}
                </strong>
              </div>
              <button
                aria-label={
                  audioMuted ? 'Aktifkan efek suara' : 'Bisukan efek suara'
                }
                aria-pressed={audioMuted}
                className="ar-audio-toggle"
                onClick={handleToggleAudio}
                title={audioMuted ? 'Aktifkan efek suara' : 'Bisukan efek suara'}
                type="button"
              >
                <span aria-hidden="true">{audioMuted ? '🔇' : '🔊'}</span>
              </button>
              {!previewReady && status !== 'model-error' && (
                <div className="ar-scanner__idle">
                  <span aria-hidden="true" className="ar-scanner__reticle">
                    <i />
                  </span>
                  <span>Memuat model penampang gunung berapi…</span>
                </div>
              )}
              {previewReady && (
                <div
                  aria-label="Sudut pandang kamera 3D"
                  className="ar-preview-presets"
                  role="group"
                >
                  {(
                    Object.keys(PREVIEW_CAMERA_PRESETS) as PreviewCameraPreset[]
                  ).map((presetKey) => (
                    <button
                      aria-pressed={cameraPreset === presetKey}
                      className="ar-preset-chip"
                      key={presetKey}
                      onClick={() => applyPreviewCameraPreset(presetKey)}
                      type="button"
                    >
                      {PREVIEW_CAMERA_PRESETS[presetKey].label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {displayMode === 'ar' && (
            <section aria-labelledby="camera-guide-title" className="ar-camera-guide">
              <h2 id="camera-guide-title">Pindai Target AR</h2>
              <p>
                Arahkan kamera ke kartu target Volcano Explorer untuk
                menampilkan simulasi gunung berapi dalam augmented reality.
              </p>
            </section>
          )}

          {displayMode === 'ar' ? (
            <div className="ar-status-row">
              <div className="ar-status" aria-live="polite" role="status">
                <span className={`ar-status__dot ar-status__dot--${currentStatus.tone}`} />
                <span>{currentStatusLabel}</span>
              </div>
              <div className="ar-controls">
                <button
                  className="ar-control ar-control--primary"
                  disabled={isCameraRunning || isBusy}
                  onClick={() => void startCamera()}
                  type="button"
                >
                  {isBusy ? 'Menyiapkan kamera…' : 'Mulai Kamera'}
                </button>
                <button
                  className="ar-control"
                  disabled={!isBusy && !isCameraRunning}
                  onClick={stopCamera}
                  type="button"
                >
                  Hentikan Kamera
                </button>
                <button
                  className="ar-control"
                  disabled={!isCameraRunning}
                  onClick={() => void resetCameraView()}
                  type="button"
                >
                  Reset Kamera
                </button>
              </div>
            </div>
          ) : (
            <div className="ar-status-row">
              <div className="ar-status" aria-live="polite" role="status">
                <span
                  className={`ar-status__dot ar-status__dot--${
                    previewReady ? 'found' : 'loading'
                  }`}
                />
                <span>
                  {previewReady
                    ? 'Mode Pratinjau 3D aktif (putar/zoom model dengan sentuhan atau tetikus)'
                    : 'Memuat aset 3D…'}
                </span>
              </div>
            </div>
          )}

          {(displayMode === 'preview3d' ? previewReady : isCameraRunning) && (
            <div
              aria-label="Narasi tahap aktif"
              className="ar-narration-controls"
              role="group"
            >
              <span aria-hidden="true" className="ar-narration-icon">
                <svg
                  fill="none"
                  height="20"
                  viewBox="0 0 24 24"
                  width="20"
                >
                  <path
                    d="M11 5 6 9H3v6h3l5 4V5Z"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M15.5 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="1.7"
                  />
                </svg>
              </span>
              <div className="ar-narration-controls__copy">
                <div className="ar-narration-controls__heading">
                  <h2>
                    Narasi Tahap {String(activeStageDef.order).padStart(2, '0')}
                  </h2>
                  <span
                    aria-live="polite"
                    className={`ar-narration-status ar-narration-status--${
                      narrationStatus === 'disabled' ? 'idle' : narrationStatus
                    }`}
                    role="status"
                  >
                    <span aria-hidden="true" />
                    {narrationStatusLabel}
                  </span>
                </div>
                <p>{activeStageDef.title}</p>
                {!narrationEnabled && (
                  <small>Narator nonaktif · simulasi tetap berjalan</small>
                )}
                {narrationStatus === 'blocked' && (
                  <small>
                    Browser memblokir narasi. Tekan Mulai atau Lanjutkan
                    simulasi untuk mencoba lagi.
                  </small>
                )}
                {narrationStatus === 'unavailable' && (
                  <small>
                    Narasi tidak dapat dimuat. Periksa koneksi dan coba lagi.
                  </small>
                )}
              </div>
              <div className="ar-narration-controls__buttons">
                <button
                  aria-label="Putar ulang narasi tahap aktif"
                  className="ar-narration-button"
                  disabled={
                    !narrationEnabled || snapshot.playbackState !== 'running'
                  }
                  onClick={handleNarrationReplay}
                  title="Putar ulang narasi"
                  type="button"
                >
                  <span aria-hidden="true">↻</span>
                  <span>Ulangi</span>
                </button>
                <button
                  aria-label={
                    narrationEnabled
                      ? 'Nonaktifkan narator'
                      : 'Aktifkan narator'
                  }
                  aria-pressed={narrationEnabled}
                  className="ar-narration-button"
                  onClick={handleNarrationToggleEnabled}
                  title={
                    narrationEnabled
                      ? 'Nonaktifkan narator'
                      : 'Aktifkan narator'
                  }
                  type="button"
                >
                  <span aria-hidden="true">{narrationEnabled ? '●' : '○'}</span>
                  <span>
                    {narrationEnabled ? 'Narator aktif' : 'Narator nonaktif'}
                  </span>
                </button>
                <button
                  aria-label={
                    narrationMuted
                      ? 'Aktifkan suara narator'
                      : 'Bisukan narator'
                  }
                  aria-pressed={narrationMuted}
                  className="ar-narration-button"
                  disabled={!narrationEnabled}
                  onClick={handleNarrationToggleMute}
                  title={
                    narrationMuted
                      ? 'Aktifkan suara narator'
                      : 'Bisukan narator'
                  }
                  type="button"
                >
                  <span aria-hidden="true">
                    {narrationMuted ? '🔇' : '🔊'}
                  </span>
                  <span>{narrationMuted ? 'Suarakan' : 'Mute'}</span>
                </button>
              </div>
            </div>
          )}

          {errorMessage && (
            <p className="ar-scanner__error" role="alert">
              {errorMessage}
            </p>
          )}
          {soundEffectStatus === 'unavailable' && (
            <p className="ar-scanner__error" role="status">
              Efek suara tidak dapat diputar. Periksa koneksi dan coba mulai
              simulasi kembali.
            </p>
          )}

          {/* CENTRAL 7-STAGE SIMULATION CONTROLLER */}
          <div className="ar-interaction-panel">
            <div className="ar-sim-header">
              <div>
                <h2>Perjalanan Simulasi</h2>
                <p className="ar-sim-header__description">
                  Simulasi terdiri dari tujuh tahap yang saling berkaitan untuk
                  menjelaskan proses geologi gunung berapi.
                </p>
                <p className="ar-sim-header__status" aria-live="polite">
                  <strong>{playbackStatusLabels[snapshot.playbackState]}</strong>
                  {' · '}Tahap aktif {stagePercent}%
                  {!canControlSimulation && displayMode === 'ar' && (
                    <span> — Pindai kartu target terlebih dahulu untuk mengaktifkan tombol.</span>
                  )}
                </p>
              </div>
              <div
                aria-label={`Tahap ${String(activeStageDef.order).padStart(2, '0')} dari 07`}
                className="ar-sim-progress-numbers"
              >
                <span>
                  {String(activeStageDef.order).padStart(2, '0')} / 07
                </span>
                <strong>{overallPercent}%</strong>
              </div>
            </div>

            <div
              aria-label={`Progres keseluruhan simulasi ${overallPercent}%`}
              aria-valuemax={100}
              aria-valuemin={0}
              aria-valuenow={overallPercent}
              className="ar-progress-track"
              role="progressbar"
            >
              <div
                className="ar-progress-track__fill"
                style={{ width: `${overallPercent}%` }}
              />
            </div>

            <div
              aria-label="Daftar tahapan proses geologi"
              className="ar-stage-stepper"
              role="group"
            >
              {GEOLOGICAL_STAGES.map((item) => {
                const isCurrent = item.id === snapshot.stage
                const isPassed = completedStages.has(item.id)
                return (
                  <button
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`ar-stage-pill ${
                      isCurrent
                        ? 'ar-stage-pill--current'
                        : isPassed
                          ? 'ar-stage-pill--passed'
                          : ''
                    }`}
                    disabled={!canControlSimulation}
                    key={item.id}
                    onClick={() => handleSelectStage(item.id)}
                    type="button"
                  >
                    <span className="ar-stage-pill__topline">
                      <span>{String(item.order).padStart(2, '0')}</span>
                      {isPassed && (
                        <span aria-label="Selesai" className="ar-stage-pill__check">
                          ✓
                        </span>
                      )}
                    </span>
                    <span className="ar-stage-pill__name">
                      {item.shortLabel.replace(/^\d+\.\s*/, '')}
                    </span>
                  </button>
                )
              })}
            </div>

              <h2 className="ar-sim-controls-heading">Kontrol Simulasi</h2>
            <div
              aria-label="Tombol pengendali jalannya simulasi"
              className="ar-playback-controls"
              role="group"
            >
              <button
                className="ar-control ar-control--primary"
                  disabled={!canControlSimulation}
                  onClick={
                    snapshot.playbackState === 'running'
                      ? handlePauseSimulation
                      : snapshot.playbackState === 'paused'
                        ? handleResumeSimulation
                        : snapshot.playbackState === 'complete'
                          ? handleRestartSimulation
                          : handleStartSimulation
                  }
                type="button"
              >
                  {snapshot.playbackState === 'running'
                    ? 'Jeda'
                    : snapshot.playbackState === 'paused'
                      ? 'Lanjutkan'
                      : snapshot.playbackState === 'complete'
                        ? 'Ulangi Simulasi'
                        : 'Mulai Simulasi'}
              </button>
              <button
                className="ar-control"
                disabled={!canControlSimulation || snapshot.stageIndex === 0}
                onClick={handlePreviousStage}
                type="button"
              >
                Tahap Sebelumnya
              </button>
              <button
                className="ar-control"
                disabled={
                  !canControlSimulation ||
                  snapshot.stageIndex >= GEOLOGICAL_STAGES.length - 1
                }
                onClick={handleNextStage}
                type="button"
              >
                Tahap Berikutnya
              </button>
              {snapshot.playbackState !== 'complete' && (
                <button
                  className="ar-control"
                  disabled={
                    !canControlSimulation ||
                    (snapshot.playbackState === 'idle' &&
                      snapshot.stageIndex === 0)
                  }
                  onClick={handleRestartSimulation}
                  type="button"
                >
                  Ulangi Simulasi
                </button>
              )}
            </div>

            <div className="ar-duration-bar">
              <div className="ar-duration-bar__heading">
                <h3>Kecepatan &amp; durasi</h3>
                <span>
                  {snapshot.stageElapsedSeconds.toFixed(1)} /{' '}
                  {snapshot.stageDurationSeconds.toFixed(1)} dtk
                </span>
              </div>
              <div className="ar-duration-bar__presets" role="group" aria-label="Preset durasi tahapan">
                {DURATION_PRESETS.map((preset) => (
                  <button
                    aria-pressed={
                      Math.abs(snapshot.durationMultiplier - preset.value) < 0.05
                    }
                    className="ar-duration-chip"
                    key={preset.label}
                    onClick={() => handleDurationChange(preset.value)}
                    type="button"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <label className="ar-duration-slider">
                <span className="sr-only">Pengatur skala durasi tahapan</span>
                <input
                  aria-label="Skala durasi tahapan"
                  max={2.0}
                  min={0.5}
                  onChange={(e) => handleDurationChange(Number(e.target.value))}
                  step={0.1}
                  type="range"
                  value={snapshot.durationMultiplier}
                />
              </label>
            </div>

            {renderStageCard('ar-stage-card')}
          </div>
        </section>

        {displayMode === 'ar' && (
          <aside aria-labelledby="target-title" className="ar-target-card">
            <div className="ar-target-card__heading">
              <div>
                <p className="ar-target-card__eyebrow">TARGET KAMERA AR</p>
                <h2 id="target-title">Pindai Kartu Target</h2>
              </div>
              <span className="ar-target-card__target-mark" aria-hidden="true">
                ⌖
              </span>
            </div>
            <a
              className="ar-target-card__preview-link"
              download="volcano-explorer-target.svg"
              href="/assets/markers/volcano-target.svg"
            >
              <img
                alt="Kartu target Volcano Explorer berwarna hitam, krem, dan oranye untuk image tracking"
                className="ar-target-card__preview"
                src="/assets/markers/volcano-target.svg"
              />
              <span className="ar-target-card__download">
                Kartu target AR ↗
              </span>
            </a>
            <ol className="ar-target-card__instructions">
              <li>
                Buka target pada layar perangkat lain atau cetak dengan jelas
                agar seluruh pola terlihat.
              </li>
              <li>
                Letakkan kartu pada permukaan datar dengan pencahayaan yang
                cukup.
              </li>
              <li>
                Tekan <strong>Mulai kamera</strong>, arahkan ke kartu, lalu tekan{' '}
                <strong>Mulai Simulasi</strong> untuk mengamati proses dari
                pembentukan magma hingga erupsi.
              </li>
            </ol>
            <p className="ar-target-card__note">
              Pastikan seluruh kartu terlihat di dalam kamera. Jika tidak
              menggunakan kamera, pilih tab{' '}
              <strong>Eksplorasi 3D Interaktif</strong> di atas viewport.
            </p>
          </aside>
        )}
      </div>
    </section>
  )
}
