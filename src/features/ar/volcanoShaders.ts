import {
  AdditiveBlending,
  Color,
  DoubleSide,
  type Material,
  MeshStandardMaterial,
  NormalBlending,
  ShaderMaterial,
  type Texture,
} from 'three'

export interface VolcanoMagmaUniforms {
  uMagmaLevel: { value: number }
  uHeat: { value: number }
  uTime: { value: number }
  uChurn: { value: number }
  uBlowout: { value: number }
}

export interface MantleVolumeUniforms {
  uTime: { value: number }
  uVisibility: { value: number }
  uMeltGlow: { value: number }
}

export interface TectonicSlabUniforms {
  uTime: { value: number }
  uSlabVisibility: { value: number }
  uFlowIntensity: { value: number }
  uMeltGlow: { value: number }
}

export interface TectonicSlabRimUniforms {
  uVisibility: { value: number }
  uFlowIntensity: { value: number }
}

export interface MeltingZoneUniforms {
  uTime: { value: number }
  uIntensity: { value: number }
}

export interface MoltenTubeUniforms {
  uTime: { value: number }
  uProgress: { value: number }
  uIntensity: { value: number }
  uFlowSpeed: { value: number }
}

export interface SoftParticleUniforms {
  uMap: { value: Texture }
  uOpacity: { value: number }
  uScale: { value: number }
}

export interface CloudPlumeUniforms {
  uMap: { value: Texture }
  uOpacity: { value: number }
  uScale: { value: number }
  uUnderGlow: { value: number }
  uLightColor: { value: Color }
  uDarkColor: { value: Color }
}

/**
 * Injects an auto-masking vertical magma progression shader into the Meshy AI
 * volcano GLB's MeshStandardMaterial via onBeforeCompile.
 *
 * - Masks baked orange/red magma pixels in the chamber, main conduit, and lateral sills/dikes,
 *   plus seamless continuity up the carved upper conduit throat to the crater lip.
 * - Stage 1 (uMagmaLevel = 0, uHeat = 0): dims baked orange magma into cold dormant basaltic rock.
 * - Stages 2-7: smoothly illuminates magma from bottom to top via vLocalPos.y, uMagmaLevel (0..1),
 *   uHeat (0..3), and uTime convective pulsing without stacking primitive meshes.
 */
