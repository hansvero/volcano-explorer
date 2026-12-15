import {
  AdditiveBlending,
  Box3,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  DodecahedronGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  LineSegments,
  Material,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  PointLight,
  Points,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Texture,
  TubeGeometry,
  Vector3,
} from 'three'
import {
  clamp01,
  GeologicalSimulationController,
  type GeologicalSimulationSnapshot,
  type GeologicalStageId,
  type GeologicalVisualWeights,
  computeTargetWeightsForStage,
  type SimulationPlaybackState,
} from './geologicalSimulation'
import {
  createProceduralVfxTextures,
  type ProceduralVfxTextureSet,
} from './proceduralTextures'
import {
  applyVolcanoMagmaShader,
  type CloudPlumeUniforms,
  createCloudPlumeMaterial,
  createMantleVolumeMaterial,
  createMeltingZoneMaterial,
  createMoltenTubeMaterial,
  createSoftParticleMaterial,
  createSteamParticleMaterial,
  createTectonicSlabMaterial,
  createTectonicSlabRimMaterial,
  type MantleVolumeUniforms,
  type MeltingZoneUniforms,
  type MoltenTubeUniforms,
  type SoftParticleUniforms,
  type TectonicSlabRimUniforms,
  type TectonicSlabUniforms,
  type VolcanoMagmaUniforms,
} from './volcanoShaders'

export type VerticalSourceAxis = 'y' | 'z'

// Both A01 and the Meshy cutaway GLB use Y-up in glTF space (+Y summit, +Z front cutaway).
export const A01_SOURCE_AXIS: VerticalSourceAxis = 'y'
export const CUTAWAY_ANGLE = Math.PI / 2 + 0.02

export interface VolcanoPlacement {
  offset: Vector3
  scale: number
}

export interface NormalizedVolcanoModel {
  frame: Group
  bounds: Box3
}

const TARGET_WIDTH_FRACTION = 0.66

// Audited dimensions of volcano-meshy-cutaway.glb in Three.js Y-up space
const AUDITED_SIZE = new Vector3(1.899512, 1.650534, 1.761681)
const AUDITED_CENTER = new Vector3(-0.001934, -0.002443, -0.00179)

const RISING_EMBER_COUNT = 32
const BOILING_BUBBLE_COUNT = 36
const BOILING_DOME_COUNT = 10
const BOILING_DOME_SPARK_COUNT = BOILING_DOME_COUNT * 3
const HEAT_VAPOR_COUNT = 64
const CONDUIT_GAS_COUNT = 76
const SEISMIC_RING_COUNT = 4
const THIN_SMOKE_COUNT = 44
const ERUPTION_SMOKE_COUNT = 160
const EJECTA_SPARK_COUNT = 108
const VOLCANIC_BOMB_COUNT = 24
const VOLCANIC_ROCK_DEBRIS_COUNT = 36
const PYRO_SURGE_COUNT = 72

interface RisingEmberSeed {
  tendrilIndex: number
  phase: number
  speed: number
  swayFreq: number
  swayAmp: number
  depthJitter: number
  size: number
}

interface ConduitGasSeed {
  inPipe: boolean
  phase: number
  speed: number
  turbulenceFreq: number
  turbulenceAmp: number
  lateralOffset: number
  depthOffset: number
  baseSize: number
}

interface BoilingBubbleSeed {
  phase: number
  speed: number
  offsetX: number
  offsetZ: number
  wobble: number
  baseSize: number
}

interface BoilingDomeSeed {
  phase: number
  speed: number
  offsetX: number
  offsetZ: number
  baseScale: number
}

interface BoilingDomeSparkSeed {
  domeIndex: number
  offset: number
  lateral: number
  phase: number
}

interface HeatVaporSeed {
  phase: number
  speed: number
  turbulenceFreq: number
  turbulenceAmp: number
  lateralOffset: number
  depthOffset: number
  baseSize: number
}

interface CloudParticleSeed {
  angle: number
  phase: number
  speed: number
  spread: number
  driftX: number
  driftZ: number
  baseSize: number
  spinSpeed: number
  initialRot: number
}

interface EjectaSparkSeed {
  angle: number
  phase: number
  cycleDuration: number
  upwardSpeed: number
  outwardSpeed: number
  size: number
}

interface VolcanicBombSeed {
  angle: number
  phase: number
  cycleDuration: number
  upwardSpeed: number
  outwardSpeed: number
  scale: number
  spinSpeed: number
}

interface VolcanicRockDebrisSeed {
  angle: number
  upwardSpeed: number
  outwardSpeed: number
  scaleX: number
  scaleY: number
  scaleZ: number
  spinSpeed: number
  axisX: number
  axisZ: number
}

function createRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x100000000
  }
}

function computeViewportPointScale(): number {
  if (typeof window === 'undefined') return 420
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
  const refHeight = Math.max(360, Math.min(window.innerHeight || 720, 920))
  return refHeight * 0.52 * dpr
}

/**
 * Builds an open-ended 4-wall subterranean Mantle Volume silhouette aligned flush beneath
 * the .glb's black base (X: -0.946..0.942, Z: -0.878..0.874, Y: -0.828..-1.58).
 * uv.y = 1.0 at the black base seam and uv.y = 0.0 at the bottom for smooth gradient fade-out.
 */
function createMantleVolumeGeometry(
  mapPoint: (x: number, y: number, z: number) => Vector3,
): BufferGeometry {
  const xMin = -0.946
  const xMax = 0.942
  const zMin = -0.878
  const zMax = 0.874
  const yTop = -0.828
  const yBot = -1.58

  const cornersTop = [
    mapPoint(xMin, yTop, zMax), // 0: front-left
    mapPoint(xMax, yTop, zMax), // 1: front-right
    mapPoint(xMax, yTop, zMin), // 2: back-right
    mapPoint(xMin, yTop, zMin), // 3: back-left
  ]
  const cornersBot = [
    mapPoint(xMin, yBot, zMax),
    mapPoint(xMax, yBot, zMax),
    mapPoint(xMax, yBot, zMin),
    mapPoint(xMin, yBot, zMin),
  ]

  const positions = new Float32Array(16 * 3)
  const uvs = new Float32Array(16 * 2)
  const indices: number[] = []

  const walls: ReadonlyArray<readonly [number, number]> = [
    [0, 1], // Front (+Z)
    [1, 2], // Right (+X)
    [2, 3], // Back (-Z)
    [3, 0], // Left (-X)
  ]

  walls.forEach(([i0, i1], wallIdx) => {
    const baseVert = wallIdx * 4
    const tl = cornersTop[i0]
    const tr = cornersTop[i1]
    const bl = cornersBot[i0]
    const br = cornersBot[i1]

    const verts = [bl, br, tr, tl]
    const wallUvs: ReadonlyArray<readonly [number, number]> = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]

    for (let k = 0; k < 4; k += 1) {
      const p = verts[k]
      const pIdx = (baseVert + k) * 3
      positions[pIdx] = p.x
      positions[pIdx + 1] = p.y
      positions[pIdx + 2] = p.z

      const uIdx = (baseVert + k) * 2
      uvs[uIdx] = wallUvs[k][0]
      uvs[uIdx + 1] = wallUvs[k][1]
    }

    indices.push(
      baseVert,
      baseVert + 1,
      baseVert + 2,
      baseVert,
      baseVert + 2,
      baseVert + 3,
    )
  })

  const geo = new BufferGeometry()
  geo.setAttribute('position', new BufferAttribute(positions, 3))
  geo.setAttribute('uv', new BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/**
 * Builds a 3D curved plunging Tectonic Slab (left-top -> right-bottom) with dedicated
 * top, bottom, and front X-Ray cross-section faces plus matching holographic rim LineSegments.
 */
function createCurvedTectonicSlabGeometries(
  mapPoint: (x: number, y: number, z: number) => Vector3,
  slabThickness: number,
  segmentsU = 32,
): { slabGeometry: BufferGeometry; rimGeometry: BufferGeometry } {
  const controlPts: [number, number, number][] = [
    [-0.942, -0.865, 0],
    [-0.56, -0.935, 0],
    [-0.06, -1.105, 0],
    [0.34, -1.315, 0],
    [0.68, -1.535, 0],
  ]
  const spine = new CatmullRomCurve3(
    controlPts.map(([x, y, z]) => mapPoint(x, y, z)),
  )
  const zBack = mapPoint(0, 0, -0.46).z
  const zFront = mapPoint(0, 0, 0.862).z

  const topPts: Vector3[] = []
  const botPts: Vector3[] = []

  for (let i = 0; i <= segmentsU; i += 1) {
    const u = i / segmentsU
    const pt = spine.getPoint(u)
    const tan = spine.getTangent(u)
    const len2d = Math.hypot(tan.x, tan.y) || 1
    // Downward perpendicular normal in XY cross-section plane
    const nx = tan.y / len2d
    const ny = -tan.x / len2d

    topPts.push(new Vector3(pt.x, pt.y, 0))
    botPts.push(
      new Vector3(pt.x + nx * slabThickness, pt.y + ny * slabThickness, 0),
    )
  }

  const posList: number[] = []
  const uvList: number[] = []
  const faceTypeList: number[] = []
  const indexList: number[] = []

  const appendStrip = (
    edgeA: (i: number) => Vector3,
    edgeB: (i: number) => Vector3,
    faceType: number,
  ) => {
    const startVert = posList.length / 3
    for (let i = 0; i <= segmentsU; i += 1) {
      const u = i / segmentsU
      const pA = edgeA(i)
      const pB = edgeB(i)

      posList.push(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z)
      uvList.push(u, 0, u, 1)
      faceTypeList.push(faceType, faceType)
    }

    for (let i = 0; i < segmentsU; i += 1) {
      const a = startVert + i * 2
      const b = a + 1
      const c = a + 2
      const d = a + 3
      indexList.push(a, c, b, b, c, d)
    }
  }

  // 1. Top plunging slab face (aFaceType = 0.0)
  appendStrip(
    (i) => new Vector3(topPts[i].x, topPts[i].y, zBack),
    (i) => new Vector3(topPts[i].x, topPts[i].y, zFront),
    0.0,
  )
  // 2. Bottom plunging slab face (aFaceType = 1.0)
  appendStrip(
    (i) => new Vector3(botPts[i].x, botPts[i].y, zFront),
    (i) => new Vector3(botPts[i].x, botPts[i].y, zBack),
    1.0,
  )
  // 3. Front X-Ray cross-section profile face at zFront (aFaceType = 2.0)
  appendStrip(
    (i) => new Vector3(botPts[i].x, botPts[i].y, zFront),
    (i) => new Vector3(topPts[i].x, topPts[i].y, zFront),
    2.0,
  )
  // 4. Back cross-section profile face at zBack (aFaceType = 1.0)
  appendStrip(
    (i) => new Vector3(topPts[i].x, topPts[i].y, zBack),
    (i) => new Vector3(botPts[i].x, botPts[i].y, zBack),
    1.0,
  )

  const slabGeometry = new BufferGeometry()
  slabGeometry.setAttribute(
    'position',
    new BufferAttribute(new Float32Array(posList), 3),
  )
  slabGeometry.setAttribute(
    'uv',
    new BufferAttribute(new Float32Array(uvList), 2),
  )
  slabGeometry.setAttribute(
    'aFaceType',
    new BufferAttribute(new Float32Array(faceTypeList), 1),
  )
  slabGeometry.setIndex(indexList)
  slabGeometry.computeVertexNormals()

  // Holographic edge/wireframe rim geometry (LineSegments)
  const rimPos: number[] = []
  const rimProg: number[] = []
  const pushSegment = (p0: Vector3, u0: number, p1: Vector3, u1: number) => {
    rimPos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z)
    rimProg.push(u0, u1)
  }

  for (let i = 0; i < segmentsU; i += 1) {
    const u0 = i / segmentsU
    const u1 = (i + 1) / segmentsU
    // 4 longitudinal contour edges
    pushSegment(
      new Vector3(topPts[i].x, topPts[i].y, zFront),
      u0,
      new Vector3(topPts[i + 1].x, topPts[i + 1].y, zFront),
      u1,
    )
    pushSegment(
      new Vector3(botPts[i].x, botPts[i].y, zFront),
      u0,
      new Vector3(botPts[i + 1].x, botPts[i + 1].y, zFront),
      u1,
    )
    pushSegment(
      new Vector3(topPts[i].x, topPts[i].y, zBack),
      u0,
      new Vector3(topPts[i + 1].x, topPts[i + 1].y, zBack),
      u1,
    )
    pushSegment(
      new Vector3(botPts[i].x, botPts[i].y, zBack),
      u0,
      new Vector3(botPts[i + 1].x, botPts[i + 1].y, zBack),
      u1,
    )

    // Subtle transverse wireframe ribs every 4 segments
    if (i % 4 === 0) {
      pushSegment(
        new Vector3(topPts[i].x, topPts[i].y, zBack),
        u0,
        new Vector3(topPts[i].x, topPts[i].y, zFront),
        u0,
      )
      pushSegment(
        new Vector3(botPts[i].x, botPts[i].y, zFront),
        u0,
        new Vector3(topPts[i].x, topPts[i].y, zFront),
        u0,
      )
    }
  }

  const rimGeometry = new BufferGeometry()
  rimGeometry.setAttribute(
    'position',
    new BufferAttribute(new Float32Array(rimPos), 3),
  )
  rimGeometry.setAttribute(
    'aProgress',
    new BufferAttribute(new Float32Array(rimProg), 1),
  )

  return { slabGeometry, rimGeometry }
}

export function normalizeVolcanoModel(
  model: Group,
  sourceAxis: VerticalSourceAxis,
): NormalizedVolcanoModel {
  const frame = new Group()
  frame.name =
    sourceAxis === 'y'
      ? 'Volcano Y-up source frame'
      : 'Volcano Z-up normalization frame'

  if (sourceAxis === 'z') {
    frame.rotation.x = -Math.PI / 2
  }

  frame.add(model)
  frame.updateMatrixWorld(true)

  return {
    frame,
    bounds: new Box3().setFromObject(frame),
  }
}

export function getVolcanoPlacement(
  bounds: Box3,
  targetWidthFraction = TARGET_WIDTH_FRACTION,
): VolcanoPlacement {
  if (bounds.isEmpty()) {
    throw new Error('Model GLB tidak memiliki geometri yang dapat ditampilkan.')
  }

  const size = bounds.getSize(new Vector3())
  const center = bounds.getCenter(new Vector3())
  const largestHorizontalDimension = Math.max(size.x, size.z)

  if (
    size.x === 0 ||
    size.y === 0 ||
    size.z === 0 ||
    !Number.isFinite(targetWidthFraction) ||
    targetWidthFraction <= 0
  ) {
    throw new Error('Model GLB memiliki ukuran geometri yang tidak valid.')
  }

  return {
    offset: new Vector3(-center.x, -bounds.min.y, -center.z),
    scale: targetWidthFraction / largestHorizontalDimension,
  }
}

