import {
  AdditiveBlending,
  Box3,
  BoxGeometry,
  ConeGeometry,
  DodecahedronGeometry,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  NormalBlending,
  Object3D,
  PointLight,
  Points,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  TubeGeometry,
  Vector3,
  type WebGLProgramParametersWithUniforms,
  type WebGLRenderer,
} from 'three'
import { describe, expect, it } from 'vitest'
import {
  GEOLOGICAL_STAGE_ORDER,
  GEOLOGICAL_STAGES,
  GeologicalSimulationController,
  STAGE_SHADER_SPECS,
} from './geologicalSimulation'
import {
  A01_SOURCE_AXIS,
  CUTAWAY_ANGLE,
  getVolcanoPlacement,
  normalizeVolcanoModel,
  VolcanoArScene,
} from './volcanoArScene'

function createAuditedMeshyMockModel(): { group: Group; mesh: Mesh } {
  const geo = new BoxGeometry(1.899512, 1.650534, 1.761681)
  geo.translate(-0.001934, -0.002443, -0.00179)
  const mat = new MeshStandardMaterial({ color: 0x6b5c4d })
  const mesh = new Mesh(geo, mat)
  mesh.name = 'Mesh_0'
  const group = new Group()
  group.add(mesh)
  return { group, mesh }
}

describe('Coordinate normalization and AR placement', () => {
  it('keeps the audited Y-up volcano model upright', () => {
    const model = new Group()
    model.add(new Mesh(new BoxGeometry(2, 1, 3), new MeshStandardMaterial()))

    const normalized = normalizeVolcanoModel(model, A01_SOURCE_AXIS)
    const bounds = normalized.bounds

    expect(A01_SOURCE_AXIS).toBe('y')
    expect(CUTAWAY_ANGLE).toBeGreaterThan(Math.PI / 2)
    expect(normalized.frame.rotation.x).toBeCloseTo(0)
    expect(bounds.min.y).toBeCloseTo(-0.5)
    expect(bounds.max.y).toBeCloseTo(0.5)
    expect(bounds.getSize(new Vector3()).z).toBeCloseTo(3)
  })

  it('normalizes a Z-up source to Y-up without changing its geometry', () => {
    const model = new Group()
    model.add(new Mesh(new BoxGeometry(2, 1, 3), new MeshStandardMaterial()))
    const normalized = normalizeVolcanoModel(model, 'z')
    const size = normalized.bounds.getSize(new Vector3())

    expect(normalized.frame.rotation.x).toBeCloseTo(-Math.PI / 2)
    expect(size.x).toBeCloseTo(2)
    expect(size.y).toBeCloseTo(3)
    expect(size.z).toBeCloseTo(1)
  })

  it('places the audited Meshy GLB bounds cleanly on the target plane', () => {
    const bounds = new Box3(
      new Vector3(-0.95169, -0.82771, -0.88263),
      new Vector3(0.947822, 0.822824, 0.879052),
    )

    const placement = getVolcanoPlacement(bounds)

    expect(placement.offset.x).toBeCloseTo(0.001934, 4)
    expect(placement.offset.y).toBeCloseTo(0.82771, 4)
    expect(placement.offset.z).toBeCloseTo(0.001789, 4)
    expect(placement.scale).toBeCloseTo(0.66 / 1.899512, 4)
  })

  it('rejects empty or flat model bounds', () => {
    expect(() => getVolcanoPlacement(new Box3())).toThrow(
      'Model GLB tidak memiliki geometri',
    )
    expect(() =>
      getVolcanoPlacement(new Box3(new Vector3(0, 0, 0), new Vector3(1, 1, 0))),
    ).toThrow('ukuran geometri yang tidak valid')
  })
})

