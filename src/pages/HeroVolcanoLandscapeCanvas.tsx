import { useEffect, useRef } from 'react'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  DynamicDrawUsage,
  EdgesGeometry,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  Vector3,
  WebGLRenderer,
} from 'three'

const DRIP_COUNT = 30
const ASH_COUNT = 105

function createShapeGeometry(points: Array<[number, number]>): ShapeGeometry {
  const shape = new Shape()
  points.forEach(([x, y], index) => {
    if (index === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  })
  shape.closePath()
  return new ShapeGeometry(shape)
}

function createSoftRadialTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')
  if (!context) return new CanvasTexture(canvas)

  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.42, 'rgba(255,255,255,0.58)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 64, 64)

  const texture = new CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

function createAshMaterial(texture: CanvasTexture): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uMap: { value: texture },
      uOpacity: { value: 0.48 },
    },
    vertexShader: `
      attribute float aSize;
      attribute float aAlpha;
      attribute vec3 aColor;
      varying float vAlpha;
      varying vec3 vColor;
      void main() {
        vAlpha = aAlpha;
        vColor = aColor;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = clamp(aSize * 210.0 / max(0.7, -mvPosition.z), 2.0, 34.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying float vAlpha;
      varying vec3 vColor;
      void main() {
        vec4 texel = texture2D(uMap, gl_PointCoord);
        float alpha = texel.a * vAlpha * uOpacity;
        if (alpha <= 0.004) discard;
        gl_FragColor = vec4(vColor * texel.rgb, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  })
}

export function HeroVolcanoLandscapeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let active = true
    let renderer: WebGLRenderer | null = null
    let resizeObserver: ResizeObserver | null = null
    let frameId = 0
    let ashTexture: CanvasTexture | null = null
    let scene: Scene | null = null

    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
      })
      renderer.setClearColor(0x000000, 0)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))

      const activeScene = new Scene()
      scene = activeScene
      const camera = new OrthographicCamera(-8, 8, 5, -5, 0.1, 30)
      camera.position.z = 10

      const root = new Group()
      activeScene.add(root)

      const gridGeometry = new BufferGeometry()
      const gridPositions: number[] = []
      for (let x = -8; x <= 8; x += 1) {
        gridPositions.push(x, -5, -0.8, x, 5, -0.8)
      }
      for (let y = -5; y <= 5; y += 1) {
        gridPositions.push(-8, y, -0.8, 8, y, -0.8)
      }
      gridGeometry.setAttribute(
        'position',
        new BufferAttribute(new Float32Array(gridPositions), 3),
      )
      const grid = new LineSegments(
        gridGeometry,
        new LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.04,
        }),
      )
      root.add(grid)

      const cornerLineGeometry = new BufferGeometry()
      cornerLineGeometry.setAttribute(
        'position',
        new BufferAttribute(
          new Float32Array([
            -7.7, 4.45, 0.2, -7.7, 3.75, 0.2,
            -7.7, 4.45, 0.2, -7.05, 4.45, 0.2,
            7.7, 4.45, 0.2, 7.7, 3.75, 0.2,
            7.7, 4.45, 0.2, 7.05, 4.45, 0.2,
          ]),
          3,
        ),
      )
      root.add(
        new LineSegments(
          cornerLineGeometry,
          new LineBasicMaterial({
            color: 0xf97316,
            transparent: true,
            opacity: 0.9,
          }),
        ),
      )

      const contourGeometry = new BufferGeometry()
      const contourPositions: number[] = []
      for (let line = 0; line < 6; line += 1) {
        const baseY = 3.7 - line * 0.28
        for (let i = 0; i <= 64; i += 1) {
          const x = -7.6 + (i / 64) * 15.2
          const y =
            baseY +
            Math.sin(i * 0.28 + line * 0.8) * 0.09 +
            Math.sin(i * 0.11) * 0.05
          if (i > 0) {
            const previousX = -7.6 + ((i - 1) / 64) * 15.2
            const previousY =
              baseY +
              Math.sin((i - 1) * 0.28 + line * 0.8) * 0.09 +
              Math.sin((i - 1) * 0.11) * 0.05
            contourPositions.push(previousX, previousY, -0.4, x, y, -0.4)
          }
        }
      }
      contourGeometry.setAttribute(
        'position',
        new BufferAttribute(new Float32Array(contourPositions), 3),
      )
      const contour = new LineSegments(
        contourGeometry,
        new LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.11,
        }),
      )
      root.add(contour)

      const backShape = createShapeGeometry([
        [-7.8, -3.2],
        [-5.9, -1.4],
        [-4.6, -1.7],
        [-3.2, -0.55],
        [-1.7, -1.25],
        [-0.2, -0.72],
        [1.6, -1.55],
        [3.4, -0.85],
        [5.2, -1.7],
        [7.8, -3.2],
      ])
      const backMountain = new Mesh(
        backShape,
        new MeshBasicMaterial({
          color: 0x1d1b19,
          transparent: true,
          opacity: 0.98,
        }),
      )
      backMountain.position.z = -0.18
      root.add(backMountain)
      const backOutline = new LineSegments(
        new EdgesGeometry(backShape),
        new LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.08,
        }),
      )
      backOutline.position.z = -0.17
      root.add(backOutline)

      const mainShape = createShapeGeometry([
        [-7.8, -3.2],
        [-5.4, -2.05],
        [-3.65, -2.3],
        [-2.18, -1.42],
        [-0.95, -0.6],
        [0.5, 0.92],
        [1.45, 1.42],
        [2.35, 0.78],
        [3.15, -0.45],
        [4.25, -1.02],
        [5.4, -1.78],
        [7.8, -3.2],
      ])
      const mainMountain = new Mesh(
        mainShape,
        new MeshBasicMaterial({
          color: 0x262422,
          transparent: true,
          opacity: 1,
        }),
      )
      mainMountain.position.z = 0
      root.add(mainMountain)
      const mainOutline = new LineSegments(
        new EdgesGeometry(mainShape),
        new LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.12,
        }),
      )
      mainOutline.position.z = 0.01
      root.add(mainOutline)

      const frontShape = createShapeGeometry([
        [-7.8, -3.2],
        [-5.2, -2.62],
        [-3.2, -2.18],
        [-1.15, -1.72],
        [1.05, -1.3],
        [3.12, -1.78],
        [5.25, -2.35],
        [7.8, -3.2],
      ])
      const frontMountain = new Mesh(
        frontShape,
        new MeshBasicMaterial({
          color: 0x302d2a,
          transparent: true,
          opacity: 0.84,
        }),
      )
      frontMountain.position.z = 0.12
      root.add(frontMountain)
      const frontOutline = new LineSegments(
        new EdgesGeometry(frontShape),
        new LineBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.09,
        }),
      )
      frontOutline.position.z = 0.13
      root.add(frontOutline)

      const craterGeometry = createShapeGeometry([
        [0.42, 1.36],
        [0.92, 1.07],
        [1.45, 1.42],
        [2.05, 1.08],
        [2.35, 0.78],
        [1.72, 0.82],
        [1.18, 0.64],
        [0.72, 0.82],
      ])
      const crater = new Mesh(
        craterGeometry,
        new MeshBasicMaterial({
          color: 0xf97316,
          transparent: true,
          opacity: 0.94,
        }),
      )
      crater.position.z = 0.24
      root.add(crater)

      const craterCore = new Mesh(
        createShapeGeometry([
          [0.98, 1.1],
          [1.42, 0.91],
          [1.82, 1.08],
          [1.54, 1.32],
          [1.22, 1.27],
        ]),
        new MeshBasicMaterial({
          color: 0xfb923c,
          transparent: true,
          opacity: 0.96,
        }),
      )
      craterCore.position.z = 0.26
      root.add(craterCore)

      const dripGeometry = new CircleGeometry(0.035, 8)
      const dripMaterial = new MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.92,
        vertexColors: true,
      })
      const drips = new InstancedMesh(
        dripGeometry,
        dripMaterial,
        DRIP_COUNT,
      )
      drips.instanceMatrix.setUsage(DynamicDrawUsage)
      drips.position.z = 0.32
      root.add(drips)

      const dripMatrix = new Matrix4()
      const dripPosition = new Vector3()
      const dripScale = new Vector3()
      const dripQuaternion = new Quaternion()
      const dripColor = new Color()
      const dripSeeds = Array.from({ length: DRIP_COUNT }, (_, index) => ({
        phase: (index * 0.618) % 1,
        speed: 0.08 + (index % 7) * 0.008,
        side: index % 2 === 0 ? 1 : -1,
        offset: (index % 5) * 0.06,
      }))

      ashTexture = createSoftRadialTexture()
      const ashPositions = new Float32Array(ASH_COUNT * 3)
      const ashSizes = new Float32Array(ASH_COUNT)
      const ashAlphas = new Float32Array(ASH_COUNT)
      const ashColors = new Float32Array(ASH_COUNT * 3)
      const ashSeeds = Array.from({ length: ASH_COUNT }, (_, index) => ({
        phase: (index * 0.61803398875) % 1,
        speed: 0.045 + (index % 11) * 0.002,
        drift: (index % 9) - 4,
        offset: (index % 13) * 0.012,
      }))
      const ashGeometry = new BufferGeometry()
      ashGeometry.setAttribute(
        'position',
        new BufferAttribute(ashPositions, 3).setUsage(DynamicDrawUsage),
      )
      ashGeometry.setAttribute(
        'aSize',
        new BufferAttribute(ashSizes, 1).setUsage(DynamicDrawUsage),
      )
      ashGeometry.setAttribute(
        'aAlpha',
        new BufferAttribute(ashAlphas, 1).setUsage(DynamicDrawUsage),
      )
      ashGeometry.setAttribute(
        'aColor',
        new BufferAttribute(ashColors, 3).setUsage(DynamicDrawUsage),
      )
      const ash = new Points(ashGeometry, createAshMaterial(ashTexture))
      ash.position.z = 0.34
      root.add(ash)

      const resize = () => {
        const width = canvas.clientWidth
        const height = canvas.clientHeight
        if (!renderer || width <= 0 || height <= 0) return
        renderer.setSize(width, height, false)
        const aspect = width / height
        const halfHeight = 5
        camera.left = -halfHeight * aspect
        camera.right = halfHeight * aspect
        camera.top = halfHeight
        camera.bottom = -halfHeight
        camera.updateProjectionMatrix()
      }
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(resize)
        resizeObserver.observe(canvas)
      }
      resize()

      const clockStart = performance.now()
      const animate = (now: number) => {
        if (!active || !renderer) return
        const elapsed = (now - clockStart) / 1000
        const pulse = 0.94 + Math.sin(elapsed * 2.6) * 0.06
        crater.scale.setScalar(pulse)
        craterCore.scale.setScalar(0.92 + Math.sin(elapsed * 3.1) * 0.08)

        for (let i = 0; i < DRIP_COUNT; i += 1) {
          const seed = dripSeeds[i]
          const cycle = (elapsed * seed.speed + seed.phase) % 1
          const startX = 1.42 + seed.offset * seed.side
          const y = 1.02 - cycle * 2.65
          const x =
            startX +
            seed.side * cycle * (0.42 + cycle * 0.52) +
            Math.sin(cycle * 8 + seed.phase * 10) * 0.035
          const fade = cycle < 0.78 ? 1 : (1 - cycle) / 0.22
          dripColor.setHSL(
            0.11 - cycle * 0.075,
            1,
            0.64 - cycle * 0.28,
          )
          drips.setColorAt(i, dripColor)
          dripPosition.set(x, y, 0.34)
          dripScale.set(
            (0.55 + cycle * 0.65) * fade,
            (0.85 + cycle * 0.85) * fade,
            1,
          )
          dripMatrix.compose(dripPosition, dripQuaternion, dripScale)
          drips.setMatrixAt(i, dripMatrix)
        }
        drips.instanceMatrix.needsUpdate = true
        if (drips.instanceColor) {
          drips.instanceColor.needsUpdate = true
        }

        for (let i = 0; i < ASH_COUNT; i += 1) {
          const seed = ashSeeds[i]
          const cycle = (elapsed * seed.speed + seed.phase) % 1
          const idx = i * 3
          const rise = cycle * 7.5
          const spread = 0.18 + cycle * 1.35
          ashPositions[idx] =
            1.42 +
            Math.sin(cycle * 9 + seed.phase * 12) * 0.22 +
            seed.drift * 0.018 +
            spread * Math.sin(seed.phase * Math.PI * 2)
          ashPositions[idx + 1] = 1.15 + rise
          ashPositions[idx + 2] =
            0.34 +
            Math.cos(seed.phase * Math.PI * 2) * spread * 0.18
          ashSizes[i] = 0.055 + cycle * 0.22
          ashAlphas[i] =
            Math.sin(cycle * Math.PI) *
            (cycle < 0.18 ? cycle / 0.18 : 1)
          const warm = Math.max(0, 1 - cycle * 3.2)
          ashColors[idx] = 0.84 + warm * 0.16
          ashColors[idx + 1] = 0.81 + warm * 0.12
          ashColors[idx + 2] = 0.79 + warm * 0.04
        }
        ashGeometry.attributes.position.needsUpdate = true
        ashGeometry.attributes.aSize.needsUpdate = true
        ashGeometry.attributes.aAlpha.needsUpdate = true
        ashGeometry.attributes.aColor.needsUpdate = true

        renderer.render(activeScene, camera)
        frameId = window.requestAnimationFrame(animate)
      }
      frameId = window.requestAnimationFrame(animate)
    } catch (error) {
      console.warn('[HeroVolcanoLandscapeCanvas] Initialization failed.', error)
    }

    return () => {
      active = false
      window.cancelAnimationFrame(frameId)
      resizeObserver?.disconnect()
      ashTexture?.dispose()
      if (scene) {
        const geometries = new Set<BufferGeometry>()
        const materials = new Set<ShaderMaterial | MeshBasicMaterial | LineBasicMaterial>()
        scene.traverse((object) => {
          const candidate = object as {
            geometry?: BufferGeometry
            material?: ShaderMaterial | MeshBasicMaterial | LineBasicMaterial
          }
          if (candidate.geometry) geometries.add(candidate.geometry)
          if (candidate.material) materials.add(candidate.material)
        })
        geometries.forEach((geometry) => geometry.dispose())
        materials.forEach((material) => material.dispose())
      }
      renderer?.dispose()
    }
  }, [])

  return (
    <canvas
      aria-label="Animasi 3D editorial gunung berapi"
      className="hero-volcano-landscape-canvas"
      ref={canvasRef}
    />
  )
}
