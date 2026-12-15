import {
  CanvasTexture,
  ClampToEdgeWrapping,
  DataTexture,
  LinearFilter,
  RGBAFormat,
  type Texture,
} from 'three'

export interface ProceduralVfxTextureSet {
  readonly radialGlow: Texture
  readonly boilingBubble: Texture
  readonly gasWisp: Texture
  readonly softCloud: Texture
  readonly sparkCore: Texture
  readonly seismicRing: Texture
  dispose(): void
}

function configureParticleTexture(texture: Texture): Texture {
  texture.wrapS = ClampToEdgeWrapping
  texture.wrapT = ClampToEdgeWrapping
  texture.minFilter = LinearFilter
  texture.magFilter = LinearFilter
  texture.generateMipmaps = false
  texture.needsUpdate = true
  return texture
}

function createCanvas2D(size: number): {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
} | null {
  if (typeof document === 'undefined') return null
  try {
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    return { canvas, ctx }
  } catch {
    return null
  }
}

function createFallbackRadialDataTexture(
  size: number,
  rgb: readonly [number, number, number],
  ringMode = false,
): DataTexture {
  const data = new Uint8Array(size * size * 4)
  const half = (size - 1) * 0.5

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = (x - half) / half
      const dy = (y - half) / half
      const r = Math.hypot(dx, dy)
      let alpha = 0
      if (r <= 1) {
        if (ringMode) {
          const band = Math.abs(r - 0.72) / 0.2
          alpha = band < 1 ? Math.pow(1 - band, 2) : 0
        } else {
          alpha = Math.pow(1 - r, 2.2)
        }
      }
      const idx = (y * size + x) * 4
      data[idx] = rgb[0]
      data[idx + 1] = rgb[1]
      data[idx + 2] = rgb[2]
      data[idx + 3] = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    }
  }

  const tex = new DataTexture(data, size, size, RGBAFormat)
  return configureParticleTexture(tex) as DataTexture
}

/**
 * Generates a soft radial glow texture via HTML5 Canvas 2D for mobile-friendly
 * THREE.Points and THREE.Sprite (AdditiveBlending) without heavy post-processing Bloom.
 */
export function createSoftRadialTexture(
  size = 64,
  stops: ReadonlyArray<readonly [number, string]> = [
    [0.0, 'rgba(255, 255, 255, 1.0)'],
    [0.28, 'rgba(255, 244, 224, 0.72)'],
    [0.62, 'rgba(255, 210, 165, 0.24)'],
    [1.0, 'rgba(255, 180, 120, 0.0)'],
  ],
): Texture {
  const surface = createCanvas2D(size)
  if (!surface) {
    return createFallbackRadialDataTexture(size, [255, 236, 210], false)
  }

  const { canvas, ctx } = surface
  const center = size * 0.5
  ctx.clearRect(0, 0, size, size)

  const gradient = ctx.createRadialGradient(center, center, 0, center, center, center)
  for (const [offset, color] of stops) {
    gradient.addColorStop(offset, color)
  }

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)

  return configureParticleTexture(new CanvasTexture(canvas))
}

/**
 * Generates an organic multi-puff soft cloud texture via HTML5 Canvas 2D
 * for realistic fumarole wisps and billowing volcanic eruption smoke plumes.
 */
