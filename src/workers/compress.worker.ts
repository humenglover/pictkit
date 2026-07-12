interface CompressRequest {
  id: string; file: File; format: string; quality: number
  maxW: number; maxH: number; mode: string; targetBytes: number; keepRatio?: boolean
}

async function compressImage(req: CompressRequest) {
  const t0 = performance.now()
  try {
    const bmp = await createImageBitmap(req.file)
    let w = bmp.width, h = bmp.height
    if (req.keepRatio) {
      // Maintain aspect ratio: scale both dimensions by the smaller factor
      const scaleW = req.maxW < w ? req.maxW / w : 1
      const scaleH = req.maxH < h ? req.maxH / h : 1
      const scale = Math.min(scaleW, scaleH)
      w = Math.round(w * scale); h = Math.round(h * scale)
    } else {
      // Independent dimension scaling — may stretch
      if (req.maxW < w) w = req.maxW
      if (req.maxH < h) h = req.maxH
    }
    const canvas = new OffscreenCanvas(w, h)
    const ctx = canvas.getContext('2d')!; ctx.drawImage(bmp, 0, 0, w, h); bmp.close()

    const targetType = req.format || (req.file.type === 'image/png' ? 'image/png' : 'image/webp')
    // PNG quality is meaningless — browsers ignore it
    const qualityParam = targetType === 'image/png' ? undefined : (req.quality / 100)

    let quality = qualityParam ?? 0.8

    // Binary search for target file size
    if (req.mode === 'target' && req.targetBytes > 0) {
      let lo = 1, hi = 100, bestQ = 50
      for (let i = 0; i < 10; i++) {
        const mid = Math.round((lo + hi) / 2)
        const blob = await canvas.convertToBlob({ type: targetType, quality: mid / 100 } as any)
        if (!blob) { bestQ = mid; break }
        if (Math.abs(blob.size - req.targetBytes) / req.targetBytes < 0.05) { quality = mid / 100; break }
        if (blob.size > req.targetBytes) hi = mid; else lo = mid
        bestQ = mid
      }
      quality = bestQ / 100
    }

    let blob = await canvas.convertToBlob({ type: targetType, quality } as any)
    // AVIF fallback: not all browsers support AVIF encoding
    if (!blob && targetType === 'image/avif') {
      blob = await canvas.convertToBlob({ type: 'image/webp', quality } as any)
    }

    const t1 = performance.now()
    self.postMessage({
      id: req.id, success: true, blob: blob || new Blob(), w, h,
      originalSize: req.file.size, compressedSize: blob?.size || 0, time: Math.round(t1 - t0)
    })
  } catch (e: any) {
    self.postMessage({ id: req.id, success: false, error: e.message, originalSize: req.file.size, compressedSize: 0, time: 0 })
  }
}

self.onmessage = (e: MessageEvent<CompressRequest>) => compressImage(e.data)