function disposeObjectTree(
  root: Object3D,
  preservedTextures: Set<Texture>,
): void {
  const geometries = new Set<BufferGeometry>()
  const materials = new Set<Material>()
  const textures = new Set<Texture>()

  root.traverse((object) => {
    if (
      !(object instanceof Mesh) &&
      !(object instanceof Points) &&
      !(object instanceof Sprite) &&
      !(object instanceof LineSegments)
    ) {
      return
    }

    if (object.geometry instanceof BufferGeometry) {
      geometries.add(object.geometry)
    }
    const mats = Array.isArray(object.material)
      ? object.material
      : [object.material]
    for (const mat of mats) {
      if (!mat) continue
      materials.add(mat)
      for (const value of Object.values(mat)) {
        if (value instanceof Texture && !preservedTextures.has(value)) {
          textures.add(value)
        }
      }
    }
  })

  for (const geometry of geometries) geometry.dispose()
  for (const material of materials) material.dispose()
  for (const texture of textures) texture.dispose()
}

export class VolcanoArScene {
  readonly root = new Group()
  readonly controller = new GeologicalSimulationController()

  /** Single parent THREE.Group holding both the .glb model and all VFX systems */
  readonly unifiedGroup = new Group()
  private readonly glbShakeGroup = new Group()
  private readonly proceduralRoot = new Group()

  private readonly subductionGroup = new Group()
  private readonly deepAscentGroup = new Group()
  private readonly chamberGroup = new Group()
  private readonly boilingGroup = new Group()
  private readonly gasGroup = new Group()
  private readonly unrestGroup = new Group()
  private readonly eruptionGroup = new Group()

  // Custom onBeforeCompile uniforms bound to the .glb's MeshStandardMaterial
  readonly magmaShaderUniforms: VolcanoMagmaUniforms = {
    uMagmaLevel: { value: 0.0 },
    uHeat: { value: 0.0 },
    uTime: { value: 0.0 },
    uChurn: { value: 0.0 },
    uBlowout: { value: 0.0 },
  }

  private readonly vfxTextures: ProceduralVfxTextureSet
  private readonly preservedGlbTextures = new Set<Texture>()

  // Dynamic PointLights & Additive Sprites (mobile-friendly glow without Bloom post-processing)
  private readonly mantleLight: PointLight
  private readonly mantleGlowSprite: Sprite
  private readonly chamberLight: PointLight
  private readonly chamberGlowSprite: Sprite
  private readonly craterLight: PointLight
  private readonly craterGlowSprite: Sprite
  private readonly initialBlastLight: PointLight
  private readonly initialBlastFlash: Sprite

  // Stage 1-7 X-Ray Subduction & Mantle Hologram (Mantle Volume, Curved Tectonic Slab, Focused Melting Zone)
  private readonly mantleVolumeMesh: Mesh<BufferGeometry, ShaderMaterial>
  private readonly mantleVolumeUniforms: MantleVolumeUniforms
  private readonly tectonicSlabMesh: Mesh<BufferGeometry, ShaderMaterial>
  private readonly tectonicSlabUniforms: TectonicSlabUniforms
  private readonly tectonicSlabRim: LineSegments<BufferGeometry, ShaderMaterial>
  private readonly tectonicSlabRimUniforms: TectonicSlabRimUniforms
  private readonly meltingZoneCoreMesh: Mesh<BufferGeometry, ShaderMaterial>
  private readonly meltingZoneUniforms: MeltingZoneUniforms

  // Stage 3-7: Wavy magma supply tendrils (TubeGeometry UV scrolling) + subtle rising embers
  private readonly deepTendrilCurves: CatmullRomCurve3[] = []
  private readonly deepFeederUniforms: MoltenTubeUniforms
  private readonly risingEmberPoints: Points<BufferGeometry, ShaderMaterial>
  private readonly risingEmberUniforms: SoftParticleUniforms
  private readonly risingEmberSeeds: RisingEmberSeed[] = []
  private readonly risingEmberPositions: Float32Array
  private readonly risingEmberSizes: Float32Array
  private readonly risingEmberAlphas: Float32Array
  private readonly risingEmberColors: Float32Array

  // Stage 3-7: chamber-surface boiling bubbles & rising heat vapor
  private readonly boilingBubblePoints: Points<BufferGeometry, ShaderMaterial>
  private readonly boilingBubbleUniforms: SoftParticleUniforms
  private readonly boilingBubbleSeeds: BoilingBubbleSeed[] = []
  private readonly boilingBubblePositions: Float32Array
  private readonly boilingBubbleSizes: Float32Array
  private readonly boilingBubbleAlphas: Float32Array
  private readonly boilingBubbleColors: Float32Array
  private readonly boilingDomeInstances: InstancedMesh<
    SphereGeometry,
    MeshStandardMaterial
  >
  private readonly boilingDomeSeeds: BoilingDomeSeed[] = []
  private readonly boilingDomeMatrix = new Matrix4()
  private readonly boilingDomeQuaternion = new Quaternion()
  private readonly boilingDomeScale = new Vector3()
  private readonly boilingDomePosition = new Vector3()
  private readonly boilingDomeSparkPoints: Points<BufferGeometry, ShaderMaterial>
  private readonly boilingDomeSparkUniforms: SoftParticleUniforms
  private readonly boilingDomeSparkSeeds: BoilingDomeSparkSeed[] = []
  private readonly boilingDomeSparkPositions: Float32Array
  private readonly boilingDomeSparkSizes: Float32Array
  private readonly boilingDomeSparkAlphas: Float32Array
  private readonly boilingDomeSparkColors: Float32Array
  private readonly heatVaporPoints: Points<BufferGeometry, ShaderMaterial>
  private readonly heatVaporUniforms: SoftParticleUniforms
  private readonly heatVaporSeeds: HeatVaporSeed[] = []
  private readonly heatVaporPositions: Float32Array
  private readonly heatVaporSizes: Float32Array
  private readonly heatVaporAlphas: Float32Array
  private readonly heatVaporColors: Float32Array
  private readonly heatVaporRotations: Float32Array

  // Stage 5: Turbulent conduit gas particles (THREE.Points)
  private readonly mainConduitCurve: CatmullRomCurve3
  private readonly gasPoints: Points<BufferGeometry, ShaderMaterial>
  private readonly gasUniforms: SoftParticleUniforms
  private readonly gasSeeds: ConduitGasSeed[] = []
  private readonly gasPositions: Float32Array
  private readonly gasSizes: Float32Array
  private readonly gasAlphas: Float32Array

  // Stage 6: Circular fading seismic wave rings & thin fumarole smoke
  private readonly seismicRings: Array<Mesh<BufferGeometry, MeshBasicMaterial>> = []
  private readonly thinSmokePoints: Points<BufferGeometry, ShaderMaterial>
  private readonly thinSmokeUniforms: CloudPlumeUniforms
  private readonly thinSmokeSeeds: CloudParticleSeed[] = []
  private readonly thinSmokePositions: Float32Array
  private readonly thinSmokeSizes: Float32Array
  private readonly thinSmokeAlphas: Float32Array
  private readonly thinSmokeRotations: Float32Array

  // Stage 7: Eruption cloud plume, ballistic fire sparks, and slope-hugging lava tubes
  private readonly eruptionSmokePoints: Points<BufferGeometry, ShaderMaterial>
  private readonly eruptionSmokeUniforms: CloudPlumeUniforms
  private readonly eruptionSmokeSeeds: CloudParticleSeed[] = []
  private readonly eruptionSmokePositions: Float32Array
  private readonly eruptionSmokeSizes: Float32Array
  private readonly eruptionSmokeAlphas: Float32Array
  private readonly eruptionSmokeHeats: Float32Array
  private readonly eruptionSmokeRotations: Float32Array

  private readonly ejectaSparkPoints: Points<BufferGeometry, ShaderMaterial>
  private readonly ejectaUniforms: SoftParticleUniforms
  private readonly ejectaSeeds: EjectaSparkSeed[] = []
  private readonly ejectaPositions: Float32Array
  private readonly ejectaSizes: Float32Array
  private readonly ejectaAlphas: Float32Array
  private readonly ejectaColors: Float32Array

  // Stage 7: 360-degree volcanic bombs (InstancedMesh) and pyroclastic slope surge
  private readonly volcanicBombInstances: InstancedMesh<
    IcosahedronGeometry,
    MeshStandardMaterial
  >
  private readonly volcanicBombSeeds: VolcanicBombSeed[] = []
  private readonly volcanicBombMatrix = new Matrix4()
  private readonly volcanicBombQuaternion = new Quaternion()
  private readonly volcanicBombScale = new Vector3()
  private readonly volcanicBombPosition = new Vector3()
  private readonly volcanicBombAxis = new Vector3()
  private readonly volcanicRockDebrisInstances: InstancedMesh<
    DodecahedronGeometry,
    MeshStandardMaterial
  >
  private readonly volcanicRockDebrisSeeds: VolcanicRockDebrisSeed[] = []
  private readonly volcanicRockDebrisMatrix = new Matrix4()
  private readonly volcanicRockDebrisQuaternion = new Quaternion()
  private readonly volcanicRockDebrisScale = new Vector3()
  private readonly volcanicRockDebrisPosition = new Vector3()
  private readonly volcanicRockDebrisAxis = new Vector3()
  private readonly pyroSurgePoints: Points<BufferGeometry, ShaderMaterial>
  private readonly pyroSurgeUniforms: CloudPlumeUniforms
  private readonly pyroSurgeSeeds: CloudParticleSeed[] = []
  private readonly pyroSurgePositions: Float32Array
  private readonly pyroSurgeSizes: Float32Array
  private readonly pyroSurgeAlphas: Float32Array
  private readonly pyroSurgeHeats: Float32Array
  private readonly pyroSurgeRotations: Float32Array
  private readonly lavaRouteCurves: CatmullRomCurve3[] = []

  private readonly lavaUniforms: MoltenTubeUniforms
  private readonly lavaMeshes: Mesh[] = []

  // Coordinate mapping & smooth MathUtils.lerp state (zero per-frame heap allocations)
  private readonly mapPoint: (x: number, y: number, z: number) => Vector3
  private readonly scaleFactor: Vector3
  private readonly avgScale: number
  private readonly scratchVec = new Vector3()
  private animTime = 14.0
  private currentWeights: GeologicalVisualWeights
  private explorationMode = false

