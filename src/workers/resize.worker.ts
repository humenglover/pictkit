import Pica from "pica";

const pica = Pica({ features: ["js", "wasm", "ww", "cib"] });

async function resizeCanvasWithAlgo(
  src: ImageBitmap | OffscreenCanvas,
  dst: OffscreenCanvas,
  algorithm: string,
  picaQuality: number
) {
  if (algorithm === "Nearest") {
    const ctx = dst.getContext("2d");
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(src, 0, 0, dst.width, dst.height);
    }
    return;
  }
  try {
    await pica.resize(src as any, dst as any, { quality: picaQuality as any });
  } catch {
    const ctx = dst.getContext("2d");
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(src, 0, 0, dst.width, dst.height);
    }
  }
}

async function encodeTarget(
  canvas: OffscreenCanvas,
  targetType: string,
  qualityParam: number | undefined
): Promise<Blob> {
  // For JPEG, composite onto white background so transparent PNGs never turn black
  let exportCanvas = canvas;
  if (targetType === "image/jpeg") {
    const flat = new OffscreenCanvas(canvas.width, canvas.height);
    const fctx = flat.getContext("2d")!;
    fctx.fillStyle = "#ffffff";
    fctx.fillRect(0, 0, flat.width, flat.height);
    fctx.drawImage(canvas, 0, 0);
    exportCanvas = flat;
  }

  const opts: ImageEncodeOptions =
    targetType === "image/png" ? { type: targetType } : { type: targetType, quality: qualityParam };
  let blob = await exportCanvas.convertToBlob(opts);

  if (targetType === "image/avif" && blob.type !== "image/avif") {
    blob = await exportCanvas.convertToBlob({ type: "image/webp", quality: qualityParam });
  }
  return blob;
}

self.onmessage = async (e: MessageEvent) => {
  const { id, file, newW, newH, algorithm, mode, format, quality, bgColor } = e.data;

  try {
    const bmp = await createImageBitmap(file, {
      imageOrientation: "from-image",
      premultiplyAlpha: "premultiply",
    });

    const origW = bmp.width;
    const origH = bmp.height;
    const outW = Math.max(1, Math.round(newW || origW));
    const outH = Math.max(1, Math.round(newH || origH));

    const targetType = format || (file.type === "image/png" ? "image/png" : "image/jpeg");
    const qualityParam = targetType === "image/png" ? undefined : (quality ?? 0.92);

    let picaQuality = 3;
    if (algorithm === "Bicubic") picaQuality = 2;
    else if (algorithm === "Bilinear") picaQuality = 1;
    else if (algorithm === "Nearest") picaQuality = 0;

    let finalCanvas: OffscreenCanvas;

    if (mode === "fill") {
      const targetRatio = outW / outH;
      const origRatio = origW / origH;
      let sW = origW;
      let sH = origH;
      let sX = 0;
      let sY = 0;

      if (origRatio > targetRatio) {
        sW = Math.max(1, Math.round(origH * targetRatio));
        sX = Math.round((origW - sW) / 2);
      } else {
        sH = Math.max(1, Math.round(origW / targetRatio));
        sY = Math.round((origH - sH) / 2);
      }

      const tmpCanvas = new OffscreenCanvas(sW, sH);
      const ctx = tmpCanvas.getContext("2d")!;
      ctx.drawImage(bmp, sX, sY, sW, sH, 0, 0, sW, sH);

      finalCanvas = new OffscreenCanvas(outW, outH);
      await resizeCanvasWithAlgo(tmpCanvas, finalCanvas, algorithm, picaQuality);
    } else if (mode === "fitInside") {
      const scale = Math.min(outW / origW, outH / origH);
      const scaledW = Math.max(1, Math.round(origW * scale));
      const scaledH = Math.max(1, Math.round(origH * scale));

      const scaledCanvas = new OffscreenCanvas(scaledW, scaledH);
      await resizeCanvasWithAlgo(bmp, scaledCanvas, algorithm, picaQuality);

      finalCanvas = new OffscreenCanvas(outW, outH);
      const targetCtx = finalCanvas.getContext("2d")!;
      if (bgColor) {
        targetCtx.fillStyle = bgColor;
        targetCtx.fillRect(0, 0, outW, outH);
      }
      const offsetX = Math.round((outW - scaledW) / 2);
      const offsetY = Math.round((outH - scaledH) / 2);
      targetCtx.drawImage(scaledCanvas, offsetX, offsetY);
    } else {
      finalCanvas = new OffscreenCanvas(outW, outH);
      await resizeCanvasWithAlgo(bmp, finalCanvas, algorithm, picaQuality);
    }

    bmp.close();

    const blob = await encodeTarget(finalCanvas, targetType, qualityParam);
    self.postMessage({
      id,
      success: true,
      blob,
      mime: blob.type || targetType,
      w: outW,
      h: outH,
    });
  } catch (error: any) {
    self.postMessage({ id, success: false, error: error?.message || "Resize failed" });
  }
};
