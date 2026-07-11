interface AdjustParams { brightness: number; contrast: number; saturation: number; exposure: number; gamma: number; vibrance: number; temperature: number; tint: number; hue: number; red: number; green: number; blue: number; highlights: number; shadows: number }
function clamp(v: number) { return Math.max(0, Math.min(255, v)) }
function applyAdjustment(data: ImageData, p: AdjustParams): ImageData {
  const d = data.data; const len = d.length
  const br = p.brightness / 100; const ct = (p.contrast + 100) / 100; const st = (p.saturation + 100) / 100; const gm = p.gamma > 0 ? 1 / ((p.gamma + 100) / 100) : 1
  const wbR = 1 + p.temperature / 100 * 0.3 - p.tint / 100 * 0.3; const wbG = 1 + p.tint / 100 * 0.3; const wbB = 1 - p.temperature / 100 * 0.3 + p.tint / 100 * 0.3
  const hueRad = (p.hue * Math.PI) / 180
  for (let i = 0; i < len; i += 4) {
    let r = d[i], g = d[i + 1], b = d[i + 2]
    r = clamp(r * wbR); g = clamp(g * wbG); b = clamp(b * wbB)
    const ev = Math.pow(2, p.exposure / 100); r = clamp(r * ev); g = clamp(g * ev); b = clamp(b * ev)
    r = clamp(r * br); g = clamp(g * br); b = clamp(b * br)
    r = clamp((r - 128) * ct + 128); g = clamp((g - 128) * ct + 128); b = clamp((b - 128) * ct + 128)
    const lum = 0.299 * r + 0.587 * g + 0.114 * b; const hl = p.highlights / 100; const sh = p.shadows / 100
    if (lum > 128) { const f = 1 + hl * 0.5; r = clamp((r - 128) * f + 128); g = clamp((g - 128) * f + 128); b = clamp((b - 128) * f + 128) }
    if (lum < 128) { const f = 1 + sh * 0.5; r = clamp(r * f); g = clamp(g * f); b = clamp(b * f) }
    if (p.vibrance !== 0) { const mx = Math.max(r, g, b); const avg = (r + g + b) / 3; const adj = p.vibrance / 100; const s = mx > 0 ? (mx - Math.min(r, g, b)) / mx : 0; const scale = 1 + adj * (1 - s); r = clamp(avg + (r - avg) * scale); g = clamp(avg + (g - avg) * scale); b = clamp(avg + (b - avg) * scale) }
    const gray = 0.299 * r + 0.587 * g + 0.114 * b; r = clamp(gray + (r - gray) * st); g = clamp(gray + (g - gray) * st); b = clamp(gray + (b - gray) * st)
    r = clamp(r * (1 + p.red / 100)); g = clamp(g * (1 + p.green / 100)); b = clamp(b * (1 + p.blue / 100))
    if (p.hue !== 0) { const cosH = Math.cos(hueRad); const sinH = Math.sin(hueRad); const nr = r * (0.213 + cosH * 0.787 - sinH * 0.213) + g * (0.715 - cosH * 0.715 - sinH * 0.715) + b * (0.072 - cosH * 0.072 + sinH * 0.928); const ng = r * (0.213 - cosH * 0.213 + sinH * 0.143) + g * (0.715 + cosH * 0.285 + sinH * 0.140) + b * (0.072 - cosH * 0.072 - sinH * 0.283); const nb = r * (0.213 - cosH * 0.213 - sinH * 0.787) + g * (0.715 - cosH * 0.715 + sinH * 0.715) + b * (0.072 + cosH * 0.928 + sinH * 0.072); r = clamp(nr); g = clamp(ng); b = clamp(nb) }
    if (p.gamma !== 0) { r = clamp(255 * Math.pow(r / 255, gm)); g = clamp(255 * Math.pow(g / 255, gm)); b = clamp(255 * Math.pow(b / 255, gm)) }
    d[i] = clamp(r); d[i + 1] = clamp(g); d[i + 2] = clamp(b)
  }
  return data
}
self.onmessage = (e: MessageEvent<{ imageData: ImageData; params: AdjustParams }>) => { self.postMessage(applyAdjustment(e.data.imageData, e.data.params)) }