  constructor(model: Group) {
    const normalized = normalizeVolcanoModel(model, A01_SOURCE_AXIS)
    const bounds = normalized.bounds
    const size = bounds.getSize(new Vector3())
    const center = bounds.getCenter(new Vector3())
    const placement = getVolcanoPlacement(bounds)

    if (size.x <= 0 || size.y <= 0 || size.z <= 0) {
      throw new Error('Model GLB tidak memiliki proporsi geometri yang valid.')
    }

    this.scaleFactor = new Vector3(
      size.x / AUDITED_SIZE.x,
      size.y / AUDITED_SIZE.y,
      size.z / AUDITED_SIZE.z,
    )
    this.avgScale =
      (this.scaleFactor.x + this.scaleFactor.y + this.scaleFactor.z) / 3
    this.mapPoint = (ax: number, ay: number, az: number) =>
      new Vector3(
        center.x + (ax - AUDITED_CENTER.x) * this.scaleFactor.x,
        center.y + (ay - AUDITED_CENTER.y) * this.scaleFactor.y,
        center.z + (az - AUDITED_CENTER.z) * this.scaleFactor.z,
      )

    this.vfxTextures = createProceduralVfxTextures()
    const viewportPointScale = computeViewportPointScale()

    // Upgrade .glb MeshStandardMaterial(s) with custom onBeforeCompile magma shader
    model.traverse((obj) => {
      if (!(obj instanceof Mesh)) return
      const preserveMaps = (mat: Material) => {
        for (const val of Object.values(mat)) {
          if (val instanceof Texture) {
            this.preservedGlbTextures.add(val)
          }
        }
      }
      if (Array.isArray(obj.material)) {
        obj.material = obj.material.map((mat) => {
          preserveMaps(mat)
          return applyVolcanoMagmaShader(mat, this.magmaShaderUniforms)
        })
      } else if (obj.material) {
        preserveMaps(obj.material)
        obj.material = applyVolcanoMagmaShader(
          obj.material,
          this.magmaShaderUniforms,
        )
      }
    })

    // Scene hierarchy: single unified parent group for GLB + all VFX in both AR & 3D Preview
    this.root.name = 'Volcano Explorer AR Root'
    const modelFrame = new Group()
    modelFrame.name = 'AR volcano coordinate frame'
    modelFrame.scale.setScalar(placement.scale)

    this.unifiedGroup.name = 'Unified Volcano & VFX Group'
    this.unifiedGroup.position.copy(placement.offset)

    this.root.add(modelFrame)
    modelFrame.add(this.unifiedGroup)

    this.glbShakeGroup.name = 'Primary Meshy volcano cutaway GLB'
    this.glbShakeGroup.add(normalized.frame)
    this.unifiedGroup.add(this.glbShakeGroup)

    this.proceduralRoot.name = 'Procedural geological simulation systems'
    this.unifiedGroup.add(this.proceduralRoot)

    this.subductionGroup.name = 'Stage 2 Subduction flow and mantle melt'
    this.deepAscentGroup.name = 'Stage 3 Deep magma ascent tubes'
    this.chamberGroup.name = 'Stage 4 Magma chamber lighting'
    this.boilingGroup.name = 'Stage 3-7 Magma boiling bubbles and heat vapor'
    this.gasGroup.name = 'Stage 5 Conduit gas turbulence'
    this.unrestGroup.name = 'Stage 6 Seismic waves and thin crater smoke'
    this.eruptionGroup.name = 'Stage 7 Eruption smoke, sparks, and lava flows'

    this.proceduralRoot.add(
      this.subductionGroup,
      this.deepAscentGroup,
      this.chamberGroup,
      this.boilingGroup,
      this.gasGroup,
      this.unrestGroup,
      this.eruptionGroup,
    )

    // =========================================================================
    // LIGHTS & ADDITIVE SPRITES (Scale-invariant decay=0 cutoff updated per frame)
    // =========================================================================
    this.mantleLight = new PointLight(0xff5212, 0, 1.05 * this.avgScale, 0)
    this.mantleLight.name = 'Melting zone local PointLight'
    this.mantleLight.position.copy(this.mapPoint(-0.06, -1.06, 0.62))
    this.subductionGroup.add(this.mantleLight)

    this.mantleGlowSprite = new Sprite(
      new SpriteMaterial({
        map: this.vfxTextures.radialGlow,
        color: 0xff5a14,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    )
    this.mantleGlowSprite.name = 'Mantle partial melting thermal glow'
    this.mantleGlowSprite.position.copy(this.mapPoint(-0.06, -1.09, 0.58))
    this.mantleGlowSprite.scale.set(
      0.46 * this.scaleFactor.x,
      0.28 * this.scaleFactor.y,
      1,
    )
    this.subductionGroup.add(this.mantleGlowSprite)

    // Stage 4+ Magma Chamber PointLight reflecting onto cutaway rock walls
    this.chamberLight = new PointLight(0xff4a10, 0, 1.45 * this.avgScale, 0)
    this.chamberLight.name = 'Magma chamber reflection PointLight'
    this.chamberLight.position.copy(this.mapPoint(-0.05, -0.48, 0.65))
    this.chamberGroup.add(this.chamberLight)

    this.chamberGlowSprite = new Sprite(
      new SpriteMaterial({
        map: this.vfxTextures.radialGlow,
        color: 0xff5514,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    )
    this.chamberGlowSprite.name = 'Magma chamber atmospheric glow sprite'
    this.chamberGlowSprite.position.copy(this.mapPoint(-0.06, -0.5, 0.58))
    this.chamberGlowSprite.scale.set(
      0.62 * this.scaleFactor.x,
      0.42 * this.scaleFactor.y,
      1,
    )
    this.chamberGroup.add(this.chamberGlowSprite)

    // =========================================================================
    // STAGE 3-7: CHAMBER-SURFACE BOILING BUBBLES & RISING HEAT VAPOR
    // =========================================================================
    const randBubble = createRandom(7731)
    this.boilingBubblePositions = new Float32Array(BOILING_BUBBLE_COUNT * 3)
    this.boilingBubbleSizes = new Float32Array(BOILING_BUBBLE_COUNT)
    this.boilingBubbleAlphas = new Float32Array(BOILING_BUBBLE_COUNT)
    this.boilingBubbleColors = new Float32Array(BOILING_BUBBLE_COUNT * 3)

    for (let i = 0; i < BOILING_BUBBLE_COUNT; i += 1) {
      const seed: BoilingBubbleSeed = {
        phase: randBubble(),
        speed: 0.28 + randBubble() * 0.34,
        offsetX: (randBubble() - 0.5) * 0.22,
        offsetZ: (randBubble() - 0.5) * 0.16,
        wobble: (0.004 + randBubble() * 0.009) * this.avgScale,
        baseSize: (0.035 + randBubble() * 0.045) * this.avgScale,
      }
      this.boilingBubbleSeeds.push(seed)
      this.boilingBubbleSizes[i] = seed.baseSize
      this.boilingBubbleColors[i * 3] = 1.0
      this.boilingBubbleColors[i * 3 + 1] = 0.56 + randBubble() * 0.34
      this.boilingBubbleColors[i * 3 + 2] = 0.06 + randBubble() * 0.12
    }

    const boilingBubbleGeo = new BufferGeometry()
    boilingBubbleGeo.setAttribute(
      'position',
      new BufferAttribute(this.boilingBubblePositions, 3).setUsage(
        DynamicDrawUsage,
      ),
    )
    boilingBubbleGeo.setAttribute(
      'aSize',
      new BufferAttribute(this.boilingBubbleSizes, 1).setUsage(DynamicDrawUsage),
    )
    boilingBubbleGeo.setAttribute(
      'aAlpha',
      new BufferAttribute(this.boilingBubbleAlphas, 1).setUsage(DynamicDrawUsage),
    )
    boilingBubbleGeo.setAttribute(
      'aColor',
      new BufferAttribute(this.boilingBubbleColors, 3).setUsage(
        DynamicDrawUsage,
      ),
    )

    this.boilingBubbleUniforms = {
      uMap: { value: this.vfxTextures.boilingBubble },
      uOpacity: { value: 0 },
      uScale: { value: viewportPointScale },
    }
    this.boilingBubblePoints = new Points(
      boilingBubbleGeo,
      createSoftParticleMaterial(this.boilingBubbleUniforms, true),
    )
    this.boilingBubblePoints.name = 'Magma chamber boiling bubbles'
    this.boilingBubblePoints.renderOrder = 6
    this.boilingGroup.add(this.boilingBubblePoints)

    // 10 instanced physical lava domes: a half-sphere grows, pops, and emits sparks.
    const domeGeometry = new SphereGeometry(
      1,
      12,
      8,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2,
    )
    const domePositionAttr = domeGeometry.getAttribute('position')
    const domeColors = new Float32Array(domePositionAttr.count * 3)
    const domeRed = new Color(0.58, 0.035, 0.008)
    const domeYellow = new Color(1.0, 0.78, 0.16)
    const domeTint = new Color()
    for (let i = 0; i < domePositionAttr.count; i += 1) {
      const heat = MathUtils.clamp(domePositionAttr.getY(i), 0, 1)
      domeTint.lerpColors(domeRed, domeYellow, Math.pow(heat, 1.35))
      domeColors[i * 3] = domeTint.r
      domeColors[i * 3 + 1] = domeTint.g
      domeColors[i * 3 + 2] = domeTint.b
    }
    domeGeometry.setAttribute(
      'color',
      new BufferAttribute(domeColors, 3),
    )

    const domeMaterial = new MeshStandardMaterial({
      vertexColors: true,
      emissive: 0xff3a10,
      emissiveIntensity: 1.35,
      roughness: 0.34,
      metalness: 0,
    })
    this.boilingDomeInstances = new InstancedMesh(
      domeGeometry,
      domeMaterial,
      BOILING_DOME_COUNT,
    )
    this.boilingDomeInstances.name = 'Magma chamber boiling domes'
    this.boilingDomeInstances.instanceMatrix.setUsage(DynamicDrawUsage)
    this.boilingDomeInstances.frustumCulled = false
    this.boilingDomeInstances.renderOrder = 7
    const whiteInstance = new Color(1, 1, 1)
    for (let i = 0; i < BOILING_DOME_COUNT; i += 1) {
      this.boilingDomeInstances.setColorAt(i, whiteInstance)
      const seed: BoilingDomeSeed = {
        phase: randBubble(),
        speed: 0.34 + randBubble() * 0.38,
        offsetX: (randBubble() - 0.5) * 0.25,
        offsetZ: (randBubble() - 0.5) * 0.18,
        baseScale: (0.035 + randBubble() * 0.035) * this.avgScale,
      }
      this.boilingDomeSeeds.push(seed)
    }
    if (this.boilingDomeInstances.instanceColor) {
      this.boilingDomeInstances.instanceColor.needsUpdate = true
    }
    this.boilingGroup.add(this.boilingDomeInstances)

    this.boilingDomeSparkPositions = new Float32Array(
      BOILING_DOME_SPARK_COUNT * 3,
    )
    this.boilingDomeSparkSizes = new Float32Array(BOILING_DOME_SPARK_COUNT)
    this.boilingDomeSparkAlphas = new Float32Array(BOILING_DOME_SPARK_COUNT)
    this.boilingDomeSparkColors = new Float32Array(
      BOILING_DOME_SPARK_COUNT * 3,
    )
    const randDomeSpark = createRandom(1377)
    for (let i = 0; i < BOILING_DOME_SPARK_COUNT; i += 1) {
      const domeIndex = Math.floor(i / 3)
      const seed: BoilingDomeSparkSeed = {
        domeIndex,
        offset: (i % 3) * 0.045,
        lateral: (randDomeSpark() - 0.5) * 0.035,
        phase: randDomeSpark(),
      }
      this.boilingDomeSparkSeeds.push(seed)
      this.boilingDomeSparkSizes[i] =
        (0.012 + randDomeSpark() * 0.012) * this.avgScale
      this.boilingDomeSparkColors[i * 3] = 1.0
      this.boilingDomeSparkColors[i * 3 + 1] = 0.46 + randDomeSpark() * 0.32
      this.boilingDomeSparkColors[i * 3 + 2] = 0.05
    }

    const domeSparkGeo = new BufferGeometry()
    domeSparkGeo.setAttribute(
      'position',
      new BufferAttribute(this.boilingDomeSparkPositions, 3).setUsage(
        DynamicDrawUsage,
      ),
    )
    domeSparkGeo.setAttribute(
      'aSize',
      new BufferAttribute(this.boilingDomeSparkSizes, 1).setUsage(
        DynamicDrawUsage,
      ),
    )
    domeSparkGeo.setAttribute(
      'aAlpha',
      new BufferAttribute(this.boilingDomeSparkAlphas, 1).setUsage(
        DynamicDrawUsage,
      ),
    )
    domeSparkGeo.setAttribute(
      'aColor',
      new BufferAttribute(this.boilingDomeSparkColors, 3).setUsage(
        DynamicDrawUsage,
      ),
    )
    this.boilingDomeSparkUniforms = {
      uMap: { value: this.vfxTextures.sparkCore },
      uOpacity: { value: 0 },
      uScale: { value: viewportPointScale },
    }
    this.boilingDomeSparkPoints = new Points(
      domeSparkGeo,
      createSoftParticleMaterial(this.boilingDomeSparkUniforms, true),
    )
    this.boilingDomeSparkPoints.name = 'Popping lava dome sparks'
    this.boilingDomeSparkPoints.renderOrder = 8
    this.boilingGroup.add(this.boilingDomeSparkPoints)

    // Stage 6-7 Summit Crater PointLight & Sprite
    this.craterLight = new PointLight(0xff6e1c, 0, 1.8 * this.avgScale, 0)
    this.craterLight.name = 'Summit crater eruption PointLight'
    this.craterLight.position.copy(this.mapPoint(0.048, 0.78, 0.05))
    this.eruptionGroup.add(this.craterLight)

    this.craterGlowSprite = new Sprite(
      new SpriteMaterial({
        map: this.vfxTextures.radialGlow,
        color: 0xff7820,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    )
    this.craterGlowSprite.name = 'Summit crater incandescent halo'
    this.craterGlowSprite.position.copy(this.mapPoint(0.048, 0.73, 0.05))
    this.craterGlowSprite.scale.set(
      0.38 * this.scaleFactor.x,
      0.26 * this.scaleFactor.y,
      1,
    )
    this.eruptionGroup.add(this.craterGlowSprite)

    this.initialBlastLight = new PointLight(0xffd08a, 0, 2.4 * this.avgScale, 0)
    this.initialBlastLight.name = 'Initial eruption blast PointLight'
    this.initialBlastLight.position.copy(this.mapPoint(0.048, 0.73, 0.05))
    this.eruptionGroup.add(this.initialBlastLight)

    this.initialBlastFlash = new Sprite(
      new SpriteMaterial({
        map: this.vfxTextures.radialGlow,
        color: 0xffefad,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    )
    this.initialBlastFlash.name = 'Initial eruption blast flash sprite'
    this.initialBlastFlash.position.copy(this.mapPoint(0.048, 0.74, 0.05))
    this.initialBlastFlash.scale.set(
      0.16 * this.scaleFactor.x,
      0.16 * this.scaleFactor.y,
      1,
    )
    this.eruptionGroup.add(this.initialBlastFlash)

    // =========================================================================
    // SUBDUCTION & MANTLE X-RAY HOLOGRAM (MANTLE VOLUME, TECTONIC SLAB, MELTING ZONE)
    // =========================================================================
    this.mantleVolumeUniforms = {
      uTime: { value: 0 },
      uVisibility: { value: 0.26 },
      uMeltGlow: { value: 0 },
    }
    this.mantleVolumeMesh = new Mesh(
      createMantleVolumeGeometry(this.mapPoint),
      createMantleVolumeMaterial(this.mantleVolumeUniforms),
    )
    this.mantleVolumeMesh.name = 'Mantle X-Ray gradient volume'
    this.mantleVolumeMesh.renderOrder = 1
    this.subductionGroup.add(this.mantleVolumeMesh)

    const { slabGeometry, rimGeometry } = createCurvedTectonicSlabGeometries(
      this.mapPoint,
      0.116 * this.avgScale,
    )
    this.tectonicSlabUniforms = {
      uTime: { value: 0 },
      uSlabVisibility: { value: 0.26 },
      uFlowIntensity: { value: 0 },
      uMeltGlow: { value: 0 },
    }
    this.tectonicSlabMesh = new Mesh(
      slabGeometry,
      createTectonicSlabMaterial(this.tectonicSlabUniforms),
    )
    this.tectonicSlabMesh.name = 'Curved subducting tectonic slab'
    this.tectonicSlabMesh.renderOrder = 2
    this.subductionGroup.add(this.tectonicSlabMesh)

    this.tectonicSlabRimUniforms = {
      uVisibility: { value: 0.26 },
      uFlowIntensity: { value: 0 },
    }
    this.tectonicSlabRim = new LineSegments(
      rimGeometry,
      createTectonicSlabRimMaterial(this.tectonicSlabRimUniforms),
    )
    this.tectonicSlabRim.name = 'Tectonic slab glowing rim wireframe'
    this.tectonicSlabRim.renderOrder = 3
    this.subductionGroup.add(this.tectonicSlabRim)

    this.meltingZoneUniforms = {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
    }
    this.meltingZoneCoreMesh = new Mesh(
      new PlaneGeometry(1, 1),
      createMeltingZoneMaterial(this.meltingZoneUniforms),
    )
    this.meltingZoneCoreMesh.name = 'Focused slab friction melting zone'
    this.meltingZoneCoreMesh.position.copy(this.mapPoint(-0.06, -1.09, 0.865))
    this.meltingZoneCoreMesh.scale.set(
      0.42 * this.scaleFactor.x,
      0.26 * this.scaleFactor.y,
      1,
    )
    this.meltingZoneCoreMesh.renderOrder = 4
    this.subductionGroup.add(this.meltingZoneCoreMesh)

    // =========================================================================
    // STAGE 3-7: WAVY MAGMA SUPPLY TENDRILS (TubeGeometry) & RISING EMBERS
    // =========================================================================
    this.deepFeederUniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uIntensity: { value: 0 },
      uFlowSpeed: { value: 2.8 },
    }
    const deepFeederMat = createMoltenTubeMaterial(this.deepFeederUniforms, false)

    const wavyTendrilPaths: Array<{
      pts: [number, number, number][]
      radius: number
    }> = [
      // Central wavy magma supply tendril directly from melting zone to chamber base
      {
        radius: 0.021 * this.avgScale,
        pts: [
          [-0.06, -1.09, 0.58],
          [-0.105, -1.02, 0.62],
          [-0.025, -0.945, 0.59],
          [-0.085, -0.875, 0.61],
          [-0.058, -0.78, 0.58],
        ],
      },
      // Left sinuous supply tendril
      {
        radius: 0.014 * this.avgScale,
        pts: [
          [-0.1, -1.085, 0.56],
          [-0.185, -1.015, 0.59],
          [-0.135, -0.94, 0.62],
          [-0.2, -0.87, 0.58],
          [-0.145, -0.785, 0.55],
        ],
      },
      // Right sinuous supply tendril
      {
        radius: 0.014 * this.avgScale,
        pts: [
          [-0.02, -1.095, 0.57],
          [0.065, -1.02, 0.61],
          [0.015, -0.945, 0.63],
          [0.075, -0.875, 0.6],
          [0.025, -0.785, 0.57],
        ],
      },
    ]

    wavyTendrilPaths.forEach((route, idx) => {
      const curve = new CatmullRomCurve3(
        route.pts.map(([x, y, z]) => this.mapPoint(x, y, z)),
      )
      this.deepTendrilCurves.push(curve)
      const tube = new Mesh(
        new TubeGeometry(curve, 32, route.radius, 8, false),
        deepFeederMat,
      )
      tube.name = `Deep magma ascent tube ${idx + 1}`
      tube.renderOrder = 4
      this.deepAscentGroup.add(tube)
    })

    const randEmber = createRandom(3039)
    this.risingEmberPositions = new Float32Array(RISING_EMBER_COUNT * 3)
    this.risingEmberSizes = new Float32Array(RISING_EMBER_COUNT)
    this.risingEmberAlphas = new Float32Array(RISING_EMBER_COUNT)
    this.risingEmberColors = new Float32Array(RISING_EMBER_COUNT * 3)

    for (let i = 0; i < RISING_EMBER_COUNT; i += 1) {
      const seed: RisingEmberSeed = {
        tendrilIndex: i % this.deepTendrilCurves.length,
        phase: randEmber(),
        speed: 0.34 + randEmber() * 0.28,
        swayFreq: 3.5 + randEmber() * 3.0,
        swayAmp: (0.012 + randEmber() * 0.018) * this.avgScale,
        depthJitter: (randEmber() - 0.5) * 0.06 * this.scaleFactor.z,
        size: (0.028 + randEmber() * 0.024) * this.avgScale,
      }
      this.risingEmberSeeds.push(seed)
      this.risingEmberSizes[i] = seed.size
    }

    const risingEmberGeo = new BufferGeometry()
    risingEmberGeo.setAttribute(
      'position',
      new BufferAttribute(this.risingEmberPositions, 3).setUsage(
        DynamicDrawUsage,
      ),
    )
    risingEmberGeo.setAttribute(
      'aSize',
      new BufferAttribute(this.risingEmberSizes, 1).setUsage(DynamicDrawUsage),
    )
    risingEmberGeo.setAttribute(
      'aAlpha',
      new BufferAttribute(this.risingEmberAlphas, 1).setUsage(DynamicDrawUsage),
    )
    risingEmberGeo.setAttribute(
      'aColor',
      new BufferAttribute(this.risingEmberColors, 3).setUsage(DynamicDrawUsage),
    )

    this.risingEmberUniforms = {
      uMap: { value: this.vfxTextures.sparkCore },
      uOpacity: { value: 0 },
      uScale: { value: viewportPointScale },
    }
    this.risingEmberPoints = new Points(
      risingEmberGeo,
      createSoftParticleMaterial(this.risingEmberUniforms, true),
    )
    this.risingEmberPoints.name = 'Rising magma supply embers'
    this.risingEmberPoints.renderOrder = 5
    this.deepAscentGroup.add(this.risingEmberPoints)

    // =========================================================================
    // STAGE 5: TURBULENT CONDUIT GAS PARTICLES (THREE.Points, NO SPHERE MESHES)
    // =========================================================================
    const verifiedConduitPts: [number, number, number][] = [
      [-0.04, -0.58, 0.56],
      [-0.035, -0.45, 0.44],
      [0.002, -0.31, 0.3],
      [-0.014, -0.16, 0.265],
      [0.015, -0.02, 0.21],
      [0.023, 0.13, 0.168],
      [0.025, 0.27, 0.172],
      [0.03, 0.43, 0.174],
      [0.034, 0.56, 0.162],
      [0.048, 0.685, 0.056],
    ]
    this.mainConduitCurve = new CatmullRomCurve3(
      verifiedConduitPts.map(([x, y, z]) => this.mapPoint(x, y, z)),
    )

    const randGas = createRandom(5051)
    this.gasPositions = new Float32Array(CONDUIT_GAS_COUNT * 3)
    this.gasSizes = new Float32Array(CONDUIT_GAS_COUNT)
    this.gasAlphas = new Float32Array(CONDUIT_GAS_COUNT)
    const gasColors = new Float32Array(CONDUIT_GAS_COUNT * 3)

    for (let i = 0; i < CONDUIT_GAS_COUNT; i += 1) {
      const seed: ConduitGasSeed = {
        inPipe: i % 4 !== 0,
        phase: randGas(),
        speed: 0.22 + randGas() * 0.24,
        turbulenceFreq: 3.2 + randGas() * 3.6,
        turbulenceAmp: (0.014 + randGas() * 0.022) * this.avgScale,
        lateralOffset: (randGas() - 0.5) * 0.36,
        depthOffset: (randGas() - 0.5) * 0.12,
        baseSize: (0.038 + randGas() * 0.036) * this.avgScale,
      }
      this.gasSeeds.push(seed)
      this.gasSizes[i] = seed.baseSize
      // Soft semi-transparent warm sulfur-steam glow
      gasColors[i * 3] = 1.0
      gasColors[i * 3 + 1] = 0.84 + randGas() * 0.14
      gasColors[i * 3 + 2] = 0.58 + randGas() * 0.26
    }

    const gasGeo = new BufferGeometry()
    gasGeo.setAttribute(
      'position',
      new BufferAttribute(this.gasPositions, 3).setUsage(DynamicDrawUsage),
    )
    gasGeo.setAttribute(
      'aSize',
      new BufferAttribute(this.gasSizes, 1).setUsage(DynamicDrawUsage),
    )
    gasGeo.setAttribute(
      'aAlpha',
      new BufferAttribute(this.gasAlphas, 1).setUsage(DynamicDrawUsage),
    )
    gasGeo.setAttribute('aColor', new BufferAttribute(gasColors, 3))

    this.gasUniforms = {
      uMap: { value: this.vfxTextures.gasWisp },
      uOpacity: { value: 0 },
      uScale: { value: viewportPointScale },
    }
    this.gasPoints = new Points(
      gasGeo,
      createSoftParticleMaterial(this.gasUniforms, true),
    )
    this.gasPoints.name = 'Conduit turbulent gas particles'
    this.gasGroup.add(this.gasPoints)

    const randVapor = createRandom(9193)
    this.heatVaporPositions = new Float32Array(HEAT_VAPOR_COUNT * 3)
    this.heatVaporSizes = new Float32Array(HEAT_VAPOR_COUNT)
    this.heatVaporAlphas = new Float32Array(HEAT_VAPOR_COUNT)
    this.heatVaporColors = new Float32Array(HEAT_VAPOR_COUNT * 3)
    this.heatVaporRotations = new Float32Array(HEAT_VAPOR_COUNT)

    for (let i = 0; i < HEAT_VAPOR_COUNT; i += 1) {
      const seed: HeatVaporSeed = {
        phase: randVapor(),
        speed: 0.16 + randVapor() * 0.22,
        turbulenceFreq: 2.6 + randVapor() * 3.4,
        turbulenceAmp: (0.012 + randVapor() * 0.018) * this.avgScale,
        lateralOffset: (randVapor() - 0.5) * 0.26,
        depthOffset: (randVapor() - 0.5) * 0.12,
        baseSize: (0.045 + randVapor() * 0.045) * this.avgScale,
      }
      this.heatVaporSeeds.push(seed)
      this.heatVaporSizes[i] = seed.baseSize
      this.heatVaporColors[i * 3] = 1.0
      this.heatVaporColors[i * 3 + 1] = 0.72 + randVapor() * 0.14
      this.heatVaporColors[i * 3 + 2] = 0.64 + randVapor() * 0.14
    }

    const heatVaporGeo = new BufferGeometry()
    heatVaporGeo.setAttribute(
      'position',
      new BufferAttribute(this.heatVaporPositions, 3).setUsage(
        DynamicDrawUsage,
      ),
    )
    heatVaporGeo.setAttribute(
      'aSize',
      new BufferAttribute(this.heatVaporSizes, 1).setUsage(DynamicDrawUsage),
    )
    heatVaporGeo.setAttribute(
      'aAlpha',
      new BufferAttribute(this.heatVaporAlphas, 1).setUsage(DynamicDrawUsage),
    )
    heatVaporGeo.setAttribute(
      'aColor',
      new BufferAttribute(this.heatVaporColors, 3).setUsage(DynamicDrawUsage),
    )
    heatVaporGeo.setAttribute(
      'aRotation',
      new BufferAttribute(this.heatVaporRotations, 1).setUsage(
        DynamicDrawUsage,
      ),
    )

    this.heatVaporUniforms = {
      uMap: { value: this.vfxTextures.softCloud },
      uOpacity: { value: 0 },
      uScale: { value: viewportPointScale },
    }
    this.heatVaporPoints = new Points(
      heatVaporGeo,
      createSteamParticleMaterial(this.heatVaporUniforms),
    )
    this.heatVaporPoints.name = 'Rising heat vapor from magma chamber'
    this.heatVaporPoints.renderOrder = 7
    this.boilingGroup.add(this.heatVaporPoints)

    // =========================================================================
    // STAGE 6: CIRCULAR FADING SEISMIC WAVES & THIN CRATER SMOKE
    // =========================================================================
    const ringPlaneGeo = new PlaneGeometry(1, 1)
    ringPlaneGeo.rotateX(-Math.PI / 2)

    for (let i = 0; i < SEISMIC_RING_COUNT; i += 1) {
      const ringMat = new MeshBasicMaterial({
        map: this.vfxTextures.seismicRing,
        color: 0xffaa4c,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
      })
      const ringMesh = new Mesh(ringPlaneGeo, ringMat)
      ringMesh.name = `Circular seismic wave ring ${i + 1}`
      this.seismicRings.push(ringMesh)
      this.unrestGroup.add(ringMesh)
    }

    const randThinSmoke = createRandom(6077)
    this.thinSmokePositions = new Float32Array(THIN_SMOKE_COUNT * 3)
    this.thinSmokeSizes = new Float32Array(THIN_SMOKE_COUNT)
    this.thinSmokeAlphas = new Float32Array(THIN_SMOKE_COUNT)
    this.thinSmokeRotations = new Float32Array(THIN_SMOKE_COUNT)
    const thinSmokeHeats = new Float32Array(THIN_SMOKE_COUNT)

    for (let i = 0; i < THIN_SMOKE_COUNT; i += 1) {
      const seed: CloudParticleSeed = {
        angle: randThinSmoke() * Math.PI * 2,
        phase: randThinSmoke(),
        speed: 0.18 + randThinSmoke() * 0.16,
        spread: (0.04 + randThinSmoke() * 0.11) * this.avgScale,
        driftX: (0.08 + randThinSmoke() * 0.12) * this.scaleFactor.x,
        driftZ: (randThinSmoke() - 0.5) * 0.08 * this.scaleFactor.z,
        baseSize: (0.085 + randThinSmoke() * 0.075) * this.avgScale,
        spinSpeed: (randThinSmoke() - 0.5) * 0.8,
        initialRot: randThinSmoke() * Math.PI * 2,
      }
      this.thinSmokeSeeds.push(seed)
      this.thinSmokeSizes[i] = seed.baseSize
      thinSmokeHeats[i] = Math.max(0, 1 - i / THIN_SMOKE_COUNT) * 0.35
    }

    const thinSmokeGeo = new BufferGeometry()
    thinSmokeGeo.setAttribute(
      'position',
      new BufferAttribute(this.thinSmokePositions, 3).setUsage(DynamicDrawUsage),
    )
    thinSmokeGeo.setAttribute(
      'aSize',
      new BufferAttribute(this.thinSmokeSizes, 1).setUsage(DynamicDrawUsage),
    )
    thinSmokeGeo.setAttribute(
      'aAlpha',
      new BufferAttribute(this.thinSmokeAlphas, 1).setUsage(DynamicDrawUsage),
    )
    thinSmokeGeo.setAttribute('aHeat', new BufferAttribute(thinSmokeHeats, 1))
    thinSmokeGeo.setAttribute(
      'aRotation',
      new BufferAttribute(this.thinSmokeRotations, 1).setUsage(DynamicDrawUsage),
    )

    this.thinSmokeUniforms = {
      uMap: { value: this.vfxTextures.softCloud },
      uOpacity: { value: 0 },
      uScale: { value: viewportPointScale },
      uUnderGlow: { value: 0 },
      uLightColor: { value: new Color(0xe8e3dc) },
      uDarkColor: { value: new Color(0x8e877f) },
    }
    this.thinSmokePoints = new Points(
      thinSmokeGeo,
      createCloudPlumeMaterial(this.thinSmokeUniforms),
    )
    this.thinSmokePoints.name = 'Crater thin fumarole smoke points'
    this.unrestGroup.add(this.thinSmokePoints)

    // =========================================================================
    // STAGE 7A: BILLOWING ERUPTION SMOKE PLUME (THREE.Points, Soft Cloud Canvas 2D)
    // =========================================================================
    const randPlume = createRandom(7099)
    this.eruptionSmokePositions = new Float32Array(ERUPTION_SMOKE_COUNT * 3)
    this.eruptionSmokeSizes = new Float32Array(ERUPTION_SMOKE_COUNT)
    this.eruptionSmokeAlphas = new Float32Array(ERUPTION_SMOKE_COUNT)
    this.eruptionSmokeHeats = new Float32Array(ERUPTION_SMOKE_COUNT)
    this.eruptionSmokeRotations = new Float32Array(ERUPTION_SMOKE_COUNT)

    for (let i = 0; i < ERUPTION_SMOKE_COUNT; i += 1) {
      const seed: CloudParticleSeed = {
        angle: randPlume() * Math.PI * 2,
        phase: randPlume(),
        speed: 0.28 + randPlume() * 0.24,
        spread: (0.09 + randPlume() * 0.34) * this.avgScale,
        driftX: (0.12 + randPlume() * 0.16) * this.scaleFactor.x,
        driftZ: (randPlume() - 0.5) * 0.14 * this.scaleFactor.z,
        baseSize: (0.13 + randPlume() * 0.13) * this.avgScale,
        spinSpeed: (randPlume() - 0.5) * 1.15,
        initialRot: randPlume() * Math.PI * 2,
      }
      this.eruptionSmokeSeeds.push(seed)
      this.eruptionSmokeSizes[i] = seed.baseSize
    }

    const eruptionSmokeGeo = new BufferGeometry()
    eruptionSmokeGeo.setAttribute(
      'position',
      new BufferAttribute(this.eruptionSmokePositions, 3).setUsage(
        DynamicDrawUsage,
      ),
    )
    eruptionSmokeGeo.setAttribute(
      'aSize',
      new BufferAttribute(this.eruptionSmokeSizes, 1).setUsage(DynamicDrawUsage),
    )
    eruptionSmokeGeo.setAttribute(
      'aAlpha',
      new BufferAttribute(this.eruptionSmokeAlphas, 1).setUsage(
        DynamicDrawUsage,
      ),
    )
    eruptionSmokeGeo.setAttribute(
      'aHeat',
      new BufferAttribute(this.eruptionSmokeHeats, 1).setUsage(DynamicDrawUsage),
    )
    eruptionSmokeGeo.setAttribute(
      'aRotation',
      new BufferAttribute(this.eruptionSmokeRotations, 1).setUsage(
        DynamicDrawUsage,
      ),
    )

    this.eruptionSmokeUniforms = {
      uMap: { value: this.vfxTextures.softCloud },
      uOpacity: { value: 0 },
      uScale: { value: viewportPointScale },
      uUnderGlow: { value: 0 },
      uLightColor: { value: new Color(0x5c534c) },
      uDarkColor: { value: new Color(0x1f1b19) },
    }
    this.eruptionSmokePoints = new Points(
      eruptionSmokeGeo,
      createCloudPlumeMaterial(this.eruptionSmokeUniforms),
    )
    this.eruptionSmokePoints.name = 'Eruption billowing smoke cloud points'
    this.eruptionGroup.add(this.eruptionSmokePoints)

    // =========================================================================
    // STAGE 7B: BALLISTIC INCANDESCENT FIRE SPARKS / EJECTA (THREE.Points + Gravity)
    // =========================================================================
    const randSparks = createRandom(8811)
    this.ejectaPositions = new Float32Array(EJECTA_SPARK_COUNT * 3)
    this.ejectaSizes = new Float32Array(EJECTA_SPARK_COUNT)
    this.ejectaAlphas = new Float32Array(EJECTA_SPARK_COUNT)
    this.ejectaColors = new Float32Array(EJECTA_SPARK_COUNT * 3)

    for (let i = 0; i < EJECTA_SPARK_COUNT; i += 1) {
      const seed: EjectaSparkSeed = {
        angle: randSparks() * Math.PI * 2,
        phase: randSparks(),
        cycleDuration: 1.15 + randSparks() * 0.95,
        upwardSpeed: (0.88 + randSparks() * 0.72) * this.scaleFactor.y,
        outwardSpeed: (0.24 + randSparks() * 0.44) * this.avgScale,
        size: (0.042 + randSparks() * 0.044) * this.avgScale,
      }
      this.ejectaSeeds.push(seed)
      this.ejectaSizes[i] = seed.size
    }

    const ejectaGeo = new BufferGeometry()
    ejectaGeo.setAttribute(
      'position',
      new BufferAttribute(this.ejectaPositions, 3).setUsage(DynamicDrawUsage),
    )
    ejectaGeo.setAttribute(
      'aSize',
      new BufferAttribute(this.ejectaSizes, 1).setUsage(DynamicDrawUsage),
    )
    ejectaGeo.setAttribute(
      'aAlpha',
      new BufferAttribute(this.ejectaAlphas, 1).setUsage(DynamicDrawUsage),
    )
    ejectaGeo.setAttribute(
      'aColor',
      new BufferAttribute(this.ejectaColors, 3).setUsage(DynamicDrawUsage),
    )

    this.ejectaUniforms = {
      uMap: { value: this.vfxTextures.sparkCore },
      uOpacity: { value: 0 },
      uScale: { value: viewportPointScale },
    }
    this.ejectaSparkPoints = new Points(
      ejectaGeo,
      createSoftParticleMaterial(this.ejectaUniforms, true),
    )
    this.ejectaSparkPoints.name = 'Ballistic incandescent eruption sparks'
    this.eruptionGroup.add(this.ejectaSparkPoints)

    // =========================================================================
    // STAGE 7: 360 DEGREE VOLCANIC BOMBS (InstancedMesh, low-poly Icosahedron)
    // =========================================================================
    const bombGeometry = new IcosahedronGeometry(1, 1)
    const bombMaterial = new MeshStandardMaterial({
      color: 0xff4a10,
      emissive: 0xff7a20,
      emissiveIntensity: 1.85,
      roughness: 0.52,
      metalness: 0,
      flatShading: true,
    })
    this.volcanicBombInstances = new InstancedMesh(
      bombGeometry,
      bombMaterial,
      VOLCANIC_BOMB_COUNT,
    )
    this.volcanicBombInstances.name = 'Volcanic bomb ejecta'
    this.volcanicBombInstances.instanceMatrix.setUsage(DynamicDrawUsage)
    this.volcanicBombInstances.frustumCulled = false
    this.volcanicBombInstances.renderOrder = 9
    const randBomb = createRandom(8817)
    for (let i = 0; i < VOLCANIC_BOMB_COUNT; i += 1) {
      const seed: VolcanicBombSeed = {
        angle: randBomb() * Math.PI * 2,
        phase: randBomb(),
        cycleDuration: 2.9 + randBomb() * 1.8,
        upwardSpeed: (0.82 + randBomb() * 0.62) * this.avgScale,
        outwardSpeed: (0.22 + randBomb() * 0.36) * this.avgScale,
        scale: (0.018 + randBomb() * 0.018) * this.avgScale,
        spinSpeed: (randBomb() - 0.5) * 7.0,
      }
      this.volcanicBombSeeds.push(seed)
    }
    this.eruptionGroup.add(this.volcanicBombInstances)

    // =========================================================================
    // STAGE 7: ONE-TIME VOLCANIC ROCK DEBRIS BURST (36 Dodecahedron instances)
    // =========================================================================
    const debrisGeometry = new DodecahedronGeometry(1, 0)
    const debrisMaterial = new MeshStandardMaterial({
      color: 0x4a4038,
      emissive: 0x4b1208,
      emissiveIntensity: 0.36,
      roughness: 0.92,
      metalness: 0,
      flatShading: true,
    })
    this.volcanicRockDebrisInstances = new InstancedMesh(
      debrisGeometry,
      debrisMaterial,
      VOLCANIC_ROCK_DEBRIS_COUNT,
    )
    this.volcanicRockDebrisInstances.name =
      'Volcanic rock debris burst'
    this.volcanicRockDebrisInstances.instanceMatrix.setUsage(DynamicDrawUsage)
    this.volcanicRockDebrisInstances.frustumCulled = false
    this.volcanicRockDebrisInstances.renderOrder = 10

    const randDebris = createRandom(9927)
    for (let i = 0; i < VOLCANIC_ROCK_DEBRIS_COUNT; i += 1) {
      const seed: VolcanicRockDebrisSeed = {
        angle: randDebris() * Math.PI * 2,
        upwardSpeed: (1.05 + randDebris() * 0.78) * this.avgScale,
        outwardSpeed: (0.34 + randDebris() * 0.58) * this.avgScale,
        scaleX: (0.025 + randDebris() * 0.026) * this.avgScale,
        scaleY: (0.032 + randDebris() * 0.036) * this.avgScale,
        scaleZ: (0.022 + randDebris() * 0.029) * this.avgScale,
        spinSpeed: (randDebris() - 0.5) * 14.0,
        axisX: randDebris() - 0.5,
        axisZ: randDebris() - 0.5,
      }
      this.volcanicRockDebrisSeeds.push(seed)
    }
    this.eruptionGroup.add(this.volcanicRockDebrisInstances)

    // =========================================================================
    // STAGE 7: PYROCLASTIC SURGE PARTICLES DOWN THE LAVA SLOPE
    // =========================================================================
    this.pyroSurgePositions = new Float32Array(PYRO_SURGE_COUNT * 3)
    this.pyroSurgeSizes = new Float32Array(PYRO_SURGE_COUNT)
    this.pyroSurgeAlphas = new Float32Array(PYRO_SURGE_COUNT)
    this.pyroSurgeHeats = new Float32Array(PYRO_SURGE_COUNT)
    this.pyroSurgeRotations = new Float32Array(PYRO_SURGE_COUNT)
    const randSurge = createRandom(1771)
    for (let i = 0; i < PYRO_SURGE_COUNT; i += 1) {
      const seed: CloudParticleSeed = {
        angle: randSurge() * Math.PI * 2,
        phase: randSurge(),
        speed: 0.16 + randSurge() * 0.13,
        spread: (0.025 + randSurge() * 0.105) * this.avgScale,
        driftX: (0.035 + randSurge() * 0.09) * this.scaleFactor.x,
        driftZ: (randSurge() - 0.5) * 0.09 * this.scaleFactor.z,
        baseSize: (0.07 + randSurge() * 0.08) * this.avgScale,
        spinSpeed: (randSurge() - 0.5) * 0.75,
        initialRot: randSurge() * Math.PI * 2,
      }
      this.pyroSurgeSeeds.push(seed)
      this.pyroSurgeSizes[i] = seed.baseSize
    }

    const surgeGeo = new BufferGeometry()
    surgeGeo.setAttribute(
      'position',
      new BufferAttribute(this.pyroSurgePositions, 3).setUsage(
        DynamicDrawUsage,
      ),
    )
    surgeGeo.setAttribute(
      'aSize',
      new BufferAttribute(this.pyroSurgeSizes, 1).setUsage(DynamicDrawUsage),
    )
    surgeGeo.setAttribute(
      'aAlpha',
      new BufferAttribute(this.pyroSurgeAlphas, 1).setUsage(DynamicDrawUsage),
    )
    surgeGeo.setAttribute(
      'aHeat',
      new BufferAttribute(this.pyroSurgeHeats, 1).setUsage(DynamicDrawUsage),
    )
    surgeGeo.setAttribute(
      'aRotation',
      new BufferAttribute(this.pyroSurgeRotations, 1).setUsage(
        DynamicDrawUsage,
      ),
    )
    this.pyroSurgeUniforms = {
      uMap: { value: this.vfxTextures.softCloud },
      uOpacity: { value: 0 },
      uScale: { value: viewportPointScale },
      uUnderGlow: { value: 0 },
      uLightColor: { value: new Color(0xc2bbb3) },
      uDarkColor: { value: new Color(0x292724) },
    }
    this.pyroSurgePoints = new Points(
      surgeGeo,
      createCloudPlumeMaterial(this.pyroSurgeUniforms),
    )
    this.pyroSurgePoints.name = 'Pyroclastic slope surge particles'
    this.eruptionGroup.add(this.pyroSurgePoints)

    // =========================================================================
    // STAGE 7C: SLOPE-HUGGING LAVA FLOW TUBES (Animated UV-Scrolling Magma)
    // =========================================================================
    this.lavaUniforms = {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uIntensity: { value: 0 },
      uFlowSpeed: { value: 3.2 },
    }
    const lavaMaterial = createMoltenTubeMaterial(this.lavaUniforms, false)

    // Exact surface vertex contours measured on volcano-meshy-cutaway.glb slopes
    // so TubeGeometry hugs the mountain rock tightly without floating in mid-air.
    const verifiedSlopeLavaRoutes: Array<{
      pts: [number, number, number][]
      radius: number
    }> = [
      // Left-front exterior slope channel (azimuth ~152 deg)
      {
        radius: 0.024 * this.avgScale,
        pts: [
          [-0.145, 0.722, 0.095],
          [-0.202, 0.728, 0.128],
          [-0.288, 0.636, 0.158],
          [-0.382, 0.556, 0.216],
          [-0.544, 0.479, 0.245],
          [-0.682, 0.395, 0.371],
          [-0.73, 0.316, 0.463],
          [-0.86, 0.236, 0.532],
          [-0.922, 0.175, 0.602],
        ],
      },
      // Right-front exterior slope channel (azimuth ~24 deg)
      {
        radius: 0.022 * this.avgScale,
        pts: [
          [0.195, 0.72, 0.075],
          [0.298, 0.716, 0.115],
          [0.405, 0.639, 0.187],
          [0.496, 0.556, 0.172],
          [0.591, 0.478, 0.204],
          [0.703, 0.397, 0.252],
          [0.912, 0.315, 0.392],
          [0.915, 0.235, 0.484],
        ],
      },
      // Back-left exterior flank channel (azimuth ~-145 deg)
      {
        radius: 0.02 * this.avgScale,
        pts: [
          [-0.135, 0.715, -0.105],
          [-0.18, 0.718, -0.145],
          [-0.264, 0.637, -0.213],
          [-0.34, 0.556, -0.282],
          [-0.451, 0.475, -0.379],
          [-0.587, 0.4, -0.492],
          [-0.726, 0.315, -0.527],
          [-0.821, 0.236, -0.645],
        ],
      },
    ]

    verifiedSlopeLavaRoutes.forEach((route, idx) => {
      const curve = new CatmullRomCurve3(
        route.pts.map(([x, y, z]) => this.mapPoint(x, y, z)),
      )
      this.lavaRouteCurves.push(curve)
      const lavaMesh = new Mesh(
        new TubeGeometry(curve, 44, route.radius, 8, false),
        lavaMaterial,
      )
      lavaMesh.name = `Surface lava flow lobe ${idx + 1}`
      this.lavaMeshes.push(lavaMesh)
      this.eruptionGroup.add(lavaMesh)
    })

    // Initialize to Stage 1 (NORMAL, dormant)
    const initialSnapshot = this.controller.getSnapshot()
    this.currentWeights = { ...initialSnapshot.weights }
    this.applySnapshot(initialSnapshot)
  }

  get simulationState(): SimulationPlaybackState {
    return this.controller.playbackState
  }

  get currentStage(): GeologicalStageId {
    return this.controller.stage
  }

  getSnapshot(): GeologicalSimulationSnapshot {
    return this.controller.getSnapshot()
  }

  getSimulationRoot(): Group {
    return this.root
  }

  setExplorationMode(enabled: boolean): void {
    this.explorationMode = enabled
    if (enabled) {
      this.currentWeights = {
        ...computeTargetWeightsForStage('AKUMULASI_MAGMA', 1),
      }
      this.applyVisualState('paused', 'AKUMULASI_MAGMA', 0)
    }
  }

  getExplorationHotspotWorldPosition(
    position: readonly [number, number, number],
  ): Vector3 {
    const sourceFrame = this.glbShakeGroup.children[0]
    if (!sourceFrame) return new Vector3()
    const point = this.mapPoint(...position)
    this.root.updateMatrixWorld(true)
    return sourceFrame.localToWorld(point)
  }

  start(): GeologicalSimulationSnapshot {
    const snap = this.controller.start()
    this.lerpWeightsToward(snap.weights, 0.15)
    this.applySnapshot(snap)
    return snap
  }

  pause(): GeologicalSimulationSnapshot {
    const snap = this.controller.pause()
    this.applySnapshot(snap)
    return snap
  }

  resume(): GeologicalSimulationSnapshot {
    const snap = this.controller.resume()
    this.applySnapshot(snap)
    return snap
  }

  reset(): GeologicalSimulationSnapshot {
    const snap = this.controller.reset()
    this.animTime = 14.0
    this.currentWeights = { ...snap.weights }
    this.glbShakeGroup.position.set(0, 0, 0)
    this.applySnapshot(snap)
    return snap
  }

  previousStage(): GeologicalSimulationSnapshot {
    const snap = this.controller.previousStage()
    this.lerpWeightsToward(snap.weights, 0.18)
    this.applySnapshot(snap)
    return snap
  }

  nextStage(): GeologicalSimulationSnapshot {
    const snap = this.controller.nextStage()
    this.lerpWeightsToward(snap.weights, 0.18)
    this.applySnapshot(snap)
    return snap
  }

  goToStage(
    stage: GeologicalStageId,
    initialProgress = 0,
  ): GeologicalSimulationSnapshot {
    const snap = this.controller.goToStage(stage, initialProgress)
    this.lerpWeightsToward(snap.weights, 0.18)
    this.applySnapshot(snap)
    return snap
  }

  setDurationMultiplier(multiplier: number): GeologicalSimulationSnapshot {
    const snap = this.controller.setDurationMultiplier(multiplier)
    this.lerpWeightsToward(snap.weights, 0.2)
    this.applySnapshot(snap)
    return snap
  }

  update(deltaSeconds: number): GeologicalSimulationSnapshot {
    if (this.explorationMode) {
      this.applyVisualState('paused', 'AKUMULASI_MAGMA', 0)
      return this.controller.getSnapshot()
    }
    const dt = MathUtils.clamp(
      Number.isFinite(deltaSeconds) ? deltaSeconds : 0,
      0,
      0.05,
    )
    const snap = this.controller.update(dt)

    // Smooth frame-rate independent transitions via THREE.MathUtils.lerp
    const smoothFactor = dt > 0 ? 1 - Math.exp(-7.5 * dt) : 0.25
    this.lerpWeightsToward(snap.weights, smoothFactor)

    // Advance particle & shader animation clock only when actively running
    if (snap.playbackState === 'running') {
      const speedFactor = Math.max(0.45, this.currentWeights.particleSpeed)
      this.animTime += dt * speedFactor
    }

    this.applySnapshot(snap)
    return snap
  }

  dispose(): void {
    disposeObjectTree(this.root, this.preservedGlbTextures)
    this.vfxTextures.dispose()
  }

  private lerpWeightsToward(
    target: GeologicalVisualWeights,
    alpha: number,
  ): void {
    const t = MathUtils.clamp(alpha, 0, 1)
    const cur = this.currentWeights
    cur.magmaLevel = MathUtils.lerp(cur.magmaLevel, target.magmaLevel, t)
    cur.heat = MathUtils.lerp(cur.heat, target.heat, t)
    cur.mantleSilhouette = MathUtils.lerp(
      cur.mantleSilhouette,
      target.mantleSilhouette,
      t,
    )
    cur.subductionFlow = MathUtils.lerp(cur.subductionFlow, target.subductionFlow, t)
    cur.mantleGlow = MathUtils.lerp(cur.mantleGlow, target.mantleGlow, t)
    cur.deepMagmaAscent = MathUtils.lerp(
      cur.deepMagmaAscent,
      target.deepMagmaAscent,
      t,
    )
    cur.chamberPulse = MathUtils.lerp(cur.chamberPulse, target.chamberPulse, t)
    cur.gasBubbles = MathUtils.lerp(cur.gasBubbles, target.gasBubbles, t)
    cur.boilingBubbles = MathUtils.lerp(
      cur.boilingBubbles,
      target.boilingBubbles,
      t,
    )
    cur.heatVapor = MathUtils.lerp(cur.heatVapor, target.heatVapor, t)
    cur.seismicWaves = MathUtils.lerp(cur.seismicWaves, target.seismicWaves, t)
    cur.shakeIntensity = MathUtils.lerp(cur.shakeIntensity, target.shakeIntensity, t)
    cur.craterSmoke = MathUtils.lerp(cur.craterSmoke, target.craterSmoke, t)
    cur.ashColumn = MathUtils.lerp(cur.ashColumn, target.ashColumn, t)
    cur.ejectaIntensity = MathUtils.lerp(
      cur.ejectaIntensity,
      target.ejectaIntensity,
      t,
    )
    cur.lavaFlowProgress = MathUtils.lerp(
      cur.lavaFlowProgress,
      target.lavaFlowProgress,
      t,
    )
    cur.craterGlow = MathUtils.lerp(cur.craterGlow, target.craterGlow, t)
    cur.particleSpeed = MathUtils.lerp(cur.particleSpeed, target.particleSpeed, t)
  }

  private extractWorldScale(): number {
    const e = this.unifiedGroup.matrixWorld.elements
    const sx = Math.hypot(e[0], e[1], e[2])
    return sx > 1e-5 ? sx : 1
  }

  private applySnapshot(snapshot: GeologicalSimulationSnapshot): void {
    this.applyVisualState(
      snapshot.playbackState,
      snapshot.stage,
      snapshot.stageElapsedSeconds,
    )
  }

  private applyVisualState(
    playbackState: SimulationPlaybackState,
    stage: GeologicalStageId,
    stageElapsedSeconds: number,
  ): void {
    const w = this.currentWeights
    const t = this.animTime
    const worldScale = this.extractWorldScale()
    const viewportScale = computeViewportPointScale()

    if (this.explorationMode) {
      this.deepAscentGroup.visible = false
      this.chamberGroup.visible = false
      this.boilingGroup.visible = false
      this.gasGroup.visible = false
      this.unrestGroup.visible = false
      this.eruptionGroup.visible = false
    }

    // 0. Update custom onBeforeCompile uniforms on the .glb MeshStandardMaterial
    this.magmaShaderUniforms.uMagmaLevel.value = w.magmaLevel
    this.magmaShaderUniforms.uHeat.value = w.heat
    this.magmaShaderUniforms.uTime.value = t
    this.magmaShaderUniforms.uChurn.value = clamp01(
      w.boilingBubbles * 0.72 + w.heatVapor * 0.28,
    )
    this.magmaShaderUniforms.uBlowout.value =
      stage === 'ERUPSI'
        ? MathUtils.smoothstep(stageElapsedSeconds, 0.0, 0.65)
        : 0

    const initialBlastProgress =
      stage === 'ERUPSI'
        ? clamp01(stageElapsedSeconds / 1.8)
        : 1
    const initialBlastFactor = 1 - initialBlastProgress

    // Edifice micro-shake (Stage 6 subtle, Stage 7 stronger; returns smoothly to rest)
    if (w.shakeIntensity > 0.008 && playbackState === 'running') {
      const amp =
        (w.shakeIntensity * 0.011 + initialBlastFactor * 0.032) *
        this.avgScale
      const shakeX = Math.sin(t * 37.0) * amp + Math.cos(t * 53.0) * amp * 0.45
      const shakeY = Math.cos(t * 43.0) * amp * 0.55
      const shakeZ = Math.sin(t * 31.0 + 1.2) * amp * 0.6
      this.glbShakeGroup.position.set(
        MathUtils.lerp(this.glbShakeGroup.position.x, shakeX, 0.5),
        MathUtils.lerp(this.glbShakeGroup.position.y, shakeY, 0.5),
        MathUtils.lerp(this.glbShakeGroup.position.z, shakeZ, 0.5),
      )
    } else {
      this.glbShakeGroup.position.set(
        MathUtils.lerp(this.glbShakeGroup.position.x, 0, 0.35),
        MathUtils.lerp(this.glbShakeGroup.position.y, 0, 0.35),
        MathUtils.lerp(this.glbShakeGroup.position.z, 0, 0.35),
      )
    }

    this.initialBlastLight.visible = initialBlastFactor > 0.001
    this.initialBlastFlash.visible = initialBlastFactor > 0.001
    if (initialBlastFactor > 0.001) {
      this.initialBlastLight.distance = 2.4 * this.avgScale * worldScale
      this.initialBlastLight.intensity =
        initialBlastFactor * initialBlastFactor * 72
      ;(this.initialBlastFlash.material as SpriteMaterial).opacity =
        initialBlastFactor * 0.96
      const flashScale =
        (0.18 + initialBlastFactor * 0.72) * this.avgScale
      this.initialBlastFlash.scale.set(flashScale, flashScale, 1)
    } else {
      this.initialBlastLight.intensity = 0
      ;(this.initialBlastFlash.material as SpriteMaterial).opacity = 0
    }

    // 1. Subduction & Mantle X-Ray Hologram (Stage 1 dim/static -> Stage 2-7 active)
    const silVis = w.mantleSilhouette
    const flowVis = w.subductionFlow
    const meltVis = w.mantleGlow

    this.subductionGroup.visible =
      silVis > 0.01 || flowVis > 0.01 || meltVis > 0.01
    if (this.subductionGroup.visible) {
      this.mantleVolumeUniforms.uTime.value = t
      this.mantleVolumeUniforms.uVisibility.value = silVis
      this.mantleVolumeUniforms.uMeltGlow.value = meltVis

      this.tectonicSlabUniforms.uTime.value = t
      this.tectonicSlabUniforms.uSlabVisibility.value = silVis
      this.tectonicSlabUniforms.uFlowIntensity.value = flowVis
      this.tectonicSlabUniforms.uMeltGlow.value = meltVis

      this.tectonicSlabRimUniforms.uVisibility.value = silVis
      this.tectonicSlabRimUniforms.uFlowIntensity.value = flowVis

      // Focused Melting Zone at slab friction interface (off in Stage 1, grows & pulses in Stage 2-7)
      const hasMelt = meltVis > 0.015
      this.meltingZoneCoreMesh.visible = hasMelt
      this.mantleGlowSprite.visible = hasMelt
      if (hasMelt) {
        const meltPulse = 0.84 + 0.16 * Math.sin(t * 3.6)
        const meltGrowth = 0.48 + 0.52 * meltVis

        this.meltingZoneUniforms.uTime.value = t
        this.meltingZoneUniforms.uIntensity.value = meltVis
        this.meltingZoneCoreMesh.scale.set(
          0.44 * meltGrowth * this.scaleFactor.x,
          0.27 * meltGrowth * this.scaleFactor.y,
          1,
        )

        this.mantleGlowSprite.scale.set(
          0.56 * meltGrowth * meltPulse * this.scaleFactor.x,
          0.34 * meltGrowth * meltPulse * this.scaleFactor.y,
          1,
        )
        ;(this.mantleGlowSprite.material as SpriteMaterial).opacity =
          meltVis * 0.72 * meltPulse

        this.mantleLight.distance = 1.15 * this.avgScale * worldScale
        this.mantleLight.intensity = meltVis * 2.15 * meltPulse
      } else {
        this.mantleLight.intensity = 0
        ;(this.mantleGlowSprite.material as SpriteMaterial).opacity = 0
      }
    } else {
      this.mantleLight.intensity = 0
    }

    // 2. Stage 3-7: Wavy Magma Supply Tendrils (UV Scrolling) & Subtle Rising Embers
    const showDeepAscent =
      !this.explorationMode && w.deepMagmaAscent > 0.01
    this.deepAscentGroup.visible = showDeepAscent
    if (showDeepAscent) {
      this.deepFeederUniforms.uTime.value = t
      this.deepFeederUniforms.uProgress.value = clamp01(w.deepMagmaAscent * 1.03)
      this.deepFeederUniforms.uIntensity.value = clamp01(
        0.42 + w.deepMagmaAscent * 0.58,
      )
      this.risingEmberUniforms.uScale.value = viewportScale
      this.updateRisingEmbers(t, w.deepMagmaAscent)
    } else {
      this.risingEmberPoints.visible = false
    }

    // 3. Stage 4+: Magma Chamber Pulsing PointLight & Halo
    const showChamberGlow =
      !this.explorationMode &&
      (w.chamberPulse > 0.01 || w.heat > 0.75)
    this.chamberGroup.visible = showChamberGlow
    if (showChamberGlow) {
      const pulse = 0.8 + 0.2 * Math.sin(t * 3.2)
      const lightStrength = Math.max(
        w.chamberPulse,
        clamp01((w.heat - 0.75) / 1.25),
      )
      this.chamberLight.distance = 1.45 * this.avgScale * worldScale
      this.chamberLight.intensity = lightStrength * (2.6 + w.heat * 0.45) * pulse
      ;(this.chamberGlowSprite.material as SpriteMaterial).opacity =
        lightStrength * 0.34 * pulse
      this.chamberGlowSprite.visible = lightStrength > 0.02
    } else {
      this.chamberLight.intensity = 0
    }

    // 4. Stage 3-7: Chamber boiling bubbles and rising heat vapor
    const showBoiling =
      !this.explorationMode &&
      (w.boilingBubbles > 0.01 || w.heatVapor > 0.01)
    this.boilingGroup.visible = showBoiling
    if (showBoiling) {
      this.boilingBubbleUniforms.uScale.value = viewportScale
      this.heatVaporUniforms.uScale.value = viewportScale
      this.updateBoilingBubbles(t, w.boilingBubbles)
      this.updateBoilingDomes(t, w.boilingBubbles)
      this.updateHeatVapor(t, w.heatVapor)
    } else {
      this.boilingBubblePoints.visible = false
      this.boilingDomeInstances.visible = false
      this.boilingDomeSparkPoints.visible = false
      this.heatVaporPoints.visible = false
    }

    // 5. Stage 5+: Turbulent Conduit Gas Particles
    const showGas = !this.explorationMode && w.gasBubbles > 0.01
    this.gasGroup.visible = showGas
    if (showGas) {
      this.gasUniforms.uScale.value = viewportScale
      this.updateConduitGas(t, w.gasBubbles, w.magmaLevel)
    }

    // 6. Stage 6-7: Circular Fading Seismic Waves & Thin Crater Smoke
    const showUnrest =
      !this.explorationMode &&
      (w.seismicWaves > 0.01 || w.craterSmoke > 0.01)
    this.unrestGroup.visible = showUnrest
    if (showUnrest) {
      this.updateSeismicRings(t, w.seismicWaves)
      this.thinSmokeUniforms.uScale.value = viewportScale
      this.updateThinCraterSmoke(t, w.craterSmoke, w.craterGlow)
    }

    // 7. Stage 7: Eruption Cloud Plume, Ballistic Fire Sparks, & Slope Lava Flows
    const showEruption =
      !this.explorationMode &&
      (w.craterGlow > 0.01 ||
        w.ashColumn > 0.01 ||
        w.ejectaIntensity > 0.01 ||
        w.lavaFlowProgress > 0.005 ||
        initialBlastFactor > 0.001)
    this.eruptionGroup.visible = showEruption
    if (showEruption) {
      const craterFlicker = 0.86 + 0.14 * Math.sin(t * 8.2)
      this.craterLight.distance = 1.9 * this.avgScale * worldScale
      this.craterLight.intensity = w.craterGlow * 3.8 * craterFlicker
      ;(this.craterGlowSprite.material as SpriteMaterial).opacity =
        w.craterGlow * 0.56 * craterFlicker
      this.craterGlowSprite.visible = w.craterGlow > 0.02

      this.eruptionSmokeUniforms.uScale.value = viewportScale
      this.updateEruptionSmoke(
        t,
        w.ashColumn,
        w.craterGlow,
        initialBlastFactor,
      )

      this.ejectaUniforms.uScale.value = viewportScale
      this.updateEjectaSparks(
        t,
        w.ejectaIntensity,
        initialBlastFactor,
      )
      this.updateVolcanicBombs(
        t,
        w.ejectaIntensity,
        initialBlastFactor,
      )
      this.updatePyroSurge(
        t,
        w.ashColumn,
        w.lavaFlowProgress,
        initialBlastFactor,
      )
      this.updateRockDebris(stageElapsedSeconds)

      const showLava = w.lavaFlowProgress > 0.005
      for (const lavaMesh of this.lavaMeshes) {
        lavaMesh.visible = showLava
      }
      this.lavaUniforms.uTime.value = t
      this.lavaUniforms.uProgress.value = w.lavaFlowProgress
      this.lavaUniforms.uIntensity.value = clamp01(
        0.45 + w.lavaFlowProgress * 0.75,
      )
    } else {
      this.craterLight.intensity = 0
      this.volcanicBombInstances.visible = false
      this.volcanicRockDebrisInstances.visible = false
      this.pyroSurgePoints.visible = false
    }
  }

  private updateRisingEmbers(time: number, ascentProgress: number): void {
    const visible = ascentProgress > 0.02
    this.risingEmberPoints.visible = visible
    if (!visible) return

    this.risingEmberUniforms.uOpacity.value = clamp01(ascentProgress * 0.92)
    const posAttr = this.risingEmberPoints.geometry.getAttribute('position')
    const sizeAttr = this.risingEmberPoints.geometry.getAttribute('aSize')
    const alphaAttr = this.risingEmberPoints.geometry.getAttribute('aAlpha')
    const colorAttr = this.risingEmberPoints.geometry.getAttribute('aColor')

    const maxSpan = clamp01(ascentProgress)

    for (let i = 0; i < RISING_EMBER_COUNT; i += 1) {
      const s = this.risingEmberSeeds[i]
      const cycle = (time * s.speed + s.phase) % 1
      const curveT = cycle * maxSpan
      const curve = this.deepTendrilCurves[s.tendrilIndex]
      const pt = curve.getPoint(curveT, this.scratchVec)

      const swayX =
        Math.sin(time * s.swayFreq + s.phase * 12.0 + cycle * 6.0) * s.swayAmp
      const idx = i * 3
      this.risingEmberPositions[idx] = pt.x + swayX
      this.risingEmberPositions[idx + 1] = pt.y
      this.risingEmberPositions[idx + 2] =
        pt.z + s.depthJitter + 0.04 * this.scaleFactor.z

      this.risingEmberSizes[i] = s.size * (1.1 - cycle * 0.35)
      this.risingEmberAlphas[i] = Math.sin(cycle * Math.PI) * 0.88

      // Bright golden ember near melting zone warming to rich orange-red near chamber base
      this.risingEmberColors[idx] = 1.0
      this.risingEmberColors[idx + 1] = MathUtils.lerp(0.82, 0.32, cycle)
      this.risingEmberColors[idx + 2] = MathUtils.lerp(0.28, 0.04, cycle)
    }

    posAttr.needsUpdate = true
    sizeAttr.needsUpdate = true
    alphaAttr.needsUpdate = true
    colorAttr.needsUpdate = true
  }

  private updateBoilingBubbles(time: number, intensity: number): void {
    const visible = intensity > 0.015
    this.boilingBubblePoints.visible = visible
    if (!visible) return

    this.boilingBubbleUniforms.uOpacity.value = clamp01(
      0.72 + intensity * 0.28,
    )
    const posAttr = this.boilingBubblePoints.geometry.getAttribute('position')
    const sizeAttr = this.boilingBubblePoints.geometry.getAttribute('aSize')
    const alphaAttr = this.boilingBubblePoints.geometry.getAttribute('aAlpha')
    const activeCount = Math.round(
      BOILING_BUBBLE_COUNT * MathUtils.clamp(intensity * 1.18, 0.16, 1),
    )
    const speedMultiplier = 0.55 + intensity * 1.2

    for (let i = 0; i < BOILING_BUBBLE_COUNT; i += 1) {
      const s = this.boilingBubbleSeeds[i]
      const cycle =
        (time * s.speed * speedMultiplier + s.phase) % 1
      const active = i < activeCount
      const grow = MathUtils.clamp(cycle / 0.42, 0, 1)
      const popFade =
        cycle < 0.82 ? 1 : MathUtils.clamp((1 - cycle) / 0.18, 0, 1)
      const wobble =
        Math.sin(time * 5.6 + s.phase * 18.0) * s.wobble
      const base = this.mapPoint(
        -0.05 + s.offsetX,
        -0.61 + 0.012 * grow,
        0.56 + s.offsetZ,
      )
      const idx = i * 3

      this.boilingBubblePositions[idx] = base.x + wobble
      this.boilingBubblePositions[idx + 1] =
        base.y + 0.018 * grow
      this.boilingBubblePositions[idx + 2] =
        base.z + Math.cos(time * 4.8 + s.phase * 13.0) * s.wobble * 0.55
      this.boilingBubbleSizes[i] =
        s.baseSize * (0.18 + grow * 0.82)
      this.boilingBubbleAlphas[i] =
        active ? grow * popFade * MathUtils.clamp(intensity * 1.18, 0.35, 1) : 0
    }

    posAttr.needsUpdate = true
    sizeAttr.needsUpdate = true
    alphaAttr.needsUpdate = true
  }

  private updateBoilingDomes(time: number, intensity: number): void {
    const visible = intensity > 0.015
    this.boilingDomeInstances.visible = visible
    this.boilingDomeSparkPoints.visible = visible
    if (!visible) return

    const activeCount = Math.round(
      BOILING_DOME_COUNT *
        MathUtils.clamp(0.22 + intensity * 1.05, 0.22, 1),
    )
    const speedMultiplier = 0.55 + intensity * 1.35
    this.boilingDomeQuaternion.identity()

    for (let i = 0; i < BOILING_DOME_COUNT; i += 1) {
      const seed = this.boilingDomeSeeds[i]
      const cycle =
        (time * seed.speed * speedMultiplier + seed.phase) % 1
      const active = i < activeCount
      const rise = MathUtils.smoothstep(0.0, 0.48, cycle)
      const expand = MathUtils.smoothstep(0.48, 0.82, cycle)
      const popped = cycle >= 0.82
      const scale =
        active && !popped
          ? seed.baseScale * (0.08 + rise * 0.58 + expand * 0.72)
          : 0
      const base = this.mapPoint(
        -0.05 + seed.offsetX,
        -0.61,
        0.56 + seed.offsetZ,
      )

      this.boilingDomePosition.set(
        base.x,
        base.y + rise * 0.018 * this.scaleFactor.y,
        base.z,
      )
      this.boilingDomeScale.set(scale, scale, scale)
      this.boilingDomeMatrix.compose(
        this.boilingDomePosition,
        this.boilingDomeQuaternion,
        this.boilingDomeScale,
      )
      this.boilingDomeInstances.setMatrixAt(i, this.boilingDomeMatrix)
    }
    this.boilingDomeInstances.instanceMatrix.needsUpdate = true

    const posAttr = this.boilingDomeSparkPoints.geometry.getAttribute('position')
    const sizeAttr = this.boilingDomeSparkPoints.geometry.getAttribute('aSize')
    const alphaAttr = this.boilingDomeSparkPoints.geometry.getAttribute('aAlpha')
    this.boilingDomeSparkUniforms.uOpacity.value = clamp01(
      0.55 + intensity * 0.45,
    )

    for (let i = 0; i < BOILING_DOME_SPARK_COUNT; i += 1) {
      const seed = this.boilingDomeSparkSeeds[i]
      const dome = this.boilingDomeSeeds[seed.domeIndex]
      const cycle =
        (time * dome.speed * speedMultiplier + dome.phase) % 1
      const popPhase = MathUtils.clamp((cycle - 0.82) / 0.18, 0, 1)
      const life = MathUtils.clamp(
        (popPhase - seed.offset) / 0.22,
        0,
        1,
      )
      const base = this.mapPoint(
        -0.05 + dome.offsetX,
        -0.61,
        0.56 + dome.offsetZ,
      )
      const idx = i * 3

      this.boilingDomeSparkPositions[idx] =
        base.x +
        seed.lateral * (1 + life * 2.4) +
        Math.sin(time * 8.0 + seed.phase * 12.0) * life * 0.008
      this.boilingDomeSparkPositions[idx + 1] =
        base.y + 0.018 + life * (0.055 + intensity * 0.045)
      this.boilingDomeSparkPositions[idx + 2] =
        base.z +
        Math.cos(time * 7.0 + seed.phase * 11.0) * life * 0.006
      this.boilingDomeSparkSizes[i] =
        (0.012 + seed.phase * 0.012) *
        this.avgScale *
        (1.0 - life * 0.55)
      this.boilingDomeSparkAlphas[i] =
        cycle >= 0.82
          ? Math.sin(life * Math.PI) * clamp01(intensity * 1.25)
          : 0
    }

    posAttr.needsUpdate = true
    sizeAttr.needsUpdate = true
    alphaAttr.needsUpdate = true
  }

  private updateHeatVapor(time: number, intensity: number): void {
    const visible = intensity > 0.015
    this.heatVaporPoints.visible = visible
    if (!visible) return

    this.heatVaporUniforms.uOpacity.value = clamp01(
      0.35 + intensity * 0.20,
    )
    const posAttr = this.heatVaporPoints.geometry.getAttribute('position')
    const sizeAttr = this.heatVaporPoints.geometry.getAttribute('aSize')
    const alphaAttr = this.heatVaporPoints.geometry.getAttribute('aAlpha')
    const rotationAttr =
      this.heatVaporPoints.geometry.getAttribute('aRotation')
    const activeCount = Math.round(
      HEAT_VAPOR_COUNT * MathUtils.clamp(0.34 + intensity * 0.66, 0.32, 1),
    )
    const maxCurveSpan = MathUtils.clamp(0.22 + intensity * 0.78, 0.22, 1)
    const speedMultiplier = 0.55 + intensity * 1.2

    for (let i = 0; i < HEAT_VAPOR_COUNT; i += 1) {
      const s = this.heatVaporSeeds[i]
      const cycle =
        (time * s.speed * speedMultiplier + s.phase) % 1
      const curveT = cycle * maxCurveSpan
      const pt = this.mainConduitCurve.getPoint(curveT, this.scratchVec)
      const swayX =
        Math.sin(time * s.turbulenceFreq + s.phase * 15.0 + cycle * 7.0) *
        s.turbulenceAmp *
        (0.55 + cycle * 0.9)
      const swayZ =
        Math.cos(time * s.turbulenceFreq * 0.82 + s.phase * 11.0) *
        s.turbulenceAmp *
        0.55
      const idx = i * 3
      const active = i < activeCount

      this.heatVaporPositions[idx] =
        pt.x +
        s.lateralOffset * (1 - cycle) +
        swayX
      this.heatVaporPositions[idx + 1] = pt.y
      this.heatVaporPositions[idx + 2] =
        pt.z +
        s.depthOffset * (1 - cycle) +
        swayZ
      this.heatVaporSizes[i] =
        s.baseSize * (0.78 + cycle * 2.15)
      this.heatVaporAlphas[i] =
        active
          ? Math.sin(cycle * Math.PI) *
            MathUtils.clamp(intensity * 0.78, 0.16, 0.82)
          : 0
      this.heatVaporRotations[i] =
        time * (0.18 + s.speed * 0.42) + s.phase * Math.PI * 2
    }

    posAttr.needsUpdate = true
    sizeAttr.needsUpdate = true
    alphaAttr.needsUpdate = true
    rotationAttr.needsUpdate = true
  }

  private updateConduitGas(
    time: number,
    intensity: number,
    magmaLevel: number,
  ): void {
    const visible = intensity > 0.015
    this.gasPoints.visible = visible
    if (!visible) return

    this.gasUniforms.uOpacity.value = clamp01(intensity * 0.85)
    const posAttr = this.gasPoints.geometry.getAttribute('position')
    const sizeAttr = this.gasPoints.geometry.getAttribute('aSize')
    const alphaAttr = this.gasPoints.geometry.getAttribute('aAlpha')
    const maxCurveSpan = MathUtils.clamp((magmaLevel - 0.35) / 0.62, 0.25, 0.98)

    for (let i = 0; i < CONDUIT_GAS_COUNT; i += 1) {
      const s = this.gasSeeds[i]
      const cycle = (time * s.speed + s.phase) % 1

      if (s.inPipe) {
        const curveT = cycle * maxCurveSpan
        const pt = this.mainConduitCurve.getPoint(curveT, this.scratchVec)
        const turbX =
          Math.sin(time * s.turbulenceFreq + s.phase * 14.0 + cycle * 8.0) *
          s.turbulenceAmp *
          (0.6 + cycle * 0.9)
        const turbZ =
          Math.cos(time * (s.turbulenceFreq * 0.82) + s.phase * 11.0) *
          s.turbulenceAmp *
          0.55

        const idx = i * 3
        this.gasPositions[idx] = pt.x + turbX
        this.gasPositions[idx + 1] = pt.y
        this.gasPositions[idx + 2] =
          pt.z + turbZ + 0.018 * this.scaleFactor.z
      } else {
        // Exsolution rising from upper magma chamber into pipe throat
        const x =
          -0.05 +
          s.lateralOffset * (1 - cycle * 0.72) +
          Math.sin(time * s.turbulenceFreq + i) * 0.018
        const y = -0.62 + cycle * 0.44
        const z = 0.52 + s.depthOffset
        const pt = this.mapPoint(x, y, z)
        const idx = i * 3
        this.gasPositions[idx] = pt.x
        this.gasPositions[idx + 1] = pt.y
        this.gasPositions[idx + 2] = pt.z
      }

      // Gas bubbles expand softly as confining pressure decreases upward
      this.gasSizes[i] = s.baseSize * (0.72 + cycle * 1.15)
      this.gasAlphas[i] = Math.sin(cycle * Math.PI) * 0.78
    }

    posAttr.needsUpdate = true
    sizeAttr.needsUpdate = true
    alphaAttr.needsUpdate = true
  }

  private updateSeismicRings(time: number, intensity: number): void {
    const visible = intensity > 0.015
    const epicenterHeights = [-0.08, 0.16, 0.38, 0.56]

    for (let i = 0; i < SEISMIC_RING_COUNT; i += 1) {
      const ring = this.seismicRings[i]
      ring.visible = visible
      if (!visible) continue

      const cycle = (time * 0.58 + i / SEISMIC_RING_COUNT) % 1
      const yLocal = epicenterHeights[i % epicenterHeights.length]
      const center = this.mapPoint(0.02, yLocal, 0.14)
      ring.position.copy(center)
      ring.rotation.z = Math.sin(i * 1.7) * 0.08

      const diameter = (0.28 + cycle * 1.38) * this.scaleFactor.x
      ring.scale.set(diameter, diameter, diameter)

      const fadeOut = (1 - cycle) * Math.sin(Math.min(1, cycle * 2.4) * (Math.PI * 0.5))
      ring.material.opacity = fadeOut * 0.68 * intensity
    }
  }

  private updateThinCraterSmoke(
    time: number,
    intensity: number,
    craterGlow: number,
  ): void {
    const visible = intensity > 0.015
    this.thinSmokePoints.visible = visible
    if (!visible) return

    this.thinSmokeUniforms.uOpacity.value = clamp01(intensity * 0.68)
    this.thinSmokeUniforms.uUnderGlow.value = craterGlow * 0.55

    const vent = this.mapPoint(0.048, 0.708, 0.046)
    const riseHeight = (0.34 + intensity * 0.44) * this.scaleFactor.y
    const posAttr = this.thinSmokePoints.geometry.getAttribute('position')
    const sizeAttr = this.thinSmokePoints.geometry.getAttribute('aSize')
    const alphaAttr = this.thinSmokePoints.geometry.getAttribute('aAlpha')
    const rotAttr = this.thinSmokePoints.geometry.getAttribute('aRotation')

    for (let i = 0; i < THIN_SMOKE_COUNT; i += 1) {
      const s = this.thinSmokeSeeds[i]
      const cycle = (time * s.speed + s.phase) % 1
      const radial = s.spread * (0.2 + cycle * 1.45)
      const sway = Math.sin(time * 1.4 + s.phase * 9.0 + cycle * 4.0) * 0.025 * this.scaleFactor.x

      const idx = i * 3
      this.thinSmokePositions[idx] =
        vent.x + Math.cos(s.angle) * radial + s.driftX * cycle * cycle + sway
      this.thinSmokePositions[idx + 1] = vent.y + cycle * riseHeight
      this.thinSmokePositions[idx + 2] =
        vent.z + Math.sin(s.angle) * radial + s.driftZ * cycle

      this.thinSmokeSizes[i] = s.baseSize * (0.65 + cycle * 1.65)
      // Smooth fade-in at crater mouth and complete fade-out as wisp rises
      const fadeIn = MathUtils.smoothstep(cycle, 0.0, 0.16)
      const fadeOut = 1 - MathUtils.smoothstep(cycle, 0.35, 1.0)
      this.thinSmokeAlphas[i] = fadeIn * fadeOut * 0.65
      this.thinSmokeRotations[i] = s.initialRot + time * s.spinSpeed
    }

    posAttr.needsUpdate = true
    sizeAttr.needsUpdate = true
    alphaAttr.needsUpdate = true
    rotAttr.needsUpdate = true
  }

  private updateEruptionSmoke(
    time: number,
    intensity: number,
    craterGlow: number,
    blastFactor: number,
  ): void {
    const visible = intensity > 0.015
    this.eruptionSmokePoints.visible = visible
    if (!visible) return

    this.eruptionSmokeUniforms.uOpacity.value = clamp01(intensity * 0.92)
    this.eruptionSmokeUniforms.uUnderGlow.value = craterGlow

    const vent = this.mapPoint(0.048, 0.712, 0.046)
    const plumeHeight =
      (0.58 + intensity * 0.96 + blastFactor * 0.82) *
      this.scaleFactor.y

    const posAttr = this.eruptionSmokePoints.geometry.getAttribute('position')
    const sizeAttr = this.eruptionSmokePoints.geometry.getAttribute('aSize')
    const alphaAttr = this.eruptionSmokePoints.geometry.getAttribute('aAlpha')
    const heatAttr = this.eruptionSmokePoints.geometry.getAttribute('aHeat')
    const rotAttr = this.eruptionSmokePoints.geometry.getAttribute('aRotation')

    for (let i = 0; i < ERUPTION_SMOKE_COUNT; i += 1) {
      const s = this.eruptionSmokeSeeds[i]
      const cycle =
        (time * s.speed * (1 + blastFactor * 0.42) + s.phase) % 1
      const umbrella =
        cycle > 0.58 ? Math.pow((cycle - 0.58) / 0.42, 1.3) * 1.95 : 0
      const radial = s.spread * (0.14 + cycle * 0.82 + umbrella * 0.78)
      const swirl = s.angle + time * 0.32 * (1 - cycle * 0.55)

      const idx = i * 3
      this.eruptionSmokePositions[idx] =
        vent.x + Math.cos(swirl) * radial + s.driftX * cycle * cycle
      this.eruptionSmokePositions[idx + 1] =
        vent.y + Math.pow(cycle, 0.84) * plumeHeight
      this.eruptionSmokePositions[idx + 2] =
        vent.z + Math.sin(swirl) * radial + s.driftZ * cycle

      // Expands up to ~3.1x as it billows upward, then fades out smoothly
      this.eruptionSmokeSizes[i] = s.baseSize * (0.62 + cycle * 2.45)
      const fadeIn = MathUtils.smoothstep(cycle, 0.0, 0.12)
      const fadeOut = 1 - MathUtils.smoothstep(cycle, 0.42, 1.0)
      this.eruptionSmokeAlphas[i] = fadeIn * fadeOut * 0.86
      this.eruptionSmokeHeats[i] = Math.pow(1 - cycle, 2.4)
      this.eruptionSmokeRotations[i] = s.initialRot + time * s.spinSpeed
    }

    posAttr.needsUpdate = true
    sizeAttr.needsUpdate = true
    alphaAttr.needsUpdate = true
    heatAttr.needsUpdate = true
    rotAttr.needsUpdate = true
  }

  private updateEjectaSparks(
    time: number,
    intensity: number,
    blastFactor: number,
  ): void {
    const visible = intensity > 0.015
    this.ejectaSparkPoints.visible = visible
    if (!visible) return

    this.ejectaUniforms.uOpacity.value = clamp01(intensity)
    const vent = this.mapPoint(0.048, 0.718, 0.046)
    const gravity = 1.55 * this.scaleFactor.y
    const floorY = this.mapPoint(0, 0.05, 0).y

    const posAttr = this.ejectaSparkPoints.geometry.getAttribute('position')
    const sizeAttr = this.ejectaSparkPoints.geometry.getAttribute('aSize')
    const alphaAttr = this.ejectaSparkPoints.geometry.getAttribute('aAlpha')
    const colorAttr = this.ejectaSparkPoints.geometry.getAttribute('aColor')

    for (let i = 0; i < EJECTA_SPARK_COUNT; i += 1) {
      const s = this.ejectaSeeds[i]
      const age = (time + s.phase * s.cycleDuration) % s.cycleDuration
      const progress = age / s.cycleDuration

      const horiz = s.outwardSpeed * (0.6 + 0.4 * intensity) * age
      const y =
        vent.y +
        s.upwardSpeed *
          (0.68 + 0.32 * intensity + blastFactor * 1.9) *
          age -
        0.5 * gravity * age * age

      const idx = i * 3
      this.ejectaPositions[idx] = vent.x + Math.cos(s.angle) * horiz
      this.ejectaPositions[idx + 1] = Math.max(floorY, y)
      this.ejectaPositions[idx + 2] = vent.z + Math.sin(s.angle) * horiz

      if (y <= floorY) {
        this.ejectaAlphas[i] = 0
      } else {
        const sparkFade = 1 - MathUtils.smoothstep(progress, 0.58, 1.0)
        this.ejectaAlphas[i] = sparkFade * 0.96
      }

      this.ejectaSizes[i] = s.size * (1.05 - progress * 0.45)

      // White-yellow incandescent core cooling to fiery orange-red ember
      this.ejectaColors[idx] = 1.0
      this.ejectaColors[idx + 1] = MathUtils.lerp(0.92, 0.24, progress)
      this.ejectaColors[idx + 2] = MathUtils.lerp(0.52, 0.03, progress)
    }

    posAttr.needsUpdate = true
    sizeAttr.needsUpdate = true
    alphaAttr.needsUpdate = true
    colorAttr.needsUpdate = true
  }

  private updateVolcanicBombs(
    time: number,
    intensity: number,
    blastFactor: number,
  ): void {
    const visible = intensity > 0.015 || blastFactor > 0.001
    this.volcanicBombInstances.visible = visible
    if (!visible) return

    const vent = this.mapPoint(0.048, 0.73, 0.046)
    const floorY = this.mapPoint(0, 0.05, 0).y
    const gravity = 1.35 * this.scaleFactor.y
    const speedFactor = 0.72 + intensity * 0.48
    this.volcanicBombQuaternion.identity()

    for (let i = 0; i < VOLCANIC_BOMB_COUNT; i += 1) {
      const seed = this.volcanicBombSeeds[i]
      const age =
        (time * speedFactor + seed.phase * seed.cycleDuration) %
        seed.cycleDuration
      const horizontal = seed.outwardSpeed * age
      const y =
        vent.y +
        seed.upwardSpeed * age -
        0.5 * gravity * age * age
      const active = y > floorY
      const scale = active ? seed.scale : 0

      this.volcanicBombPosition.set(
        vent.x + Math.cos(seed.angle) * horizontal,
        Math.max(floorY, y),
        vent.z + Math.sin(seed.angle) * horizontal,
      )
      this.volcanicBombScale.set(scale, scale, scale)
      this.volcanicBombAxis.set(
        Math.cos(seed.angle),
        0.35,
        Math.sin(seed.angle),
      ).normalize()
      this.volcanicBombQuaternion.setFromAxisAngle(
        this.volcanicBombAxis,
        time * seed.spinSpeed,
      )
      this.volcanicBombMatrix.compose(
        this.volcanicBombPosition,
        this.volcanicBombQuaternion,
        this.volcanicBombScale,
      )
      this.volcanicBombInstances.setMatrixAt(i, this.volcanicBombMatrix)
    }
    this.volcanicBombInstances.instanceMatrix.needsUpdate = true
  }

  private updateRockDebris(stageElapsedSeconds: number): void {
    const age = Math.max(0, stageElapsedSeconds)
    const visible = age < 5.2
    this.volcanicRockDebrisInstances.visible = visible
    if (!visible) return

    const vent = this.mapPoint(0.048, 0.73, 0.046)
    const floorY = this.mapPoint(0, -0.78, 0).y
    const gravity = 1.48 * this.scaleFactor.y

    for (let i = 0; i < VOLCANIC_ROCK_DEBRIS_COUNT; i += 1) {
      const seed = this.volcanicRockDebrisSeeds[i]
      const horizontal = seed.outwardSpeed * age
      const y =
        vent.y +
        seed.upwardSpeed * age -
        0.5 * gravity * age * age
      const active = y > floorY
      const fade = 1 - MathUtils.smoothstep(age, 4.3, 5.2)

      this.volcanicRockDebrisPosition.set(
        vent.x + Math.cos(seed.angle) * horizontal,
        Math.max(floorY, y),
        vent.z + Math.sin(seed.angle) * horizontal,
      )
      this.volcanicRockDebrisScale.set(
        active ? seed.scaleX * fade : 0,
        active ? seed.scaleY * fade : 0,
        active ? seed.scaleZ * fade : 0,
      )
      this.volcanicRockDebrisAxis.set(
        seed.axisX,
        0.35,
        seed.axisZ,
      ).normalize()
      this.volcanicRockDebrisQuaternion.setFromAxisAngle(
        this.volcanicRockDebrisAxis,
        age * seed.spinSpeed,
      )
      this.volcanicRockDebrisMatrix.compose(
        this.volcanicRockDebrisPosition,
        this.volcanicRockDebrisQuaternion,
        this.volcanicRockDebrisScale,
      )
      this.volcanicRockDebrisInstances.setMatrixAt(
        i,
        this.volcanicRockDebrisMatrix,
      )
    }
    this.volcanicRockDebrisInstances.instanceMatrix.needsUpdate = true
  }

  private updatePyroSurge(
    time: number,
    ashIntensity: number,
    lavaProgress: number,
    blastFactor: number,
  ): void {
    const intensity = clamp01(
      ashIntensity * 0.48 + lavaProgress * 0.52 + blastFactor * 0.42,
    )
    const visible = intensity > 0.015
    this.pyroSurgePoints.visible = visible
    if (!visible) return

    this.pyroSurgeUniforms.uOpacity.value = clamp01(
      0.28 + intensity * 0.58,
    )
    this.pyroSurgeUniforms.uUnderGlow.value =
      0.22 + blastFactor * 0.68
    const posAttr = this.pyroSurgePoints.geometry.getAttribute('position')
    const sizeAttr = this.pyroSurgePoints.geometry.getAttribute('aSize')
    const alphaAttr = this.pyroSurgePoints.geometry.getAttribute('aAlpha')
    const heatAttr = this.pyroSurgePoints.geometry.getAttribute('aHeat')
    const rotAttr = this.pyroSurgePoints.geometry.getAttribute('aRotation')

    for (let i = 0; i < PYRO_SURGE_COUNT; i += 1) {
      const s = this.pyroSurgeSeeds[i]
      const routeIndex = i % this.lavaRouteCurves.length
      const curve = this.lavaRouteCurves[routeIndex]
      const cycle =
        (time * s.speed * (1 + blastFactor * 0.45) + s.phase) % 1
      const curveT = MathUtils.clamp(cycle * lavaProgress, 0, 1)
      const pt = curve.getPoint(curveT, this.scratchVec)
      const swirl =
        s.angle + time * (0.25 + blastFactor * 0.35) * (1 - cycle * 0.45)
      const radial = s.spread * (0.35 + cycle * 1.1)
      const idx = i * 3

      this.pyroSurgePositions[idx] =
        pt.x +
        Math.cos(swirl) * radial +
        s.driftX * cycle
      this.pyroSurgePositions[idx + 1] =
        pt.y + 0.012 * this.scaleFactor.y + cycle * 0.032 * this.scaleFactor.y
      this.pyroSurgePositions[idx + 2] =
        pt.z +
        Math.sin(swirl) * radial +
        s.driftZ * cycle
      this.pyroSurgeSizes[i] =
        s.baseSize * (0.72 + cycle * 2.05)
      const fadeIn = MathUtils.smoothstep(cycle, 0.0, 0.14)
      const fadeOut = 1 - MathUtils.smoothstep(cycle, 0.5, 1.0)
      this.pyroSurgeAlphas[i] =
        fadeIn * fadeOut * MathUtils.clamp(intensity * 0.92, 0.1, 0.92)
      this.pyroSurgeHeats[i] = Math.pow(1 - cycle, 2.1)
      this.pyroSurgeRotations[i] =
        s.initialRot + time * s.spinSpeed
    }

    posAttr.needsUpdate = true
    sizeAttr.needsUpdate = true
    alphaAttr.needsUpdate = true
    heatAttr.needsUpdate = true
    rotAttr.needsUpdate = true
  }
}
