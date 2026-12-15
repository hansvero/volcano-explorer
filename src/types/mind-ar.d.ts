declare module 'mind-ar/dist/mindar-image-three.prod.js' {
  import type { Camera, Group, Scene, WebGLRenderer } from 'three'

  export interface ArAnchor {
    group: Group
    visible: boolean
    onTargetFound: (() => void) | null
    onTargetLost: (() => void) | null
  }

  export interface MindARThreeInstance {
    renderer: WebGLRenderer
    scene: Scene
    camera: Camera
    cssRenderer: { domElement: HTMLElement }
    video?: HTMLVideoElement
    controller?: { stopProcessVideo: () => void }
    addAnchor: (targetIndex: number) => ArAnchor
    start: () => Promise<void>
    stop: () => void
  }

  export class MindARThree {
    constructor(options: {
      container: HTMLElement
      imageTargetSrc: string
      maxTrack: number
      uiLoading?: 'yes' | 'no'
      uiScanning?: 'yes' | 'no'
      uiError?: 'yes' | 'no'
    })
    renderer: WebGLRenderer
    scene: Scene
    camera: Camera
    cssRenderer: { domElement: HTMLElement }
    video?: HTMLVideoElement
    controller?: { stopProcessVideo: () => void }
    addAnchor: (targetIndex: number) => ArAnchor
    start: () => Promise<void>
    stop: () => void
  }
}

declare module 'mind-ar/src/image-target/offline-compiler.js' {
  import type { Image } from 'canvas'

  export class OfflineCompiler {
    compileImageTargets(
      images: Image[],
      progressCallback: (progress: number) => void,
    ): Promise<unknown[]>
    exportData(): Uint8Array
    importData(buffer: Uint8Array | ArrayBuffer): unknown[]
  }
}