export function applyVolcanoMagmaShader(
  sourceMaterial: Material,
  sharedUniforms: VolcanoMagmaUniforms,
): MeshStandardMaterial {
  const material =
    sourceMaterial instanceof MeshStandardMaterial
      ? sourceMaterial.clone()
      : new MeshStandardMaterial()

  material.userData.magmaUniforms = sharedUniforms
  material.customProgramCacheKey = () => 'volcano-glb-magma-fbm-churn-blowout-v3'

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uMagmaLevel = sharedUniforms.uMagmaLevel
    shader.uniforms.uHeat = sharedUniforms.uHeat
    shader.uniforms.uTime = sharedUniforms.uTime
    shader.uniforms.uChurn = sharedUniforms.uChurn
    shader.uniforms.uBlowout = sharedUniforms.uBlowout

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uTime;
uniform float uHeat;
uniform float uChurn;
uniform float uBlowout;
varying vec3 vLocalPos;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vLocalPos = position;
float vChamberDepth = smoothstep(-0.72, -0.56, vLocalPos.y)
                    * (1.0 - smoothstep(-0.40, -0.30, vLocalPos.y));
float vChamberRadial = 1.0 - smoothstep(0.10, 0.34,
  length(vec2(vLocalPos.x + 0.05, vLocalPos.z - 0.56)));
float vChamberMask = vChamberDepth * vChamberRadial * uChurn;
float vChurnSpeed = 1.2 + uHeat * 0.34;
float vWaveA = sin(vLocalPos.x * 31.0 + vLocalPos.z * 19.0 + uTime * vChurnSpeed);
float vWaveB = cos(vLocalPos.z * 27.0 - vLocalPos.x * 14.0 - uTime * (vChurnSpeed * 0.83));
transformed.y += (vWaveA * 0.010 + vWaveB * 0.006) * vChamberMask;
transformed.x += sin(vLocalPos.z * 24.0 - uTime * 1.7) * 0.004 * vChamberMask;
transformed.z += cos(vLocalPos.x * 22.0 + uTime * 1.5) * 0.004 * vChamberMask;

float vHeightNorm = clamp((vLocalPos.y + 0.82) / 1.65, 0.0, 1.0);
float vCraterHeight = smoothstep(0.82, 0.92, vHeightNorm);
float vCraterRadial = length(vec2(vLocalPos.x - 0.048, vLocalPos.z - 0.052));
float vCraterCore = (1.0 - smoothstep(0.10, 0.39, vCraterRadial))
                  * vCraterHeight;
float vVertexNoise = sin(vLocalPos.x * 57.0 + uTime * 2.1)
                   * cos(vLocalPos.z * 49.0 - uTime * 1.7)
                   + sin((vLocalPos.x + vLocalPos.z) * 91.0 + uTime * 3.4) * 0.42;
float vBlowoutMask = vCraterCore * uBlowout;
transformed.y -= vBlowoutMask * (0.075 + 0.045 * vVertexNoise);
transformed.x += (vLocalPos.x - 0.048) * vBlowoutMask * 0.27;
transformed.z += (vLocalPos.z - 0.052) * vBlowoutMask * 0.27;
transformed.x += sin(vLocalPos.z * 73.0 + uTime * 2.8)
               * vBlowoutMask * 0.018;
transformed.z += cos(vLocalPos.x * 67.0 - uTime * 2.4)
               * vBlowoutMask * 0.018;`,
      )

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uMagmaLevel;
uniform float uHeat;
uniform float uTime;
uniform float uChurn;
uniform float uBlowout;
varying vec3 vLocalPos;

float vHash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(vHash(i), vHash(i + vec2(1.0, 0.0)), f.x),
             mix(vHash(i + vec2(0.0, 1.0)), vHash(i + vec2(1.0, 1.0)), f.x), f.y);
}

float vFbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.52;
  mat2 rotation = mat2(0.80, -0.60, 0.60, 0.80);
  for (int octave = 0; octave < 4; octave++) {
    value += amplitude * vNoise(p);
    p = rotation * p * 2.03 + vec2(17.1, 9.2);
    amplitude *= 0.48;
  }
  return value;
}`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
float vMagmaRedExcess = diffuseColor.r - max(diffuseColor.g, diffuseColor.b);
float vMagmaWarmSpan = diffuseColor.r - diffuseColor.b;
float vMagmaRgRatio = diffuseColor.r / max(diffuseColor.g, 0.005);
float vInteriorGuard = smoothstep(-0.14, 0.04, vLocalPos.z);
float vBakedMagmaMask = smoothstep(0.08, 0.19, vMagmaRedExcess)
                      * smoothstep(0.11, 0.25, vMagmaWarmSpan)
                      * smoothstep(1.90, 2.80, vMagmaRgRatio)
                      * vInteriorGuard;

float vUpperSpan = smoothstep(0.12, 0.26, vLocalPos.y) * (1.0 - smoothstep(0.68, 0.75, vLocalPos.y));
float vPipeCx = mix(0.018, 0.048, clamp((vLocalPos.y - 0.12) / 0.58, 0.0, 1.0));
float vPipeCz = mix(0.175, 0.052, smoothstep(0.32, 0.69, vLocalPos.y));
float vPipeRad = mix(0.048, 0.086, smoothstep(0.54, 0.70, vLocalPos.y));
float vPipeDist = length(vec2(vLocalPos.x - vPipeCx, (vLocalPos.z - vPipeCz) * 0.84));
float vPipeNoise = 0.013 * sin(vLocalPos.y * 32.0 - uTime * 2.4) * cos(vLocalPos.x * 26.0);
float vThroatMask = vUpperSpan * (1.0 - smoothstep(vPipeRad * 0.42, vPipeRad + vPipeNoise, vPipeDist));

float vLevelClamped = clamp(uMagmaLevel, 0.0, 1.0);
float vYLimit = mix(-0.92, 0.76, pow(vLevelClamped, 1.35));
float vMeniscusWave = 0.026 * sin(vLocalPos.x * 18.0 + uTime * 2.1) * cos(vLocalPos.z * 15.0 - uTime * 1.6);
float vHeightFill = 1.0 - smoothstep(vYLimit - 0.085, vYLimit + 0.045, vLocalPos.y + vMeniscusWave);
float vLevelGate = smoothstep(0.01, 0.12, vLevelClamped) * smoothstep(0.02, 0.30, uHeat);

float vCombinedMagmaZone = max(vBakedMagmaMask, vThroatMask * smoothstep(0.58, 0.78, vLevelClamped));
float vActiveMagma = vCombinedMagmaZone * vHeightFill * vLevelGate;

float vDormantLuma = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
vec3 vDormantBasalt = vec3(
  vDormantLuma * 0.38 + 0.020,
  vDormantLuma * 0.33 + 0.018,
  vDormantLuma * 0.30 + 0.017
);
diffuseColor.rgb = mix(diffuseColor.rgb, vDormantBasalt, vBakedMagmaMask * (1.0 - vActiveMagma));`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if (vActiveMagma > 0.002) {
  float vHeatNorm = clamp(uHeat / 3.0, 0.0, 1.0);
  vec2 vDomainP = vec2(vLocalPos.x * 8.6 + uTime * 0.12,
                       vLocalPos.z * 7.4 - uTime * 0.10);
  vec2 vWarpQ = vec2(vFbm(vDomainP + uTime * 0.08),
                     vFbm(vDomainP + vec2(5.2, 1.3) - uTime * 0.07));
  vec2 vWarpR = vec2(vFbm(vDomainP + 3.6 * vWarpQ + vec2(1.7, 9.2) + uTime * 0.11),
                     vFbm(vDomainP + 3.2 * vWarpQ + vec2(8.3, 2.8) - uTime * 0.09));
  float vFbmField = vFbm(vDomainP + 4.1 * vWarpR);
  float vChurnNorm = clamp(uChurn, 0.0, 1.0);
  float vVein = clamp(mix(
    0.5 + 0.5 * sin(vLocalPos.y * 25.0 - uTime * (1.6 + uHeat * 0.72)),
    vFbmField,
    0.58 + vChurnNorm * 0.42
  ), 0.0, 1.0);

  float vPulse = 0.82 + 0.18 * sin(uTime * (2.6 + uHeat * 0.85) - vLocalPos.y * 4.2);
  vec3 vDeepMagma = vec3(0.72, 0.09, 0.012);
  vec3 vBrightOrange = vec3(1.0, 0.34, 0.035);
  vec3 vIncandescentCore = vec3(1.0, 0.86, 0.34);

  vec3 vThermalColor = mix(vDeepMagma, vBrightOrange, clamp(vVein * 0.65 + vHeatNorm * 0.55, 0.0, 1.0));
  vThermalColor = mix(vThermalColor, vIncandescentCore, smoothstep(0.42, 0.98, vHeatNorm * (0.52 + 0.48 * vVein)));

  diffuseColor.rgb = mix(diffuseColor.rgb, vDeepMagma * 0.35, vActiveMagma * 0.65);
  totalEmissiveRadiance += vThermalColor * vActiveMagma * (0.32 + uHeat * 0.92) * vPulse;
}

float vBlowoutHeight = smoothstep(0.82, 0.92,
  clamp((vLocalPos.y + 0.82) / 1.65, 0.0, 1.0));
float vBlowoutRadial = length(vec2(vLocalPos.x - 0.048, vLocalPos.z - 0.052));
float vBlowoutMask = vBlowoutHeight
                   * (1.0 - smoothstep(0.10, 0.39, vBlowoutRadial))
                   * uBlowout;
float vCraterNoise = vFbm(vec2(vLocalPos.x * 22.0 + uTime * 0.12,
                               vLocalPos.z * 21.0 - uTime * 0.09));
float vCraterEdge = smoothstep(0.12, 0.23, vBlowoutRadial)
                 * (1.0 - smoothstep(0.29, 0.39, vBlowoutRadial));
float vCraterCrack = smoothstep(0.72, 0.96, vCraterNoise)
                   * vCraterEdge * uBlowout;

vec3 vCharredRock = vec3(0.035, 0.029, 0.024);
diffuseColor.rgb = mix(diffuseColor.rgb, vCharredRock,
  vBlowoutMask * 0.92);
totalEmissiveRadiance += vec3(1.0, 0.22, 0.018)
  * vCraterCrack * (1.5 + uHeat * 0.35);`,
      )
  }

  material.needsUpdate = true
  return material
}

