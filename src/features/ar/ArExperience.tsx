import { useEffect, useRef, useState } from 'react'
import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type {
  ArAnchor,
  MindARThreeInstance,
} from 'mind-ar/dist/mindar-image-three.prod.js'
import {
  GEOLOGICAL_STAGES,
  GeologicalSimulationController,
  type GeologicalSimulationSnapshot,
  type GeologicalStageId,
  getStageDefinition,
  type SimulationPlaybackState,
} from './geologicalSimulation'
import { VolcanoAudioManager } from './VolcanoAudioManager'
import { VolcanoArScene } from './volcanoArScene'
import { createCardMount } from './arPlacement'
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

type PreviewCameraPreset = 'overall' | 'subduction' | 'chamber' | 'eruption'

const statusDetails: Record<ArStatus, { label: string; tone: string }> = {
  idle: { label: 'Kamera belum dimulai', tone: 'neutral' },
  'loading-model': { label: 'Memuat model GLB Meshy AI…', tone: 'loading' },
  requesting: { label: 'Meminta izin kamera…', tone: 'loading' },
  'camera-active': { label: 'Kamera aktif', tone: 'live' },
  searching: { label: 'Mencari kartu target…', tone: 'live' },
  detected: { label: 'Target terdeteksi — siap disimulasikan', tone: 'found' },
  'not-found': { label: 'Target tidak ditemukan', tone: 'warning' },
  denied: { label: 'Izin kamera ditolak', tone: 'warning' },
  'model-error': { label: 'Model GLB gagal dimuat', tone: 'error' },
  unsupported: { label: 'Perangkat atau browser tidak didukung', tone: 'warning' },
  error: { label: 'WebAR tidak dapat dimulai', tone: 'error' },
}

const modelPath = '/assets/models/volcano-meshy-cutaway.glb'
const targetPath = '/assets/markers/volcano.mind'

const playbackStatusLabels: Record<SimulationPlaybackState, string> = {
  idle: 'Siap dimulai (manual)',
  running: 'Simulasi berjalan',
  paused: 'Simulasi dijeda',
  complete: ' Seluruh tahapan selesai',
}

const DURATION_PRESETS: ReadonlyArray<{ label: string; value: number }> = [
  { label: 'Cepat (0,6×)', value: 0.6 },
  { label: 'Standar (1,0×)', value: 1.0 },
  { label: 'Detail (1,5×)', value: 1.5 },
]

const PREVIEW_CAMERA_PRESETS: Record<
  PreviewCameraPreset,
  { label: string; position: [number, number, number]; target: [number, number, number] }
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

function getErrorName(error: unknown) {
  if (error instanceof DOMException) return error.name
  if (error instanceof Error) return error.name
  return ''
}

