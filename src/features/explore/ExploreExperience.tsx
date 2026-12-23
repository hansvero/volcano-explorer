import { useEffect, useRef, useState } from 'react'
import {
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import {
  EXPLORE_COMPONENTS,
  getExploreComponent,
  type ExploreComponentId,
} from '../../data/exploreComponents'
import { VolcanoArScene } from '../ar/volcanoArScene'
import {
  configureVolcanoPreviewLighting,
  configureVolcanoRenderer,
} from '../ar/volcanoRendering'
import {
  calculateFloatingCalloutLayout,
  isFocusComplete,
  lerpFocus,
} from './exploreFocus'
import './ExploreExperience.css'

const MODEL_PATH = '/assets/models/volcano-cutaway.glb'
const INITIAL_CAMERA = new Vector3(0.42, 0.32, 1.42)
const INITIAL_TARGET = new Vector3(0, 0.12, 0)

export function ExploreExperience() {
  const viewportRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pinRefs = useRef<Array<HTMLButtonElement | null>>([])
  const calloutRef = useRef<HTMLElement>(null)
  const leaderSvgRef = useRef<SVGSVGElement>(null)
  const leaderLineRef = useRef<SVGLineElement>(null)
  const calloutVisibleRef = useRef(false)
  const sceneRef = useRef<VolcanoArScene | null>(null)
  const activeIdRef = useRef<ExploreComponentId>('crater')
  const focusActiveRef = useRef(false)
  const focusCameraRef = useRef(INITIAL_CAMERA.clone())
  const focusTargetRef = useRef(INITIAL_TARGET.clone())

  const [activeId, setActiveId] = useState<ExploreComponentId>('crater')
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [calloutVisible, setCalloutVisible] = useState(false)

  useEffect(() => {
    activeIdRef.current = activeId
    pinRefs.current.forEach((pin, index) => {
      pin?.classList.toggle(
        'explore-hotspot--active',
        EXPLORE_COMPONENTS[index].id === activeId,
      )
    })
  }, [activeId])

  useEffect(() => {
    const canvas = canvasRef.current
    const viewport = viewportRef.current
    if (!canvas || !viewport) return

    let active = true
    let renderer: WebGLRenderer | null = null
    let controls: OrbitControls | null = null
    let resizeObserver: ResizeObserver | null = null
    let volcanoScene: VolcanoArScene | null = null

    void (async () => {
      try {
        const gltf = await new GLTFLoader().loadAsync(MODEL_PATH)
        if (!active) {
          gltf.scene.traverse((object) => object.clear())
          return
        }

        volcanoScene = new VolcanoArScene(gltf.scene)
        volcanoScene.setExplorationMode(true)
        sceneRef.current = volcanoScene

        const scene = new Scene()
        configureVolcanoPreviewLighting(scene)
        scene.add(volcanoScene.root)

        const camera = new PerspectiveCamera(38, 1, 0.02, 40)
        camera.position.copy(INITIAL_CAMERA)

        renderer = new WebGLRenderer({ canvas, antialias: true })
        configureVolcanoRenderer(renderer)

        controls = new OrbitControls(camera, canvas)
        controls.enableDamping = true
        controls.dampingFactor = 0.08
        controls.minDistance = 0.42
        controls.maxDistance = 3.2
        controls.minPolarAngle = Math.PI * 0.18
        controls.maxPolarAngle = Math.PI * 0.82
        controls.target.copy(INITIAL_TARGET)
        controls.update()

        const targetClampMin = new Vector3(-0.36, -0.14, -0.35)
        const targetClampMax = new Vector3(0.36, 0.68, 0.35)
        controls.addEventListener('start', () => {
          focusActiveRef.current = false
        })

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
          resizeObserver.observe(viewport)
        }
        handleResize()

        const worldPositions = EXPLORE_COMPONENTS.map((component) =>
          volcanoScene?.getExplorationHotspotWorldPosition(component.position),
        )
        const projected = new Vector3()
        let previousTime: number | null = null
        renderer.setAnimationLoop((time) => {
          const orbitControls = controls
          if (!orbitControls) return
          const delta =
            previousTime === null
              ? 0
              : Math.min(Math.max((time - previousTime) / 1000, 0), 0.05)
          previousTime = time
          volcanoScene?.update(delta)

          if (focusActiveRef.current) {
            camera.position.copy(
              lerpFocus(camera.position, focusCameraRef.current, 0.075),
            )
            orbitControls.target.copy(
              lerpFocus(orbitControls.target, focusTargetRef.current, 0.075),
            )
            if (
              isFocusComplete(camera.position, focusCameraRef.current, 0.006) &&
              isFocusComplete(orbitControls.target, focusTargetRef.current, 0.006)
            ) {
              focusActiveRef.current = false
            }
          }

          orbitControls.target.clamp(targetClampMin, targetClampMax)
          orbitControls.update()

          const width = canvas.clientWidth
          const height = canvas.clientHeight
          EXPLORE_COMPONENTS.forEach((component, index) => {
            const pin = pinRefs.current[index]
            const world = worldPositions[index]
            if (!pin || !world) return
            projected.copy(world).project(camera)
            const visible =
              projected.z > -1 &&
              projected.z < 1 &&
              projected.x >= -1.08 &&
              projected.x <= 1.08 &&
              projected.y >= -1.08 &&
              projected.y <= 1.08
            const x = (projected.x * 0.5 + 0.5) * width
            const y = (-projected.y * 0.5 + 0.5) * height
            pin.style.opacity = visible ? '1' : '0'
            pin.style.pointerEvents = visible ? 'auto' : 'none'
            pin.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
            pin.setAttribute(
              'aria-label',
              `Komponen ${component.number}: ${component.name}`,
            )
          })

          const activeIndex = EXPLORE_COMPONENTS.findIndex(
            (component) => component.id === activeIdRef.current,
          )
          const activeWorld = worldPositions[activeIndex]
          const activePin = pinRefs.current[activeIndex]
          const callout = calloutRef.current
          const leaderSvg = leaderSvgRef.current
          const leaderLine = leaderLineRef.current
          if (activeWorld && activePin && callout && leaderSvg && leaderLine) {
            projected.copy(activeWorld).project(camera)
            const activeVisible =
              projected.z > -1 &&
              projected.z < 1 &&
              projected.x >= -1.08 &&
              projected.x <= 1.08 &&
              projected.y >= -1.08 &&
              projected.y <= 1.08
            const pinX = (projected.x * 0.5 + 0.5) * width
            const pinY = (-projected.y * 0.5 + 0.5) * height
            const open = calloutVisibleRef.current && activeVisible
            callout.style.opacity = open ? '' : '0'
            callout.style.pointerEvents = open ? 'auto' : 'none'
            callout.setAttribute('aria-hidden', open ? 'false' : 'true')
            leaderSvg.style.opacity = open ? '1' : '0'

            if (open) {
              const layout = calculateFloatingCalloutLayout(
                pinX,
                pinY,
                callout.offsetWidth,
                callout.offsetHeight,
                width,
                height,
              )
              callout.style.left = `${layout.cardLeft}px`
              callout.style.top = `${layout.cardTop}px`
              leaderLine.setAttribute('x1', `${pinX}`)
              leaderLine.setAttribute('y1', `${pinY}`)
              leaderLine.setAttribute('x2', `${layout.lineEndX}`)
              leaderLine.setAttribute('y2', `${layout.lineEndY}`)
            }
          }

          renderer?.render(scene, camera)
        })
        setLoading(false)
      } catch (error) {
        if (!active) return
        setLoading(false)
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Model penampang gunung berapi gagal dimuat.',
        )
      }
    })()

    return () => {
      active = false
      resizeObserver?.disconnect()
      controls?.dispose()
      renderer?.setAnimationLoop(null)
      renderer?.dispose()
      volcanoScene?.dispose()
      sceneRef.current = null
    }
  }, [])

  function selectComponent(id: ExploreComponentId) {
    activeIdRef.current = id
    setActiveId(id)
    calloutVisibleRef.current = true
    setCalloutVisible(true)
    const component = getExploreComponent(id)
    const scene = sceneRef.current
    if (!scene) return

    const target = scene.getExplorationHotspotWorldPosition(component.position)
    const cameraTarget = target.clone()
    cameraTarget.x += component.cameraOffset[0]
    cameraTarget.y += component.cameraOffset[1]
    cameraTarget.z += component.cameraOffset[2]
    focusTargetRef.current.copy(target)
    focusCameraRef.current.copy(cameraTarget)
    focusActiveRef.current = true
  }

  function resetView() {
    calloutVisibleRef.current = false
    setCalloutVisible(false)
    focusTargetRef.current.copy(INITIAL_TARGET)
    focusCameraRef.current.copy(INITIAL_CAMERA)
    focusActiveRef.current = true
  }

  function closeCallout() {
    calloutVisibleRef.current = false
    setCalloutVisible(false)
  }

  function selectRelative(direction: number) {
    const index = EXPLORE_COMPONENTS.findIndex(
      (component) => component.id === activeId,
    )
    const next = (index + direction + EXPLORE_COMPONENTS.length) %
      EXPLORE_COMPONENTS.length
    selectComponent(EXPLORE_COMPONENTS[next].id)
  }

  const activeComponent = getExploreComponent(activeId)

  return (
    <section aria-labelledby="explore-title" className="explore-page">
      <div className="explore-page__intro">
        <p className="eyebrow">
          <span className="eyebrow__line" />
          ANATOMI GUNUNG BERAPI <span className="eyebrow__separator">/</span>{' '}
          EKSPLORASI 3D
        </p>
        <h1 id="explore-title">Eksplorasi Struktur Gunung Berapi</h1>
        <p>
          Putar, zoom, dan pilih enam komponen untuk mempelajari hubungan
          antara kawah, pipa kepundan, lapisan batuan, dapur magma, dan zona
          subduksi dalam kondisi tenang.
        </p>
      </div>

      <div className="explore-workspace">
        <section aria-label="Viewer 3D anatomi gunung berapi" className="explore-viewer">
          <div className="explore-viewer__viewport" ref={viewportRef}>
            <canvas
              aria-label="Model 3D penampang gunung berapi"
              className="explore-viewer__canvas"
              ref={canvasRef}
            />
            {EXPLORE_COMPONENTS.map((component, index) => (
              <button
                aria-pressed={activeId === component.id}
                className={`explore-hotspot ${
                  activeId === component.id ? 'explore-hotspot--active' : ''
                }`}
                key={component.id}
                onClick={() => selectComponent(component.id)}
                ref={(element) => {
                  pinRefs.current[index] = element
                }}
                type="button"
              >
                <span>{component.number}</span>
              </button>
            ))}
            <svg
              aria-hidden="true"
              className="explore-leader-svg"
              ref={leaderSvgRef}
            >
              <line
                className="explore-leader-line"
                ref={leaderLineRef}
                x1="0"
                x2="0"
                y1="0"
                y2="0"
              />
            </svg>
            <article
              aria-hidden={!calloutVisible}
              className={`explore-callout ${
                calloutVisible ? 'explore-callout--visible' : ''
              }`}
              ref={calloutRef}
            >
              <button
                aria-label="Tutup kartu penjelasan"
                className="explore-callout__close"
                onClick={closeCallout}
                type="button"
              >
                ×
              </button>
              <h2>{activeComponent.name}</h2>
              <span>{activeComponent.geologicalTerm}</span>
              <p>{activeComponent.description}</p>
              <div className="explore-sources">
                <span className="explore-sources__label">Sumber</span>
                <ul>
                  {activeComponent.references.map((reference) => (
                    <li key={reference.url}>
                      <a
                        href={reference.url}
                        rel="noreferrer"
                        target="_blank"
                      >
                        {reference.institution} — {reference.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
            {loading && (
              <div className="explore-viewer__state" role="status">
                Memuat model penampang gunung berapi…
              </div>
            )}
            {errorMessage && (
              <div className="explore-viewer__state explore-viewer__state--error" role="alert">
                {errorMessage}
              </div>
            )}
            <button
              className="explore-reset"
              onClick={resetView}
              type="button"
            >
              Reset / Lihat Keseluruhan
            </button>
          </div>
          <p className="explore-viewer__hint">
            Geser untuk memutar · Scroll/pinch untuk zoom · Pilih pin untuk fokus
          </p>
        </section>

        <aside className="explore-sidebar">
          <nav aria-label="Daftar komponen anatomi" className="explore-component-list">
            {EXPLORE_COMPONENTS.map((component) => (
              <button
                aria-current={activeId === component.id ? 'step' : undefined}
                className={activeId === component.id ? 'is-active' : ''}
                key={component.id}
                onClick={() => selectComponent(component.id)}
                type="button"
              >
                <span>{component.number}</span>
                <strong>{component.name}</strong>
              </button>
            ))}
          </nav>

          <article aria-live="polite" className="explore-info-card">
            <div className="explore-info-card__number">
              {activeComponent.number}
            </div>
            <p>Komponen {activeComponent.number} dari 6</p>
            <h2>{activeComponent.name}</h2>
            <span>{activeComponent.geologicalTerm}</span>
            <p className="explore-info-card__description">
              {activeComponent.description}
            </p>
            <div className="explore-sources">
              <span className="explore-sources__label">Sumber</span>
              <ul>
                {activeComponent.references.map((reference) => (
                  <li key={reference.url}>
                    <a
                      href={reference.url}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {reference.institution} — {reference.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="explore-info-card__fact">
              <strong>FAKTA GEOLOGI</strong>
              <p>{activeComponent.fact}</p>
            </div>
            <div className="explore-info-card__nav">
              <button onClick={() => selectRelative(-1)} type="button">
                ← Komponen Sebelumnya
              </button>
              <button onClick={() => selectRelative(1)} type="button">
                Komponen Berikutnya →
              </button>
            </div>
          </article>
        </aside>
      </div>
    </section>
  )
}