/**
 * X-Ray / Scientific Hologram Mantle Volume shader:
 * Semi-transparent dark subterranean silhouette aligned flush beneath the .glb black base,
 * fading smoothly via vertical gradient to 0 alpha downward so it never looks like a rigid floating box.
 */
export function createMantleVolumeMaterial(
  uniforms: MantleVolumeUniforms,
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: uniforms as unknown as Record<string, { value: unknown }>,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vLocalPos;
      void main() {
        vUv = uv;
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uVisibility;
      uniform float uMeltGlow;
      varying vec2 vUv;
      varying vec3 vLocalPos;

      void main() {
        if (uVisibility <= 0.01) discard;

        // vUv.y = 1.0 at top (flush with .glb black base), 0.0 at deep bottom (100% transparent)
        float topProximity = clamp(vUv.y, 0.0, 1.0);
        float gradientFade = pow(smoothstep(0.02, 1.0, topProximity), 1.45);

        // Dark X-Ray subterranean mantle silhouette
        vec3 deepMantle = vec3(0.035, 0.048, 0.068);
        vec3 upperLithosphere = vec3(0.065, 0.088, 0.118);
        vec3 baseCol = mix(deepMantle, upperLithosphere, topProximity);

        // Subtle scientific depth-strata lines & corner borders (all fading to 0 downward)
        float strata = smoothstep(0.93, 1.0, 0.5 + 0.5 * cos(topProximity * 28.0));
        float cornerBorder = smoothstep(0.028, 0.0, vUv.x) + smoothstep(0.972, 1.0, vUv.x);
        float topSeam = smoothstep(0.96, 1.0, topProximity);
        vec3 holoAccent = vec3(0.22, 0.58, 0.82) * (strata * 0.09 + cornerBorder * 0.22 + topSeam * 0.28) * gradientFade;

        // Warm subterranean glow bounce around the central melting zone when active
        float centerHoriz = 1.0 - smoothstep(0.0, 0.44, abs(vUv.x - 0.48));
        float meltBand = 1.0 - smoothstep(0.0, 0.42, abs(topProximity - 0.62));
        float pulse = 0.88 + 0.12 * sin(uTime * 3.2);
        vec3 meltBounce = vec3(0.85, 0.24, 0.04) * (centerHoriz * meltBand * uMeltGlow * 0.32 * pulse);

        float bodyAlpha = gradientFade * (0.48 * uVisibility);
        float accentAlpha = (cornerBorder * 0.18 + topSeam * 0.24) * gradientFade * uVisibility;
        float finalAlpha = clamp(bodyAlpha + accentAlpha, 0.0, 0.68);
        if (finalAlpha <= 0.004) discard;

        gl_FragColor = vec4(baseCol + holoAccent + meltBounce, finalAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    side: DoubleSide,
  })
}

/**
 * X-Ray Curved Tectonic Slab shader:
 * - Semi-transparent dark bluish-grey oceanic plate curving diagonally from left-top to right-bottom
 * - Crisp thin glowing rim/edges so the slab silhouette is unmistakably clear
 * - Animated UV-scrolling directional flow lines & thin glowing chevrons (> > >) along the plunge curve
 */
export function createTectonicSlabMaterial(
  uniforms: TectonicSlabUniforms,
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: uniforms as unknown as Record<string, { value: unknown }>,
    vertexShader: `
      attribute float aFaceType;
      varying vec2 vUv;
      varying float vFaceType;
      varying vec3 vViewNormal;

      void main() {
        vUv = uv;
        vFaceType = aFaceType;
        vViewNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSlabVisibility;
      uniform float uFlowIntensity;
      uniform float uMeltGlow;
      varying vec2 vUv;
      varying float vFaceType;
      varying vec3 vViewNormal;

      void main() {
        if (uSlabVisibility <= 0.01) discard;

        // Smooth fade at deep mantle tip (vUv.x -> 1.0) so slab plunges into mantle naturally
        float deepTipFade = 1.0 - smoothstep(0.82, 0.995, vUv.x);
        float leftEntryFade = smoothstep(0.0, 0.04, vUv.x);
        float tipEnvelope = deepTipFade * leftEntryFade;
        if (tipEnvelope <= 0.004) discard;

        // Dark bluish-grey lithospheric slab base
        vec3 slabCore = vec3(0.085, 0.155, 0.225);
        vec3 slabUpper = vec3(0.12, 0.22, 0.31);
        vec3 color = mix(slabCore, slabUpper, vUv.y);

        // Crisp thin glowing rim/edges along slab boundaries + grazing Fresnel highlight
        float borderY = smoothstep(0.095, 0.0, vUv.y) + smoothstep(0.905, 1.0, vUv.y);
        float fresnel = pow(1.0 - abs(vViewNormal.z), 2.2) * 0.45;
        float rimMask = clamp(borderY + fresnel, 0.0, 1.0);
        vec3 rimColor = vec3(0.30, 0.78, 0.96);
        float rimStrength = (0.28 + 0.72 * max(uSlabVisibility * 0.7, uFlowIntensity));
        color += rimColor * rimMask * 0.62 * rimStrength;

        // Animated directional flow lines & thin glowing chevrons (> > > pointing down-right)
        float flowContribution = 0.0;
        if (uFlowIntensity > 0.005) {
          if (vFaceType > 1.5) {
            // Front X-Ray cross-section profile face: sleek chevron arrows + dashed guide rails
            float crossCenter = abs(vUv.y - 0.5) * 2.0;
            float chevronCoord = fract((vUv.x + crossCenter * 0.048) * 6.0 - uTime * 0.55);
            float chevronTip = smoothstep(0.13, 0.0, abs(chevronCoord - 0.5))
                             * (1.0 - smoothstep(0.48, 0.78, crossCenter));

            float dashCoord = fract(vUv.x * 12.0 - uTime * 0.95);
            float railLine = (smoothstep(0.08, 0.0, abs(vUv.y - 0.24)) + smoothstep(0.08, 0.0, abs(vUv.y - 0.76)))
                           * smoothstep(0.15, 0.45, dashCoord) * (1.0 - smoothstep(0.65, 0.9, dashCoord));

            flowContribution = clamp(chevronTip * 1.15 + railLine * 0.65, 0.0, 1.2) * uFlowIntensity;
          } else if (vFaceType < 0.5) {
            // Top plunging slab surface: parallel scrolling holographic flow lines & chevrons
            float laneWave = abs(fract(vUv.y * 4.0) - 0.5) * 2.0;
            float laneLine = smoothstep(0.28, 0.0, laneWave);
            float dashScroll = smoothstep(0.18, 0.5, fract(vUv.x * 9.0 - uTime * 0.8 + floor(vUv.y * 4.0) * 0.27));
            float surfChevron = smoothstep(0.11, 0.0, abs(fract((vUv.x + abs(vUv.y - 0.5) * 0.08) * 5.0 - uTime * 0.55) - 0.5))
                              * (1.0 - smoothstep(0.55, 0.88, abs(vUv.y - 0.5) * 2.0));
            flowContribution = clamp(laneLine * dashScroll * 0.62 + surfChevron * 0.75, 0.0, 1.15) * uFlowIntensity;
          }
        }

        vec3 flowCyan = vec3(0.38, 0.88, 1.0);
        vec3 flowWarm = vec3(1.0, 0.56, 0.18);
        vec3 activeFlowCol = mix(flowCyan, flowWarm, smoothstep(0.38, 0.72, vUv.x) * uMeltGlow);
        color += activeFlowCol * flowContribution * 0.92;

        // Focused frictional heating along upper slab interface right at the melting zone (vUv.x ~ 0.50)
        if (uMeltGlow > 0.005) {
          float frictionSpot = (1.0 - smoothstep(0.0, 0.20, abs(vUv.x - 0.50)))
                             * smoothstep(0.35, 1.0, vUv.y);
          float pulse = 0.84 + 0.16 * sin(uTime * 3.6);
          color += vec3(1.0, 0.36, 0.06) * (frictionSpot * uMeltGlow * 0.85 * pulse);
        }

        float baseOpacity = (0.54 + rimMask * 0.28 + flowContribution * 0.22) * uSlabVisibility * tipEnvelope;
        float alpha = clamp(baseOpacity, 0.0, 0.88);
        if (alpha <= 0.004) discard;

        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    side: DoubleSide,
  })
}

/**
 * Thin glowing holographic wireframe/edge outline material for the curved tectonic slab.
 */
export function createTectonicSlabRimMaterial(
  uniforms: TectonicSlabRimUniforms,
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: uniforms as unknown as Record<string, { value: unknown }>,
    vertexShader: `
      attribute float aProgress;
      varying float vProgress;
      void main() {
        vProgress = aProgress;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uVisibility;
      uniform float uFlowIntensity;
      varying float vProgress;

      void main() {
        float tipFade = 1.0 - smoothstep(0.80, 0.99, vProgress);
        float alpha = clamp((0.26 + 0.42 * uFlowIntensity) * uVisibility * tipFade, 0.0, 0.82);
        if (alpha <= 0.005) discard;
        vec3 col = mix(vec3(0.24, 0.62, 0.84), vec3(0.45, 0.90, 1.0), uFlowIntensity);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  })
}

/**
 * Focused, pulsing molten red-orange hotspot shader at the slab friction / partial-melting zone
 * (replaces scattered random particles with a concentrated simmering thermal core).
 */
export function createMeltingZoneMaterial(
  uniforms: MeltingZoneUniforms,
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: uniforms as unknown as Record<string, { value: unknown }>,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uIntensity;
      varying vec2 vUv;

      void main() {
        if (uIntensity <= 0.01) discard;

        vec2 p = (vUv - vec2(0.5)) * 2.0;
        // Slightly elliptical molten pocket aligned along the upper slab friction boundary
        vec2 warped = vec2(p.x * 0.88, p.y * 1.18);
        float angle = atan(warped.y, warped.x);
        float shimmer = 0.06 * sin(angle * 5.0 + uTime * 3.2) + 0.04 * cos(angle * 8.0 - uTime * 4.5);
        float dist = length(warped) + shimmer * smoothstep(0.15, 0.85, length(warped));
        if (dist >= 1.0) discard;

        float pulse = 0.84 + 0.16 * sin(uTime * 3.8);
        float core = 1.0 - smoothstep(0.0, 0.42, dist);
        float mid = 1.0 - smoothstep(0.18, 0.78, dist);
        float aura = pow(1.0 - smoothstep(0.0, 1.0, dist), 1.85);

        vec3 crimsonOuter = vec3(0.76, 0.08, 0.01);
        vec3 moltenOrange = vec3(1.0, 0.34, 0.03);
        vec3 whiteGold = vec3(1.0, 0.88, 0.42);

        vec3 col = mix(crimsonOuter, moltenOrange, mid);
        col = mix(col, whiteGold, core * (0.65 + 0.35 * pulse));

        float alpha = clamp((aura * 0.78 + core * 0.35) * uIntensity * pulse, 0.0, 0.95);
        if (alpha <= 0.004) discard;

        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    side: DoubleSide,
  })
}