describe('7-stage geological state machine & shader target specs', () => {
  it('defines all 7 stages with exact magmaLevel and heat targets', () => {
    expect(GEOLOGICAL_STAGE_ORDER).toEqual([
      'NORMAL',
      'PEMBENTUKAN_MAGMA',
      'PERGERAKAN_MAGMA',
      'AKUMULASI_MAGMA',
      'PENINGKATAN_TEKANAN',
      'AKTIVITAS_VULKANIK',
      'ERUPSI',
    ])
    expect(GEOLOGICAL_STAGES).toHaveLength(7)

    expect(STAGE_SHADER_SPECS.NORMAL).toEqual({ magmaLevel: 0.0, heat: 0.0 })
    expect(STAGE_SHADER_SPECS.PEMBENTUKAN_MAGMA).toEqual({
      magmaLevel: 0.25,
      heat: 0.5,
    })
    expect(STAGE_SHADER_SPECS.PERGERAKAN_MAGMA).toEqual({
      magmaLevel: 0.4,
      heat: 1.0,
    })
    expect(STAGE_SHADER_SPECS.AKUMULASI_MAGMA).toEqual({
      magmaLevel: 0.55,
      heat: 1.5,
    })
    expect(STAGE_SHADER_SPECS.PENINGKATAN_TEKANAN).toEqual({
      magmaLevel: 0.78,
      heat: 1.9,
    })
    expect(STAGE_SHADER_SPECS.AKTIVITAS_VULKANIK).toEqual({
      magmaLevel: 0.95,
      heat: 2.3,
    })
    expect(STAGE_SHADER_SPECS.ERUPSI).toEqual({ magmaLevel: 1.0, heat: 3.0 })
  })

  it('does not auto-start and supports start, pause, resume, prev, next, jump, reset, and duration scaling', () => {
    const ctrl = new GeologicalSimulationController()
    expect(ctrl.stage).toBe('NORMAL')
    expect(ctrl.playbackState).toBe('idle')

    ctrl.update(1.0)
    expect(ctrl.stage).toBe('NORMAL')
    expect(ctrl.getSnapshot().stageProgress).toBe(0)

    const scaled = ctrl.setDurationMultiplier(0.5)
    expect(scaled.durationMultiplier).toBeCloseTo(0.5)
    expect(scaled.stageDurationSeconds).toBeCloseTo(
      GEOLOGICAL_STAGES[0].defaultDurationSeconds * 0.5,
    )

    expect(ctrl.start().playbackState).toBe('running')
    for (let i = 0; i < 30; i += 1) ctrl.update(0.05)
    const paused = ctrl.pause()
    expect(paused.playbackState).toBe('paused')
    const frozenElapsed = paused.stageElapsedSeconds
    ctrl.update(0.05)
    expect(ctrl.getSnapshot().stageElapsedSeconds).toBeCloseTo(frozenElapsed)
    expect(ctrl.resume().playbackState).toBe('running')

    const next = ctrl.nextStage()
    expect(next.stage).toBe('PEMBENTUKAN_MAGMA')
    expect(next.playbackState).toBe('paused')
    const prev = ctrl.previousStage()
    expect(prev.stage).toBe('NORMAL')

    ctrl.goToStage('AKTIVITAS_VULKANIK', 0.5)
    expect(ctrl.stage).toBe('AKTIVITAS_VULKANIK')
    const resetSnap = ctrl.reset()
    expect(resetSnap.stage).toBe('NORMAL')
    expect(resetSnap.playbackState).toBe('idle')
    expect(resetSnap.stageProgress).toBe(0)
  })

  it('progresses sequentially through all 7 stages to completion', () => {
    const ctrl = new GeologicalSimulationController()
    ctrl.setDurationMultiplier(0.5)
    ctrl.start()

    const visitedStages: string[] = [ctrl.stage]
    for (let step = 0; step < 1200; step += 1) {
      const snap = ctrl.update(0.05)
      if (visitedStages[visitedStages.length - 1] !== snap.stage) {
        visitedStages.push(snap.stage)
      }
      if (snap.playbackState === 'complete') break
    }

    expect(visitedStages).toEqual([...GEOLOGICAL_STAGE_ORDER])
    expect(ctrl.playbackState).toBe('complete')
    const finalWeights = ctrl.getSnapshot().weights
    expect(finalWeights.magmaLevel).toBeCloseTo(1.0)
    expect(finalWeights.heat).toBeCloseTo(3.0)
    expect(finalWeights.ashColumn).toBeGreaterThan(0.9)
    expect(finalWeights.ejectaIntensity).toBeGreaterThan(0.9)
    expect(finalWeights.lavaFlowProgress).toBeGreaterThan(0.9)
  })
})

