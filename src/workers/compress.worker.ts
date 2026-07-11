interface CompressRequest {
  id: string; file: File; format: string; quality: number
  maxW: number; maxH: number; mode: string; targetBytes: number
}

async function compressImage(req: CompressRequest) {
  const t0 = performance.now()
  try {
    const bmp = await createImageBitmap(req.file)
    let w = bmp.width, h = bmp.height
    if (req.maxW < w || req.maxH < h) {
      const ratio = Math.min(req.maxW / w, req.maxH / h, 1)
      w = Math.round(w * ratio); h = Math.round(h * ratio)
    }
    const canvas = new OffscreenCanvas(w, h)
    const ctx = canvas.getContext('2d')!; ctx.drawImage(bmp, 0, 0, w, h); bmp.close()

    let quality = req.quality / 100
    // Binary search for target file size
    if (req.mode === 'target' && req.targetBytes > 0) {
      let lo = 1, hi = 100, bestQ = 50
      for (let i = 0; i < 10; i++) {
        const mid = Math.round((lo + hi) / 2)
        const b = await canvas.convertToBlob({ type: req.format, quality: mid / 100 })
        if (Math.abs(b.size - req.targetBytes) / req.targetBytes < 0.05) { quality = mid / 100; break }
        if (b.size > req.targetBytes) hi = mid; else lo = mid
        bestQ = mid
      }
      quality = bestQ / 100
    }

    const blob = await canvas.convertToBlob({ type: req.format, quality })
    const t1 = performance.now()
    self.postMessage({ id: req.id, success: true, blob, w, h, originalSize: req.file.size, compressedSize: blob.size, time: Math.round(t1 - t0) })
  } catch (e: any) {
    self.postMessage({ id: req.id, success: false, error: e.message, originalSize: req.file.size, compressedSize: 0, time: 0 })
  }
}

self.onmessage = (e: MessageEvent<CompressRequest>) => compressImage(e.data)