/**
 * Incandescent UV-scrolling magma & lava shader for TubeGeometry:
 * Used for Stage 3 deep mantle->chamber magma ascent and Stage 7 slope-hugging lava flows.
 */
export function createMoltenTubeMaterial(
  uniforms: MoltenTubeUniforms,
  additive = false,
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: uniforms as unknown as Record<string, { value: unknown }>,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uProgress;
      uniform float uIntensity;
      uniform float uFlowSpeed;
      varying vec2 vUv;

      void main() {
        if (uProgress <= 0.005 || uIntensity <= 0.01 || vUv.x > uProgress) discard;

        float scrollU = vUv.x * 16.0 - uTime * uFlowSpeed;
        float waveA = sin(scrollU + sin(vUv.y * 12.566) * 1.35);
        float waveB = cos(scrollU * 1.85 - vUv.y * 18.849 - uTime * (uFlowSpeed * 0.55));
        float crustPattern = clamp(0.5 + 0.32 * waveA + 0.22 * waveB, 0.0, 1.0);

        float baseWidth = mix(1.34, 1.0, smoothstep(0.0, 0.18, vUv.x));
        float radialCore = pow(
          max(0.0, sin(clamp(vUv.y, 0.0, 1.0) * 3.14159265 * baseWidth)),
          0.72
        );
        float frontGlow = 1.0 - smoothstep(max(0.0, uProgress - 0.10), uProgress, vUv.x);
        float tailTaper = smoothstep(0.0, 0.08, vUv.x);

        float heatCore = clamp(
          radialCore * 0.52 + crustPattern * 0.44 + frontGlow * 0.32,
          0.0,
          1.0
        );

        vec3 darkCrust = vec3(0.16, 0.028, 0.008);
        vec3 fieryOrange = vec3(0.98, 0.26, 0.025);
        vec3 goldenCore = vec3(1.0, 0.84, 0.26);

        vec3 molten = mix(darkCrust, fieryOrange, smoothstep(0.16, 0.68, heatCore));
        molten = mix(molten, goldenCore, smoothstep(0.62, 0.98, heatCore));

        float headMask = 1.0 - smoothstep(max(0.0, uProgress - 0.045), uProgress, vUv.x);
        float baseBrightness = 1.0 + 0.42 * (1.0 - smoothstep(0.0, 0.18, vUv.x));
        float alpha = clamp(
          (0.35 + 0.65 * radialCore) * tailTaper * (0.72 + 0.28 * headMask) * uIntensity * baseBrightness,
          0.0,
          0.96
        );
        if (alpha <= 0.005) discard;

        gl_FragColor = vec4(molten * (0.75 + 0.55 * uIntensity) * baseBrightness, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: additive ? AdditiveBlending : NormalBlending,
    side: DoubleSide,
  })
}