describe('VolcanoArScene custom GLB shader, mobile WebAR VFX, and unified grouping', () => {
  it('keeps exploration mode calm while retaining the subduction zone', () => {
    const { group } = createAuditedMeshyMockModel()
    const scene = new VolcanoArScene(group)
    expect(scene.getSimulationRoot()).toBe(scene.root)
    scene.setExplorationMode(true)
    scene.update(0.033)

    const subduction = scene.unifiedGroup.getObjectByName(
      'Stage 2 Subduction flow and mantle melt',
    )!
    const deepAscent = scene.unifiedGroup.getObjectByName(
      'Stage 3 Deep magma ascent tubes',
    )!
    const boiling = scene.unifiedGroup.getObjectByName(
      'Stage 3-7 Magma boiling bubbles and heat vapor',
    )!
    const eruption = scene.unifiedGroup.getObjectByName(
      'Stage 7 Eruption smoke, sparks, and lava flows',
    )!

    expect(subduction.visible).toBe(true)
    expect(deepAscent.visible).toBe(false)
    expect(boiling.visible).toBe(false)
    expect(eruption.visible).toBe(false)
    expect(scene.magmaShaderUniforms.uMagmaLevel.value).toBeGreaterThan(0.5)
    expect(scene.magmaShaderUniforms.uHeat.value).toBeGreaterThan(1.4)
    expect(
      scene.getExplorationHotspotWorldPosition([0.048, 0.73, 0.05]).length(),
    ).toBeGreaterThan(0)

    scene.dispose()
  })

  it('injects custom onBeforeCompile magma shader onto GLB MeshStandardMaterial without stacking primitive spheres/cones/boxes', () => {
    const { group, mesh } = createAuditedMeshyMockModel()
    const originalVertexCount = mesh.geometry.attributes.position.count

    const scene = new VolcanoArScene(group)

    expect(mesh.geometry.attributes.position.count).toBe(originalVertexCount)
    expect(mesh.material).toBeInstanceOf(MeshStandardMaterial)

    // Verify onBeforeCompile injects vLocalPos, uMagmaLevel, uHeat, uTime, dormant dimming & emissive glow
    const upgradedMat = mesh.material as MeshStandardMaterial
    const mockShader = {
      uniforms: {},
      vertexShader: '#include <common>\nvoid main() {\n#include <begin_vertex>\n}',
      fragmentShader:
        '#include <common>\nvoid main() {\n#include <map_fragment>\n#include <emissivemap_fragment>\n}',
    } as unknown as WebGLProgramParametersWithUniforms

    upgradedMat.onBeforeCompile(mockShader, {} as WebGLRenderer)
    expect(mockShader.uniforms.uMagmaLevel).toBe(
      scene.magmaShaderUniforms.uMagmaLevel,
    )
    expect(mockShader.uniforms.uHeat).toBe(scene.magmaShaderUniforms.uHeat)
    expect(mockShader.uniforms.uTime).toBe(scene.magmaShaderUniforms.uTime)
    expect(mockShader.uniforms.uChurn).toBe(
      scene.magmaShaderUniforms.uChurn,
    )
    expect(mockShader.uniforms.uBlowout).toBe(
      scene.magmaShaderUniforms.uBlowout,
    )
    expect(mockShader.vertexShader).toContain('varying vec3 vLocalPos;')
    expect(mockShader.vertexShader).toContain('vLocalPos = position;')
    expect(mockShader.vertexShader).toContain('vChamberMask')
    expect(mockShader.vertexShader).toContain('vBlowoutMask')
    expect(mockShader.fragmentShader).toContain('uniform float uMagmaLevel;')
    expect(mockShader.fragmentShader).toContain('vDormantBasalt')
    expect(mockShader.fragmentShader).toContain('vFbmField')
    expect(mockShader.fragmentShader).toContain('vCharredRock')
    expect(mockShader.fragmentShader).toContain('totalEmissiveRadiance +=')

    // Ensure NO stacked primitive spheres, icosahedrons, cones, or extruded boxes exist in the VFX tree
    const proceduralRoot = scene.unifiedGroup.getObjectByName(
      'Procedural geological simulation systems',
    )!
    expect(proceduralRoot).toBeInstanceOf(Group)
    proceduralRoot.traverse((node) => {
      if (
        node instanceof Mesh &&
        node.name !== 'Magma chamber boiling domes' &&
        node.name !== 'Volcanic bomb ejecta'
      ) {
        expect(node.geometry).not.toBeInstanceOf(SphereGeometry)
        expect(node.geometry).not.toBeInstanceOf(IcosahedronGeometry)
        expect(node.geometry).not.toBeInstanceOf(ConeGeometry)
        expect(node.geometry).not.toBeInstanceOf(ExtrudeGeometry)
      }
    })

    // Ensure both GLB model and all VFX systems share the single unified THREE.Group parent
    expect(mesh.parent?.parent?.parent?.parent).toBe(scene.unifiedGroup)
    expect(proceduralRoot.parent).toBe(scene.unifiedGroup)

    // Verify mobile-optimized X-Ray Subduction & Mantle hologram, THREE.Points, Additive Sprites, PointLight, and UV-scrolling TubeGeometry
    const mantleVolume = scene.unifiedGroup.getObjectByName(
      'Mantle X-Ray gradient volume',
    ) as Mesh
    const tectonicSlab = scene.unifiedGroup.getObjectByName(
      'Curved subducting tectonic slab',
    ) as Mesh
    const tectonicSlabRim = scene.unifiedGroup.getObjectByName(
      'Tectonic slab glowing rim wireframe',
    ) as LineSegments
    const meltingZoneCore = scene.unifiedGroup.getObjectByName(
      'Focused slab friction melting zone',
    ) as Mesh
    const mantleLight = scene.unifiedGroup.getObjectByName(
      'Melting zone local PointLight',
    ) as PointLight
    const ascentTube1 = scene.unifiedGroup.getObjectByName(
      'Deep magma ascent tube 1',
    ) as Mesh
    const ascentTube3 = scene.unifiedGroup.getObjectByName(
      'Deep magma ascent tube 3',
    ) as Mesh
    const risingEmbers = scene.unifiedGroup.getObjectByName(
      'Rising magma supply embers',
    ) as Points
    const chamberLight = scene.unifiedGroup.getObjectByName(
      'Magma chamber reflection PointLight',
    ) as PointLight
    const chamberSprite = scene.unifiedGroup.getObjectByName(
      'Magma chamber atmospheric glow sprite',
    ) as Sprite
    const conduitGas = scene.unifiedGroup.getObjectByName(
      'Conduit turbulent gas particles',
    ) as Points
    const boilingBubbles = scene.unifiedGroup.getObjectByName(
      'Magma chamber boiling bubbles',
    ) as Points
    const heatVapor = scene.unifiedGroup.getObjectByName(
      'Rising heat vapor from magma chamber',
    ) as Points
    const boilingDomes = scene.unifiedGroup.getObjectByName(
      'Magma chamber boiling domes',
    ) as InstancedMesh
    const domeSparks = scene.unifiedGroup.getObjectByName(
      'Popping lava dome sparks',
    ) as Points
    const seismicRing = scene.unifiedGroup.getObjectByName(
      'Circular seismic wave ring 1',
    ) as Mesh
    const thinSmoke = scene.unifiedGroup.getObjectByName(
      'Crater thin fumarole smoke points',
    ) as Points
    const eruptionSmoke = scene.unifiedGroup.getObjectByName(
      'Eruption billowing smoke cloud points',
    ) as Points
    const ejectaSparks = scene.unifiedGroup.getObjectByName(
      'Ballistic incandescent eruption sparks',
    ) as Points
    const lavaTube = scene.unifiedGroup.getObjectByName(
      'Surface lava flow lobe 1',
    ) as Mesh
    const volcanicBombs = scene.unifiedGroup.getObjectByName(
      'Volcanic bomb ejecta',
    ) as InstancedMesh
    const rockDebris = scene.unifiedGroup.getObjectByName(
      'Volcanic rock debris burst',
    ) as InstancedMesh
    const pyroSurge = scene.unifiedGroup.getObjectByName(
      'Pyroclastic slope surge particles',
    ) as Points
    const initialBlastLight = scene.unifiedGroup.getObjectByName(
      'Initial eruption blast PointLight',
    ) as PointLight
    const initialBlastFlash = scene.unifiedGroup.getObjectByName(
      'Initial eruption blast flash sprite',
    ) as Sprite

    expect(mantleVolume).toBeInstanceOf(Mesh)
    expect(mantleVolume.material).toBeInstanceOf(ShaderMaterial)
    expect(tectonicSlab).toBeInstanceOf(Mesh)
    expect(tectonicSlab.material).toBeInstanceOf(ShaderMaterial)
    expect(tectonicSlabRim).toBeInstanceOf(LineSegments)
    expect(meltingZoneCore).toBeInstanceOf(Mesh)
    expect((meltingZoneCore.material as ShaderMaterial).blending).toBe(
      AdditiveBlending,
    )
    expect(mantleLight).toBeInstanceOf(PointLight)
    expect(ascentTube1.geometry).toBeInstanceOf(TubeGeometry)
    expect(ascentTube3.geometry).toBeInstanceOf(TubeGeometry)
    expect(ascentTube1.material).toBeInstanceOf(ShaderMaterial)
    expect(chamberLight).toBeInstanceOf(PointLight)
    expect(chamberSprite).toBeInstanceOf(Sprite)
    expect(chamberSprite.material.blending).toBe(AdditiveBlending)
    expect(chamberSprite.material.depthWrite).toBe(false)
    expect(boilingDomes).toBeInstanceOf(InstancedMesh)
    expect(boilingDomes.count).toBe(10)
    expect(boilingDomes.geometry).toBeInstanceOf(SphereGeometry)
    expect(boilingDomes.material).toBeInstanceOf(MeshStandardMaterial)
    expect(domeSparks).toBeInstanceOf(Points)
    expect((heatVapor.material as ShaderMaterial).blending).toBe(
      NormalBlending,
    )

    for (const pts of [
      risingEmbers,
      conduitGas,
      boilingBubbles,
      heatVapor,
      domeSparks,
      thinSmoke,
      eruptionSmoke,
      ejectaSparks,
    ]) {
      expect(pts).toBeInstanceOf(Points)
      const ptMat = pts.material as ShaderMaterial
      expect(ptMat.transparent).toBe(true)
      expect(ptMat.depthWrite).toBe(false)
    }

    expect(seismicRing).toBeInstanceOf(Mesh)
    expect(lavaTube.geometry).toBeInstanceOf(TubeGeometry)
    expect(lavaTube.material).toBeInstanceOf(ShaderMaterial)
    expect(volcanicBombs).toBeInstanceOf(InstancedMesh)
    expect(volcanicBombs.count).toBe(24)
    expect(volcanicBombs.geometry).toBeInstanceOf(IcosahedronGeometry)
    expect(rockDebris).toBeInstanceOf(InstancedMesh)
    expect(rockDebris.count).toBe(36)
    expect(rockDebris.geometry).toBeInstanceOf(DodecahedronGeometry)
    expect(pyroSurge).toBeInstanceOf(Points)
    expect(initialBlastLight).toBeInstanceOf(PointLight)
    expect(initialBlastFlash).toBeInstanceOf(Sprite)
    expect(initialBlastFlash.material.blending).toBe(AdditiveBlending)

    // Stage 1 Normal: slab & mantle volume dimly visible, while flow lines, melting zone, and rising tendrils are OFF
    const subductionGroup = scene.unifiedGroup.getObjectByName(
      'Stage 2 Subduction flow and mantle melt',
    )!
    const deepAscentGroup = scene.unifiedGroup.getObjectByName(
      'Stage 3 Deep magma ascent tubes',
    )!
    const boilingGroup = scene.unifiedGroup.getObjectByName(
      'Stage 3-7 Magma boiling bubbles and heat vapor',
    )!
    expect(subductionGroup.visible).toBe(true)
    expect(meltingZoneCore.visible).toBe(false)
    expect(mantleLight.intensity).toBe(0)
    expect(deepAscentGroup.visible).toBe(false)
    expect(boilingGroup.visible).toBe(false)

    // Stage 2 Pembentukan: slab flow lines & focused melting zone active, rising tendrils still off
    scene.goToStage('PEMBENTUKAN_MAGMA', 1.0)
    for (let i = 0; i < 30; i += 1) scene.update(0.033)
    expect(meltingZoneCore.visible).toBe(true)
    expect(mantleLight.intensity).toBeGreaterThan(0.5)
    expect(deepAscentGroup.visible).toBe(false)
    expect(boilingGroup.visible).toBe(false)

    // Stage 3 Pergerakan: wavy magma tendrils & rising embers turn on
    scene.goToStage('PERGERAKAN_MAGMA', 1.0)
    for (let i = 0; i < 30; i += 1) scene.update(0.033)
    expect(deepAscentGroup.visible).toBe(true)
    expect(risingEmbers.visible).toBe(true)
    expect(boilingGroup.visible).toBe(true)
    expect(boilingBubbles.visible).toBe(true)
    expect(heatVapor.visible).toBe(true)
    expect(boilingDomes.visible).toBe(true)
    expect(volcanicBombs.visible).toBe(false)
    expect(rockDebris.visible).toBe(false)
    expect(pyroSurge.visible).toBe(false)

    // Stage 7: initial blast flash/light is active at entry and resets after 1.8 s.
    const eruptionEntry = scene.goToStage('ERUPSI')
    expect(eruptionEntry.weights.lavaFlowProgress).toBe(0)
    scene.start()
    scene.update(0.033)
    expect(initialBlastLight.intensity).toBeGreaterThan(60)
    expect(initialBlastFlash.visible).toBe(true)
    expect(volcanicBombs.visible).toBe(true)
    expect(rockDebris.visible).toBe(true)
    expect(scene.magmaShaderUniforms.uBlowout.value).toBeLessThan(0.1)
    expect(pyroSurge.visible).toBe(true)

    for (let i = 0; i < 60; i += 1) scene.update(0.033)
    expect(initialBlastLight.intensity).toBe(0)
    expect(initialBlastFlash.visible).toBe(false)
    expect(scene.magmaShaderUniforms.uBlowout.value).toBeGreaterThan(0.99)

    scene.reset()
    expect(rockDebris.visible).toBe(false)
    expect(scene.magmaShaderUniforms.uBlowout.value).toBeCloseTo(0)
    scene.goToStage('ERUPSI')
    scene.start()
    scene.update(0.033)
    expect(initialBlastLight.intensity).toBeGreaterThan(60)
    expect(initialBlastFlash.visible).toBe(true)
    expect(rockDebris.visible).toBe(true)

    scene.dispose()
  })

  it('smoothly lerps shader uniforms, PointLight intensities, and micro-shake across all 7 stages while keeping root anchor invariant', () => {
    const { group } = createAuditedMeshyMockModel()
    const scene = new VolcanoArScene(group)

    const countNodes = (root: Object3D): number => {
      let count = 0
      root.traverse(() => {
        count += 1
      })
      return count
    }

    const initialNodeCount = countNodes(scene.root)
    const initialPos = scene.root.position.clone()
    const initialRot = scene.root.rotation.clone()
    const initialScale = scene.root.scale.clone()

    // Stage 1 Normal: dormant (uMagmaLevel = 0, uHeat = 0)
    expect(scene.magmaShaderUniforms.uMagmaLevel.value).toBeCloseTo(0.0)
    expect(scene.magmaShaderUniforms.uHeat.value).toBeCloseTo(0.0)

    // Jump through each stage and verify smooth MathUtils.lerp convergence & zero scene graph allocations
    for (const stageId of GEOLOGICAL_STAGE_ORDER) {
      scene.goToStage(stageId, 1.0)
      scene.start()
      for (let frame = 0; frame < 35; frame += 1) {
        scene.update(0.033)
      }
      expect(countNodes(scene.root)).toBe(initialNodeCount)
      expect(scene.root.position).toEqual(initialPos)
      expect(scene.root.rotation.x).toBeCloseTo(initialRot.x)
      expect(scene.root.rotation.y).toBeCloseTo(initialRot.y)
      expect(scene.root.rotation.z).toBeCloseTo(initialRot.z)
      expect(scene.root.scale).toEqual(initialScale)
    }

    // At Stage 7 Eruption, magmaLevel -> 1.0 and heat -> 3.0
    expect(scene.magmaShaderUniforms.uMagmaLevel.value).toBeGreaterThan(0.95)
    expect(scene.magmaShaderUniforms.uHeat.value).toBeGreaterThan(2.8)

    // Reset restores dormant Stage 1 state cleanly
    scene.reset()
    expect(scene.magmaShaderUniforms.uMagmaLevel.value).toBeCloseTo(0.0)
    expect(scene.magmaShaderUniforms.uHeat.value).toBeCloseTo(0.0)

    scene.dispose()
  })
})