function configureRendererColorAndTone(renderer: WebGLRenderer) {
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.14
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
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
  const cameraStartedRef = useRef(false)
  const attemptRef = useRef(0)
  const noTargetTimerRef = useRef<number | null>(null)
  const lastUiSyncRef = useRef(0)
  const audioManagerRef = useRef<VolcanoAudioManager | null>(null)
  if (!audioManagerRef.current) {
    audioManagerRef.current = new VolcanoAudioManager()
  }

  const [displayMode, setDisplayMode] = useState<ExperienceDisplayMode>('ar')
  const [status, setStatus] = useState<ArStatus>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [previewReady, setPreviewReady] = useState(false)
  const [cameraPreset, setCameraPreset] = useState<PreviewCameraPreset>('overall')
  const [audioMuted, setAudioMuted] = useState(false)
  const [showArInfo, setShowArInfo] = useState(true)
  const [snapshot, setSnapshot] = useState<GeologicalSimulationSnapshot>(() =>
    new GeologicalSimulationController().getSnapshot(),
  )

  function syncSnapshot(next: GeologicalSimulationSnapshot) {
    setSnapshot(next)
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
    if (simulation) {
      syncSnapshot(simulation.pause())
    }
    audioManagerRef.current?.pause()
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
      runtimeRef.current = null
      cameraStartedRef.current = false
    },
    [],
  )

  useEffect(() => {
    if (snapshot.playbackState === 'running') {
      void audioManagerRef.current?.playStage(snapshot.stage)
    } else if (snapshot.playbackState === 'complete') {
      audioManagerRef.current?.complete()
    }
  }, [snapshot.playbackState, snapshot.stage])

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
    let resizeObserver: ResizeObserver | null = null
    const currentAttempt = attemptRef.current + 1
    attemptRef.current = currentAttempt
    setErrorMessage('')

    void (async () => {
      try {
        const arScene = await ensureArSceneLoaded(currentAttempt)
        if (!active || !arScene || !previewCanvasRef.current) return

        const previewScene = new Scene()
        previewScene.background = new Color('#131211')

        const hemi = new HemisphereLight(0xffeedb, 0x362c25, 2.15)
        const keyLight = new DirectionalLight(0xfff1dc, 3.1)
        keyLight.position.set(1.6, 2.8, 3.2)
        const rimLight = new DirectionalLight(0x88a4c8, 1.05)
        rimLight.position.set(-2.4, 1.4, -2.2)
        previewScene.add(hemi, keyLight, rimLight)

        const simulationRoot = arScene.getSimulationRoot()
        simulationRoot.removeFromParent()
        previewScene.add(simulationRoot)

        const camera = new PerspectiveCamera(38, 1, 0.02, 40)
        const preset = PREVIEW_CAMERA_PRESETS[cameraPreset]
        camera.position.set(...preset.position)

        renderer = new WebGLRenderer({ canvas, antialias: true })
        configureRendererColorAndTone(renderer)

        controls = new OrbitControls(camera, canvas)
        controls.enableDamping = true
        controls.dampingFactor = 0.08
        controls.minDistance = 0.32
        controls.maxDistance = 4.2
        controls.target.set(...preset.target)
        controls.update()

        previewCameraRef.current = camera
        previewControlsRef.current = controls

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

        setStatus('idle')
        setPreviewReady(true)

        let prevTime: number | null = null
        renderer.setAnimationLoop((time) => {
          const delta =
            prevTime === null
              ? 0
              : Math.min(Math.max((time - prevTime) / 1000, 0), 0.05)
          prevTime = time
          const nextSnap = arScene.update(delta)
          if (
            time - lastUiSyncRef.current > 90 ||
            nextSnap.playbackState !== arScene.simulationState
          ) {
            lastUiSyncRef.current = time
            syncSnapshot(nextSnap)
          }
          controls?.update()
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
      resizeObserver?.disconnect()
      controls?.dispose()
      if (renderer) {
        renderer.setAnimationLoop(null)
        renderer.dispose()
      }
      previewCameraRef.current = null
      previewControlsRef.current = null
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
          configureRendererColorAndTone(runtime.renderer)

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
            if (simulation) {
              syncSnapshot(simulation.pause())
            }
            audioManagerRef.current?.pause()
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
        runtime.renderer.setAnimationLoop((time) => {
          const delta =
            previousFrameTime === null
              ? 0
              : Math.min(Math.max((time - previousFrameTime) / 1000, 0), 0.05)
          previousFrameTime = time
          const simulation = arSceneRef.current
          if (simulation) {
            const nextSnap = simulation.update(delta)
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
      syncSnapshot(arSceneRef.current.pause())
    }
    setDisplayMode(nextMode)
  }

  // Simulation control handlers
  function handleStartSimulation() {
    void audioManagerRef.current?.unlock()
    const sim = arSceneRef.current
    if (sim) {
      const next = sim.start()
      syncSnapshot(next)
      void audioManagerRef.current?.start(next.stage)
    }
  }

  function handlePauseSimulation() {
    audioManagerRef.current?.pause()
    const sim = arSceneRef.current
    if (sim) syncSnapshot(sim.pause())
  }

  function handleResumeSimulation() {
    void audioManagerRef.current?.unlock()
    const sim = arSceneRef.current
    if (sim) {
      const next = sim.resume()
      syncSnapshot(next)
      audioManagerRef.current?.resume()
    }
  }

  function handlePreviousStage() {
    void audioManagerRef.current?.unlock()
    const sim = arSceneRef.current
    if (sim) {
      const next = sim.previousStage()
      syncSnapshot(next)
      void audioManagerRef.current?.selectStage(next.stage)
    }
  }

  function handleNextStage() {
    void audioManagerRef.current?.unlock()
    const sim = arSceneRef.current
    if (sim) {
      const next = sim.nextStage()
      syncSnapshot(next)
      void audioManagerRef.current?.selectStage(next.stage)
    }
  }

  function handleRestartSimulation() {
    const sim = arSceneRef.current
    if (sim) {
      const next = sim.reset()
      syncSnapshot(next)
      audioManagerRef.current?.stop()
    }
  }

  function handleSelectStage(stageId: GeologicalStageId) {
    void audioManagerRef.current?.unlock()
    const sim = arSceneRef.current
    if (sim) {
      const next = sim.goToStage(stageId)
      syncSnapshot(next)
      void audioManagerRef.current?.selectStage(next.stage)
      if (displayMode === 'preview3d') {
        if (stageId === 'PEMBENTUKAN_MAGMA' || stageId === 'PERGERAKAN_MAGMA') {
          applyPreviewCameraPreset('subduction')
        } else if (
          stageId === 'AKUMULASI_MAGMA' ||
          stageId === 'PENINGKATAN_TEKANAN'
        ) {
          applyPreviewCameraPreset('chamber')
        } else if (stageId === 'ERUPSI') {
          applyPreviewCameraPreset('eruption')
        } else {
          applyPreviewCameraPreset('overall')
        }
      }

    }
  }

  function handleToggleAudio() {
    void audioManagerRef.current?.unlock()
    const muted = audioManagerRef.current?.toggleMute() ?? false
    setAudioMuted(muted)
  }

  function handleDurationChange(multiplier: number) {
    const sim = arSceneRef.current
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
    displayMode === 'preview3d' ? previewReady : isTargetDetected
  const currentStatus = statusDetails[status]
  const activeStageDef = getStageDefinition(snapshot.stage)
  const stagePercent = Math.round(snapshot.stageProgress * 100)
  const overallPercent = Math.round(snapshot.overallProgress * 100)

  return (
    <section aria-labelledby="ar-title" className="ar-page">
      <div className="ar-page__intro">
        <p className="eyebrow">
          <span className="eyebrow__line" />
          WEBAR GEOLOGI <span className="eyebrow__separator">/</span>{' '}
          PEMBENTUKAN MAGMA HINGGA ERUPSI
        </p>
        <h1 id="ar-title">Volcano Explorer AR</h1>
        <p>
          Amati rangkaian proses geologi gunung berapi secara berurutan dari
          pembentukan magma di bawah permukaan, kenaikan dan akumulasi di dapur
          magma, pembentukan gelembung gas, peningkatan aktivitas vulkanik,
          hingga erupsi. Simulasi dimulai secara manual agar setiap hubungan
          sebab-akibat dapat dipelajari dengan jelas.
        </p>
      </div>

      <div className="ar-workspace">
        <section aria-label="Area visualisasi dan pengendali simulasi" className="ar-scanner">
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
              Pratinjau Penampang 3D (Non-AR)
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
                aria-label={audioMuted ? 'Aktifkan audio' : 'Bisukan audio'}
                aria-pressed={audioMuted}
                className="ar-audio-toggle"
                onClick={handleToggleAudio}
                title={audioMuted ? 'Aktifkan audio' : 'Bisukan audio'}
                type="button"
              >
                <span aria-hidden="true">{audioMuted ? '🔇' : '🔊'}</span>
              </button>

              {!isCameraRunning && (
                <div className="ar-scanner__idle">
                  <span aria-hidden="true" className="ar-scanner__reticle">
                    <i />
                  </span>
                  <span>
                    {isBusy
                      ? 'Memuat model penampang 3D & menyiapkan kamera…'
                      : 'Tekan Mulai kamera lalu arahkan ke kartu target ekspedisi'}
                  </span>
                </div>
              )}
              {isCameraRunning && status !== 'detected' && (
                <div className="ar-scanner__hint">
                  <span aria-hidden="true" />
                  Arahkan kamera ke kartu target untuk menambatkan model gunung
                </div>
              )}
              {isTargetDetected && (
                <div className="ar-overlay-card">
                  {showArInfo && (
                    <div className="ar-overlay-card__text" aria-live="polite">
                      <strong>{activeStageDef.title}</strong>
                      <p>{activeStageDef.causeText}</p>
                      <small>Amati: {activeStageDef.visualIndicators[0]}</small>
                    </div>
                  )}
                  <div className="ar-overlay-card__actions">
                    <button
                      className="ar-control ar-control--primary"
                      onClick={
                        snapshot.playbackState === 'running'
                          ? handlePauseSimulation
                          : snapshot.playbackState === 'paused'
                            ? handleResumeSimulation
                            : handleStartSimulation
                      }
                      type="button"
                    >
                      {snapshot.playbackState === 'running'
                        ? 'Jeda'
                        : snapshot.playbackState === 'paused'
                          ? 'Lanjutkan'
                          : 'Mulai Simulasi'}
                    </button>
                    <button
                      aria-expanded={showArInfo}
                      className="ar-control"
                      onClick={() => setShowArInfo((value) => !value)}
                      type="button"
                    >
                      {showArInfo ? 'Sembunyikan info' : 'Tampilkan info'}
                    </button>
                  </div>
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
                aria-label={audioMuted ? 'Aktifkan audio' : 'Bisukan audio'}
                aria-pressed={audioMuted}
                className="ar-audio-toggle"
                onClick={handleToggleAudio}
                title={audioMuted ? 'Aktifkan audio' : 'Bisukan audio'}
                type="button"
              >
                <span aria-hidden="true">{audioMuted ? '🔇' : '🔊'}</span>
              </button>
              {!previewReady && status !== 'model-error' && (
                <div className="ar-scanner__idle">
                  <span aria-hidden="true" className="ar-scanner__reticle">
                    <i />
                  </span>
                  <span>Memuat model penampang gunung berapi Meshy AI…</span>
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

          {displayMode === 'ar' ? (
            <div className="ar-status-row">
              <div className="ar-status" aria-live="polite" role="status">
                <span className={`ar-status__dot ar-status__dot--${currentStatus.tone}`} />
                <span>{currentStatus.label}</span>
              </div>
              <div className="ar-controls">
                <button
                  className="ar-control ar-control--primary"
                  disabled={isCameraRunning || isBusy}
                  onClick={() => void startCamera()}
                  type="button"
                >
                  {isBusy ? 'Menyiapkan kamera…' : 'Mulai kamera'}
                </button>
                <button
                  className="ar-control"
                  disabled={!isBusy && !isCameraRunning}
                  onClick={stopCamera}
                  type="button"
                >
                  Hentikan kamera
                </button>
                <button
                  className="ar-control"
                  disabled={!isCameraRunning}
                  onClick={() => void resetCameraView()}
                  type="button"
                >
                  Reset kamera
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

          {errorMessage && (
            <p className="ar-scanner__error" role="alert">
              {errorMessage}
            </p>
          )}

          {/* CENTRAL 7-STAGE SIMULATION CONTROLLER */}
          <div className="ar-interaction-panel">
            <div className="ar-sim-header">
              <div>
                <p className="ar-interaction-panel__eyebrow">
                  PENGENDALI SIMULASI GEOLOGI · 7 TAHAP
                </p>
                <p className="ar-sim-header__status" aria-live="polite">
                  Status: <strong>{playbackStatusLabels[snapshot.playbackState]}</strong>
                  {!canControlSimulation && displayMode === 'ar' && (
                    <span> — Pindai kartu target terlebih dahulu untuk mengaktifkan tombol.</span>
                  )}
                </p>
              </div>
              <div className="ar-sim-progress-numbers" aria-label="Persentase progres">
                <span>Tahap: {stagePercent}%</span>
                <span>Total: {overallPercent}%</span>
              </div>
            </div>

            {/* Stage progress bar */}
            <div
              aria-label={`Progres ${activeStageDef.title}`}
              aria-valuemax={100}
              aria-valuemin={0}
              aria-valuenow={stagePercent}
              className="ar-progress-track"
              role="progressbar"
            >
              <div
                className="ar-progress-track__fill"
                style={{ width: `${Math.max(4, stagePercent)}%` }}
              />
            </div>

            {/* 7-stage direct stepper */}
            <div
              aria-label="Daftar tahapan proses geologi"
              className="ar-stage-stepper"
              role="group"
            >
              {GEOLOGICAL_STAGES.map((item, idx) => {
                const isCurrent = item.id === snapshot.stage
                const isPassed = idx < snapshot.stageIndex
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
                    {item.shortLabel}
                  </button>
                )
              })}
            </div>

            {/* Primary playback action buttons required by Section 5 */}
            <div
              aria-label="Tombol pengendali jalannya simulasi"
              className="ar-playback-controls"
              role="group"
            >
              <button
                className="ar-control ar-control--primary"
                disabled={!canControlSimulation || snapshot.playbackState === 'running'}
                onClick={handleStartSimulation}
                type="button"
              >
                Mulai Simulasi
              </button>
              <button
                className="ar-control"
                disabled={!canControlSimulation || snapshot.playbackState !== 'running'}
                onClick={handlePauseSimulation}
                type="button"
              >
                Jeda
              </button>
              <button
                className="ar-control"
                disabled={!canControlSimulation || snapshot.playbackState !== 'paused'}
                onClick={handleResumeSimulation}
                type="button"
              >
                Lanjutkan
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
              <button
                className="ar-control"
                disabled={
                  !canControlSimulation ||
                  (snapshot.playbackState === 'idle' && snapshot.stageIndex === 0)
                }
                onClick={handleRestartSimulation}
                type="button"
              >
                Ulangi Simulasi
              </button>
            </div>

            {/* Adjustable duration control */}
            <div className="ar-duration-bar">
              <div className="ar-duration-bar__label">
                <span>DURASI TAHAP:</span>
                <strong>{snapshot.stageDurationSeconds.toFixed(1)} detik</strong>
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

            {/* Scientific explanation card placed OUTSIDE viewport so it never covers the volcano */}
            <article
              aria-live="polite"
              className="ar-stage-card"
            >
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
              <p className="ar-stage-card__body">
                {activeStageDef.scientificExplanation}
              </p>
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
            </article>
          </div>
        </section>

        <aside aria-labelledby="target-title" className="ar-target-card">
          <div className="ar-target-card__heading">
            <div>
              <p className="ar-target-card__eyebrow">IMAGE TARGET · 01</p>
              <h2 id="target-title">Kartu ekspedisi</h2>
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
            <span className="ar-target-card__download">Unduh kartu target ↗</span>
          </a>
          <ol className="ar-target-card__instructions">
            <li>
              Unduh dan cetak utuh pada lebar 14 cm, atau buka pada layar perangkat lain.
            </li>
            <li>Letakkan datar, terang, dan seluruh gambar terlihat kamera.</li>
            <li>
              Tekan <strong>Mulai kamera</strong>, arahkan ke kartu, lalu tekan{' '}
              <strong>Mulai Simulasi</strong> untuk mengamati proses dari pembentukan magma hingga erupsi.
            </li>
          </ol>
          <p className="ar-target-card__note">
            Target pelacakan buatan proyek ini (`volcano.mind`). Bila perangkat tidak
            memiliki kamera atau kartu cetak, pilih tab{' '}
            <strong>Pratinjau Penampang 3D (Non-AR)</strong> di atas viewport.
          </p>
          <div className="ar-attribution">
            <span>MODEL 3D &amp; ANIMASI PROSEDURAL</span>
            <p>
              Model penampang gunung berapi utama (`Heart of the Volcano`, 2026-12-14)
              dibuat menggunakan <strong>Meshy AI</strong>; geometri GLB asli
              dipertahankan tanpa modifikasi. Penampang lempeng subduksi,
              pelepasan fluida, peleburan sebagian mantel, aliran magma,
              gelembung gas, indikator seismik/deformasi, asap, kolom abu,
              lontaran pijar, dan aliran lava dibangun secara prosedural dengan{' '}
              <strong>Three.js 0.160.0 (MIT)</strong> dan{' '}
              <strong>MindAR 1.2.5 (MIT)</strong> sebagai visualisasi edukatif
              (bukan prediksi erupsi).
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}