export function createSoftCloudTexture(size = 128): Texture {
  const surface = createCanvas2D(size)
  if (!surface) {
    return createFallbackRadialDataTexture(size, [235, 230, 224], false)
  }

  const { canvas, ctx } = surface
  ctx.clearRect(0, 0, size, size)

  const lobes: ReadonlyArray<{ x: number; y: number; r: number; a: number }> = [
    { x: 0.5, y: 0.5, r: 0.46, a: 0.58 },
    { x: 0.39, y: 0.46, r: 0.34, a: 0.38 },
    { x: 0.61, y: 0.47, r: 0.33, a: 0.36 },
    { x: 0.47, y: 0.38, r: 0.31, a: 0.34 },
    { x: 0.53, y: 0.6, r: 0.32, a: 0.3 },
    { x: 0.41, y: 0.58, r: 0.28, a: 0.26 },
  ]

  for (const lobe of lobes) {
    const cx = lobe.x * size
    const cy = lobe.y * size
    const radius = lobe.r * size
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
    grad.addColorStop(0.0, `rgba(255, 255, 255, ${lobe.a})`)
    grad.addColorStop(0.45, `rgba(244, 240, 236, ${(lobe.a * 0.58).toFixed(3)})`)
    grad.addColorStop(0.78, `rgba(222, 216, 210, ${(lobe.a * 0.18).toFixed(3)})`)
    grad.addColorStop(1.0, 'rgba(210, 204, 198, 0.0)')

    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.fill()
  }

  return configureParticleTexture(new CanvasTexture(canvas))
}

/**
 * Generates a soft concentric wave ring texture via HTML5 Canvas 2D
 * for fading circular volcanic seismic wave pulses in Stages 6-7.
 */
export function createSeismicRingTexture(size = 128): Texture {
  const surface = createCanvas2D(size)
  if (!surface) {
    return createFallbackRadialDataTexture(size, [255, 170, 76], true)
  }

  const { canvas, ctx } = surface
  const center = size * 0.5
  ctx.clearRect(0, 0, size, size)

  const grad = ctx.createRadialGradient(center, center, 0, center, center, center)
  grad.addColorStop(0.0, 'rgba(255, 165, 72, 0.0)')
  grad.addColorStop(0.48, 'rgba(255, 165, 72, 0.0)')
  grad.addColorStop(0.68, 'rgba(255, 176, 84, 0.45)')
  grad.addColorStop(0.76, 'rgba(255, 214, 138, 0.92)')
  grad.addColorStop(0.86, 'rgba(255, 152, 56, 0.35)')
  grad.addColorStop(1.0, 'rgba(255, 120, 32, 0.0)')

  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  return configureParticleTexture(new CanvasTexture(canvas))
}

export function createProceduralVfxTextures(): ProceduralVfxTextureSet {
  const radialGlow = createSoftRadialTexture(64, [
    [0.0, 'rgba(255, 248, 225, 1.0)'],
    [0.24, 'rgba(255, 156, 58, 0.72)'],
    [0.58, 'rgba(235, 68, 16, 0.25)'],
    [1.0, 'rgba(180, 32, 6, 0.0)'],
  ])

  const boilingBubble = createSoftRadialTexture(64, [
    [0.0, 'rgba(255, 255, 145, 1.0)'],
    [0.24, 'rgba(255, 210, 52, 0.88)'],
    [0.55, 'rgba(255, 108, 18, 0.48)'],
    [0.78, 'rgba(214, 42, 8, 0.18)'],
    [1.0, 'rgba(180, 24, 4, 0.0)'],
  ])

  const gasWisp = createSoftRadialTexture(64, [
    [0.0, 'rgba(255, 245, 218, 0.92)'],
    [0.35, 'rgba(255, 214, 156, 0.52)'],
    [0.7, 'rgba(255, 172, 98, 0.16)'],
    [1.0, 'rgba(255, 148, 72, 0.0)'],
  ])

  const sparkCore = createSoftRadialTexture(64, [
    [0.0, 'rgba(255, 255, 245, 1.0)'],
    [0.2, 'rgba(255, 224, 122, 0.92)'],
    [0.52, 'rgba(255, 108, 24, 0.42)'],
    [1.0, 'rgba(220, 42, 8, 0.0)'],
  ])

  const softCloud = createSoftCloudTexture(128)
  const seismicRing = createSeismicRingTexture(128)

  return {
    radialGlow,
    boilingBubble,
    gasWisp,
    softCloud,
    sparkCore,
    seismicRing,
    dispose() {
      radialGlow.dispose()
      boilingBubble.dispose()
      gasWisp.dispose()
      softCloud.dispose()
      sparkCore.dispose()
      seismicRing.dispose()
    },
  }
}
