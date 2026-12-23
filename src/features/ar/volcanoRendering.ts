import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  HemisphereLight,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three'

export function configureVolcanoPreviewLighting(scene: Scene): void {
  scene.background = new Color('#131211')
  const hemi = new HemisphereLight(0xffeedb, 0x362c25, 2.15)
  const keyLight = new DirectionalLight(0xfff1dc, 3.1)
  keyLight.position.set(1.6, 2.8, 3.2)
  const rimLight = new DirectionalLight(0x88a4c8, 1.05)
  rimLight.position.set(-2.4, 1.4, -2.2)
  scene.add(hemi, keyLight, rimLight)
}

export function configureVolcanoRenderer(renderer: WebGLRenderer): void {
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.14
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
}
