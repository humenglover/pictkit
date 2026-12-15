interface CompressRequest {
  id: string;
  file: File;
  format: string;
  quality: number;
  maxW: number;
  maxH: number;
  mode: string;
  targetBytes: number;
  keepRatio?: boolean;
}

async function encodeCanvas(
  bmp: ImageBitmap,
  w: number,
  h: number,
  mime: string,
  quality: number
): Promise<Blob> {
  const canvas = new OffscreenCanvas(Math.max(1, w), Math.max(1, h));
  const ctx = canvas.getContext("2d")!;
  if (mime === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);

  const opts: ImageEncodeOptions =
    mime === "image/png" ? { type: mime } : { type: mime, quality };
  let blob = await canvas.convertToBlob(opts);

  // Per HTML spec, unsupported types (e.g., AVIF in older engines) silently fall back to image/png.
  if (mime === "image/avif" && blob.type !== "image/avif") {
    blob = await canvas.convertToBlob({ type: "image/webp", quality });
  }
  return blob;
}

async function compressImage(req: CompressRequest) {
  const t0 = performance.now();
  try {
    const bmp = await createImageBitmap(req.file);
    let w = bmp.width;
    let h = bmp.height;

    if (req.maxW > 0 && req.maxH > 0) {
      if (req.keepRatio) {
        const scale = Math.min(req.maxW / w, req.maxH / h);
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));
      } else {
        w = Math.max(1, Math.round(req.maxW));
        h = Math.max(1, Math.round(req.maxH));
      }
    }

    const requestedType =
      req.format || (req.file.type === "image/png" ? "image/png" : "image/webp");

    // Target-size mode requires a lossy encoder; PNG ignores quality.
    const targetType =
      req.mode === "target" && requestedType === "image/png"
        ? "image/webp"
        : requestedType;

    const baseQuality = Math.min(1, Math.max(0.01, (req.quality || 80) / 100));
    let blob: Blob;

    if (req.mode === "target" && req.targetBytes > 0) {
      let lo = 0.05;
      let hi = 0.98;
      let bestUnder: Blob | null = null;
      let smallest: Blob | null = null;

      for (let i = 0; i < 8; i++) {
        const mid = (lo + hi) / 2;
        const candidate = await encodeCanvas(bmp, w, h, targetType, mid);
        if (!smallest || candidate.size < smallest.size) smallest = candidate;

        if (candidate.size <= req.targetBytes) {
          bestUnder = candidate;
          if ((req.targetBytes - candidate.size) / req.targetBytes < 0.05) break;
          lo = mid;
        } else {
          hi = mid;
        }
      }

      blob = bestUnder || smallest!;

      // If even minimum quality exceeds targetBytes, scale dimensions gently (up to 4 steps)
      let scaleStep = 0;
      while (blob.size > req.targetBytes && scaleStep < 4 && w > 64 && h > 64) {
        const ratio = Math.max(0.5, Math.sqrt(req.targetBytes / blob.size) * 0.92);
        w = Math.max(64, Math.round(w * ratio));
        h = Math.max(64, Math.round(h * ratio));
        blob = await encodeCanvas(bmp, w, h, targetType, 0.72);
        scaleStep++;
      }
    } else {
      blob = await encodeCanvas(bmp, w, h, targetType, baseQuality);
    }

    bmp.close();

    const t1 = performance.now();
    self.postMessage({
      id: req.id,
      success: true,
      blob,
      mime: blob.type || targetType,
      w,
      h,
      originalSize: req.file.size,
      compressedSize: blob.size,
      time: Math.round(t1 - t0),
    });
  } catch (e: any) {
    self.postMessage({
      id: req.id,
      success: false,
      error: e?.message || "Compression failed",
      originalSize: req.file.size,
      compressedSize: 0,
      time: 0,
    });
  }
}

self.onmessage = (e: MessageEvent<CompressRequest>) => compressImage(e.data);
