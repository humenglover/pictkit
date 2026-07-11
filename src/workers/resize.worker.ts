import Pica from 'pica'

// Worker environment
const pica = Pica({ features: ['js', 'wasm', 'ww', 'cib'] })

self.onmessage = async (e: MessageEvent) => {
  const { id, file, newW, newH, algorithm, mode, format, quality = 0.95 } = e.data
  
  try {
    const bmp = await createImageBitmap(file)
    const offscreen = new OffscreenCanvas(newW, newH)
    
    // Choose pica quality level based on requested algorithm
    // Pica quality maps roughly to: 
    // 3: Lanczos (sinc filter, sharp)
    // 2: Bicubic / Hamming
    // 1: Bilinear
    // 0: Nearest-neighbor-like (box filter)
    let picaQuality = 3
    if (algorithm === 'Lanczos') picaQuality = 3
    else if (algorithm === 'Bicubic') picaQuality = 2
    else if (algorithm === 'Bilinear') picaQuality = 1
    else if (algorithm === 'Nearest') picaQuality = 0
    else if (algorithm === 'Pica') picaQuality = 3 // Pica default best

    if (mode === 'fill') {
      // For 'fill' (center crop), we need to extract the center portion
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
        
        if (algorithm === 'Nearest') {
          // Pure nearest neighbor without pica smoothing
          const targetCtx = offscreen.getContext('2d')
          if (targetCtx) {
            targetCtx.imageSmoothingEnabled = false
            targetCtx.drawImage(tmpCanvas, 0, 0, newW, newH)
          }
        } else {
          try {
            await pica.resize(tmpCanvas, offscreen, { quality: picaQuality as any })
          } catch (picaErr) {
            console.warn("Pica failed, falling back to Canvas 2D", picaErr)
            const targetCtx = offscreen.getContext('2d')
            if (targetCtx) {
              targetCtx.imageSmoothingEnabled = true
              targetCtx.imageSmoothingQuality = 'high'
              targetCtx.drawImage(tmpCanvas, 0, 0, newW, newH)
            }
          }
        }
      }
    } else {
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
    }

    // Convert back to blob
    const targetType = format || (file.type === 'image/png' ? 'image/png' : 'image/jpeg')
    const blob = await offscreen.convertToBlob({ type: targetType, quality })

    // Clean up
    bmp.close()
    
    self.postMessage({ id, success: true, blob, newW, newH })
  } catch (error: any) {
    self.postMessage({ id, success: false, error: error.message })
  }
}
