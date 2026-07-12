import Pica from 'pica'

// Worker environment
const pica = Pica({ features: ['js', 'wasm', 'ww', 'cib'] })

self.onmessage = async (e: MessageEvent) => {
  const { id, file, newW, newH, algorithm, mode, format, quality, bgColor } = e.data

  try {
    // Apply EXIF orientation correction (fixes iPhone portrait photos)
    const bmp = await createImageBitmap(file, {
      imageOrientation: "from-image",
      premultiplyAlpha: "premultiply"
    })

    // Determine target format
    const targetType = format || (file.type === 'image/png' ? 'image/png' : 'image/jpeg')
    // PNG quality is meaningless — omit it
    const qualityParam = targetType === 'image/png' ? undefined : (quality ?? 0.92)

    // Choose pica quality level based on requested algorithm
    let picaQuality = 3
    if (algorithm === 'Lanczos') picaQuality = 3
    else if (algorithm === 'Bicubic') picaQuality = 2
    else if (algorithm === 'Bilinear') picaQuality = 1
    else if (algorithm === 'Nearest') picaQuality = 0
    else if (algorithm === 'Pica') picaQuality = 3

    if (mode === 'fill') {
      // Center crop: extract center portion of source, then resize to exact target
      const origW = bmp.width
      const origH = bmp.height
      const targetRatio = newW / newH
      const origRatio = origW / origH

      let sW = origW, sH = origH
      let sX = 0, sY = 0

      if (origRatio > targetRatio) {
        sW = origH * targetRatio
        sX = (origW - sW) / 2
      } else {
        sH = origW / targetRatio
        sY = (origH - sH) / 2
      }

      // Draw the cropped portion to a temporary canvas
      const tmpCanvas = new OffscreenCanvas(sW, sH)
      const ctx = tmpCanvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(bmp, sX, sY, sW, sH, 0, 0, sW, sH)

        const targetCanvas = new OffscreenCanvas(newW, newH)
        if (algorithm === 'Nearest') {
          const targetCtx = targetCanvas.getContext('2d')
          if (targetCtx) {
            targetCtx.imageSmoothingEnabled = false
            targetCtx.drawImage(tmpCanvas, 0, 0, newW, newH)
          }
        } else {
          try {
            await pica.resize(tmpCanvas, targetCanvas, { quality: picaQuality as any })
          } catch (picaErr) {
            console.warn("Pica failed, falling back to Canvas 2D", picaErr)
            const targetCtx = targetCanvas.getContext('2d')
            if (targetCtx) {
              targetCtx.imageSmoothingEnabled = true
              targetCtx.imageSmoothingQuality = 'high'
              targetCtx.drawImage(tmpCanvas, 0, 0, newW, newH)
            }
          }
        }

        let blob = await targetCanvas.convertToBlob({ type: targetType, quality: qualityParam } as any)
        // AVIF fallback: some browsers don't support AVIF encoding
        if (!blob && targetType === 'image/avif') {
          blob = await targetCanvas.convertToBlob({ type: 'image/webp', quality: qualityParam } as any)
        }

        bmp.close()
        const finalW = blob ? newW : bmp.width
        const finalH = blob ? newH : bmp.height
        self.postMessage({ id, success: true, blob: blob || new Blob(), w: finalW, h: finalH })
        return
      }
    }

    if (mode === 'fitInside') {
      // Scale down to fit within bounding box, then pad to exact dimensions
      const origW = bmp.width
      const origH = bmp.height
      const scale = Math.min(newW / origW, newH / origH, 1)
      const scaledW = Math.round(origW * scale)
      const scaledH = Math.round(origH * scale)

      // Draw scaled image onto an intermediate canvas
      const scaledCanvas = new OffscreenCanvas(scaledW, scaledH)
      if (algorithm === 'Nearest') {
        const ctx = scaledCanvas.getContext('2d')
        if (ctx) {
          ctx.imageSmoothingEnabled = false
          ctx.drawImage(bmp, 0, 0, scaledW, scaledH)
        }
      } else {
        try {
          await pica.resize(bmp, scaledCanvas, { quality: picaQuality as any })
        } catch (picaErr) {
          console.warn("Pica failed, falling back to Canvas 2D", picaErr)
          const ctx = scaledCanvas.getContext('2d')
          if (ctx) {
            ctx.imageSmoothingEnabled = true
            ctx.imageSmoothingQuality = 'high'
            ctx.drawImage(bmp, 0, 0, scaledW, scaledH)
          }
        }
      }

      // Create the target canvas with background fill
      const targetCanvas = new OffscreenCanvas(newW, newH)
      const targetCtx = targetCanvas.getContext('2d')
      if (targetCtx) {
        // Fill background
        if (bgColor) {
          targetCtx.fillStyle = bgColor
          targetCtx.fillRect(0, 0, newW, newH)
        }
        // Center the scaled image
        const offsetX = Math.round((newW - scaledW) / 2)
        const offsetY = Math.round((newH - scaledH) / 2)
        targetCtx.drawImage(scaledCanvas, offsetX, offsetY)
      }

      let blob = await targetCanvas.convertToBlob({ type: targetType, quality: qualityParam } as any)
      if (!blob && targetType === 'image/avif') {
        blob = await targetCanvas.convertToBlob({ type: 'image/webp', quality: qualityParam } as any)
      }

      bmp.close()
      self.postMessage({ id, success: true, blob: blob || new Blob(), w: newW, h: newH })
      return
    }

    // Standard resize (no special mode)
    const offscreen = new OffscreenCanvas(newW, newH)
    if (algorithm === 'Nearest') {
      const targetCtx = offscreen.getContext('2d')
      if (targetCtx) {
        targetCtx.imageSmoothingEnabled = false
        targetCtx.drawImage(bmp, 0, 0, newW, newH)
      }
    } else {
      try {
        await pica.resize(bmp, offscreen, { quality: picaQuality as any })
      } catch (picaErr) {
        console.warn("Pica failed, falling back to Canvas 2D", picaErr)
        const targetCtx = offscreen.getContext('2d')
        if (targetCtx) {
          targetCtx.imageSmoothingEnabled = true
          targetCtx.imageSmoothingQuality = 'high'
          targetCtx.drawImage(bmp, 0, 0, newW, newH)
        }
      }
    }

    // Convert back to blob
    let blob = await offscreen.convertToBlob({ type: targetType, quality: qualityParam } as any)
    // AVIF fallback: some browsers (e.g. older Safari) return null for AVIF
    if (!blob && targetType === 'image/avif') {
      blob = await offscreen.convertToBlob({ type: 'image/webp', quality: qualityParam } as any)
    }

    // Clean up
    bmp.close()

    self.postMessage({ id, success: true, blob: blob || new Blob(), w: newW, h: newH })
  } catch (error: any) {
    self.postMessage({ id, success: false, error: error.message })
  }
}