/**
 * Lightweight mobile-optimized THREE.Points shader using Canvas 2D radial gradient texture,
 * per-particle size, alpha, and RGB color attributes (used for volatile wisps, Stage 5 gas, and Stage 7 sparks).
 */
export function createSoftParticleMaterial(
  uniforms: SoftParticleUniforms,
  additive = true,
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: uniforms as unknown as Record<string, { value: unknown }>,
    vertexShader: `
      uniform float uScale;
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
        float mvScale = length(modelViewMatrix[0].xyz);
        float projScale = abs(projectionMatrix[1][1]);
        gl_PointSize = clamp(
          (aSize * mvScale * projScale * uScale) / max(0.001, -mvPosition.z),
          1.5,
          120.0
        );
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying float vAlpha;
      varying vec3 vColor;

      void main() {
        float fade = vAlpha * uOpacity;
        if (fade <= 0.004) discard;
        vec4 texel = texture2D(uMap, gl_PointCoord);
        float alpha = texel.a * fade;
        if (alpha <= 0.004) discard;
        gl_FragColor = vec4(vColor * texel.rgb, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: additive ? AdditiveBlending : NormalBlending,
  })
}

/**
 * Warm gray steam Points material with per-particle rotation and normal
 * blending. The soft cloud texture expands and fades as it rises.
 */
export function createSteamParticleMaterial(
  uniforms: SoftParticleUniforms,
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: uniforms as unknown as Record<string, { value: unknown }>,
    vertexShader: `
      uniform float uScale;
      attribute float aSize;
      attribute float aAlpha;
      attribute float aRotation;
      attribute vec3 aColor;
      varying float vAlpha;
      varying float vRotation;
      varying vec3 vColor;

      void main() {
        vAlpha = aAlpha;
        vRotation = aRotation;
        vColor = aColor;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        float mvScale = length(modelViewMatrix[0].xyz);
        float projScale = abs(projectionMatrix[1][1]);
        gl_PointSize = clamp(
          (aSize * mvScale * projScale * uScale) / max(0.001, -mvPosition.z),
          1.5,
          140.0
        );
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying float vAlpha;
      varying float vRotation;
      varying vec3 vColor;

      void main() {
        float fade = vAlpha * uOpacity;
        if (fade <= 0.004) discard;
        vec2 p = gl_PointCoord - vec2(0.5);
        float c = cos(vRotation);
        float s = sin(vRotation);
        p = mat2(c, -s, s, c) * p;
        vec4 texel = texture2D(uMap, p + vec2(0.5));
        float alpha = texel.a * fade;
        if (alpha <= 0.004) discard;
        gl_FragColor = vec4(vColor * texel.rgb, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
  })
}

/**
 * Lightweight mobile-optimized THREE.Points shader for Stage 6 thin fumarole smoke
 * and Stage 7 billowing volcanic eruption cloud plumes using Canvas 2D soft cloud texture.
 */
export function createCloudPlumeMaterial(
  uniforms: CloudPlumeUniforms,
): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: uniforms as unknown as Record<string, { value: unknown }>,
    vertexShader: `
      uniform float uScale;
      attribute float aSize;
      attribute float aAlpha;
      attribute float aHeat;
      attribute float aRotation;
      varying float vAlpha;
      varying float vHeat;
      varying float vRotation;

      void main() {
        vAlpha = aAlpha;
        vHeat = aHeat;
        vRotation = aRotation;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        float mvScale = length(modelViewMatrix[0].xyz);
        float projScale = abs(projectionMatrix[1][1]);
        gl_PointSize = clamp(
          (aSize * mvScale * projScale * uScale) / max(0.001, -mvPosition.z),
          2.0,
          160.0
        );
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uOpacity;
      uniform float uUnderGlow;
      uniform vec3 uLightColor;
      uniform vec3 uDarkColor;
      varying float vAlpha;
      varying float vHeat;
      varying float vRotation;

      void main() {
        float fade = vAlpha * uOpacity;
        if (fade <= 0.004) discard;

        vec2 centered = gl_PointCoord - vec2(0.5);
        float c = cos(vRotation);
        float s = sin(vRotation);
        vec2 rotatedUv = vec2(
          centered.x * c - centered.y * s,
          centered.x * s + centered.y * c
        ) + vec2(0.5);

        vec4 texel = texture2D(uMap, clamp(rotatedUv, 0.0, 1.0));
        float alpha = texel.a * fade;
        if (alpha <= 0.004) discard;

        // Vertical shading + warm crater incandescent bounce on lower puffs
        float shade = clamp(0.35 + (1.0 - gl_PointCoord.y) * 0.45 + texel.r * 0.25, 0.0, 1.0);
        vec3 smokeCol = mix(uDarkColor, uLightColor, shade);
        vec3 craterFire = vec3(1.0, 0.36, 0.06) * (vHeat * uUnderGlow * gl_PointCoord.y * 0.85);

        gl_FragColor = vec4(smokeCol + craterFire, clamp(alpha, 0.0, 0.88));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
  })
}
