import { loadImage } from 'canvas'
import { describe, expect, it } from 'vitest'
import { OfflineCompiler } from 'mind-ar/src/image-target/offline-compiler.js'
import volcanoTarget from '../../../../public/assets/markers/volcano-target.svg?raw'

describe('MindAR offline image target compiler', () => {
  it('compiles the SVG to a .mind payload the runtime can decode', async () => {
    const svgBytes = new TextEncoder().encode(volcanoTarget)
    const svgBase64 = btoa(
      Array.from(svgBytes, (byte) => String.fromCharCode(byte)).join(''),
    )
    const image = await loadImage(`data:image/svg+xml;base64,${svgBase64}`)
    const compiler = new OfflineCompiler()
    const compiledTargets = await compiler.compileImageTargets([image], () => {})
    const compiledMind = compiler.exportData()
    const decodedCompiledTargets = compiler.importData(compiledMind)

    expect(compiledTargets).toHaveLength(1)
    expect(compiledMind.byteLength).toBeGreaterThan(0)
    expect(decodedCompiledTargets).toHaveLength(1)
    expect(decodedCompiledTargets[0]).toMatchObject({
      targetImage: { width: image.width, height: image.height },
    })
  }, 120_000)
})
