export type Panel = 'filters' | 'tune' | 'crop' | 'text' | 'frame' | 'more'
export const quickModes: Record<string, Panel> = {
  '/color-adjust': 'tune',
  '/transform-image': 'crop',
  '/watermark': 'text',
  '/rounded-border': 'frame',
}
export const looks = [
  ['原图', 'Original', 0, 0, 0, 0, 0],
  ['晴空', 'Clear', 6, 9, 20, -5, 0],
  ['暖阳', 'Sunlit', 7, 4, 7, 22, 4],
  ['胶片', 'Film', 0, 14, -18, 12, 12],
  ['薄荷', 'Mint', 8, -8, 0, -18, 4],
  ['鲜明', 'Vivid', 3, 16, 39, 0, 0],
  ['黑白', 'Mono', 0, 12, -100, 0, 0],
] as const
export const tones = {
  light: ['亮度', 'Light'],
  contrast: ['对比度', 'Contrast'],
  color: ['饱和度', 'Color'],
  warm: ['色温', 'Warmth'],
  fade: ['褪色', 'Fade'],
}
export type Tone = keyof typeof tones
export const full = { x: 0, y: 0, width: 100, height: 100 }
export const defaults = {
  crop: full,
  turn: 0,
  flipX: false,
  flipY: false,
  aspect: 0,
  look: 0,
  strength: 100,
  light: 0,
  contrast: 0,
  color: 0,
  warm: 0,
  fade: 0,
  caption: '',
  size: 7,
  ink: '#ffffff',
  x: 50,
  y: 75,
  border: 0,
  radius: 0,
  paper: '#ffffff',
}
export type Edits = typeof defaults
export type Picture = { file: File; image: HTMLImageElement; thumb: string }
export function extent(image: HTMLImageElement, e: Edits) {
  const { naturalWidth: a, naturalHeight: b } = image
  const width = e.turn % 2 ? b : a,
    height = e.turn % 2 ? a : b
  const innerW = Math.max(1, Math.round((width * e.crop.width) / 100)),
    innerH = Math.max(1, Math.round((height * e.crop.height) / 100))
  const border = Math.round((Math.min(innerW, innerH) * e.border) / 100)
  return { width, height, innerW, innerH, border, w: innerW + 2 * border, h: innerH + 2 * border }
}
export function rotate(e: Edits) {
  const { x, y, width, height } = e.crop
  return {
    ...e,
    turn: (e.turn + 1) % 4,
    flipX: e.flipY,
    flipY: e.flipX,
    aspect: e.aspect ? 1 / e.aspect : 0,
    crop: { x: 100 - y - height, y: x, width: height, height: width },
  }
}
export function cropTo(image: HTMLImageElement, e: Edits, aspect: number) {
  if (!aspect) return full
  const { width: w, height: h } = extent(image, e)
  const width = Math.min(100, (100 * h * aspect) / w),
    height = Math.min(100, (100 * w) / h / aspect)
  return { x: (100 - width) / 2, y: (100 - height) / 2, width, height }
}
export function byteSize(n: number) {
  return n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(2) + ' MB'
}
// Canvas filter support varies on phones. Use identical channel math for previews and exports.
function grade(ctx: CanvasRenderingContext2D, e: Edits) {
  const [, , l, c, s, t, f] = looks[e.look],
    mix = e.strength / 100
  const gain = 1 + (c * mix + e.contrast) * 0.008,
    sat = Math.max(0, 1 + (s * mix + e.color) / 100)
  const bias = 128 * (1 - gain) + (e.light + l * mix) * 1.6,
    heat = (e.warm + t * mix) * 0.62,
    lift = (e.fade + f * mix) * 1.25
  if (gain === 1 && sat === 1 && !bias && !heat && !lift) return
  const pixels = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height),
    p = pixels.data
  const scale = 1 - lift / 255,
    k = scale * gain,
    off = scale * bias + lift
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i],
      g = p[i + 1],
      b = p[i + 2],
      gray = (r * 0.2126 + g * 0.7152 + b * 0.0722) * (1 - sat)
    p[i] = (gray + r * sat) * k + off + heat
    p[i + 1] = (gray + g * sat) * k + off
    p[i + 2] = (gray + b * sat) * k + off - heat
  }
  ctx.putImageData(pixels, 0, 0)
}
export function render(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  e: Edits,
  scale: number,
  jpeg = false,
) {
  const { width, height, innerW, innerH, border, w, h } = extent(image, e)
  canvas.width = Math.max(1, Math.round(w * scale))
  canvas.height = Math.max(1, Math.round(h * scale))
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw Error('Canvas unavailable')
  ctx.save()
  ctx.scale(canvas.width / w, canvas.height / h)
  ctx.translate(border + width * (0.5 - e.crop.x / 100), border + height * (0.5 - e.crop.y / 100))
  ctx.scale(e.flipX ? -1 : 1, e.flipY ? -1 : 1)
  ctx.rotate((e.turn * Math.PI) / 2)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2)
  ctx.restore()
  grade(ctx, e)
  ctx.save()
  ctx.scale(canvas.width / w, canvas.height / h)
  const min = Math.min(innerW, innerH)
  if (border || e.radius) {
    ctx.globalCompositeOperation = 'destination-in'
    ctx.beginPath()
    const r = (min * e.radius) / 100
    ctx.moveTo(border + r, border)
    ctx.arcTo(w - border, border, w - border, h - border, r)
    ctx.arcTo(w - border, h - border, border, h - border, r)
    ctx.arcTo(border, h - border, border, border, r)
    ctx.arcTo(border, border, w - border, border, r)
    ctx.closePath()
    ctx.fill()
  }
  if (border || jpeg) {
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = border ? e.paper : '#ffffff'
    ctx.fillRect(0, 0, w, h)
  }
  ctx.globalCompositeOperation = 'source-over'
  if (e.caption.trim()) {
    const font = (min * e.size) / 100
    ctx.font = 'bold ' + font + 'px -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = e.ink
    ctx.shadowColor = 'rgba(0,0,0,.42)'
    ctx.shadowBlur = font * 0.11 * scale
    ctx.shadowOffsetY = font * 0.04 * scale
    const maxWidth = innerW * 0.94,
      half = Math.min(ctx.measureText(e.caption).width, maxWidth) / 2
    const x = Math.max(border + half, Math.min(w - border - half, (w * e.x) / 100)),
      y = Math.max(border + font * 0.55, Math.min(h - border - font * 0.55, (h * e.y) / 100))
    ctx.fillText(e.caption, x, y, maxWidth)
  }
  ctx.restore()
}
export function preview(image: HTMLImageElement, look: number) {
  const canvas = document.createElement('canvas')
  render(
    canvas,
    image,
    { ...defaults, look, crop: cropTo(image, defaults, 1.16) },
    154 / Math.max(1, Math.min(image.naturalWidth, 1.16 * image.naturalHeight)),
  )
  return canvas.toDataURL('image/jpeg', 0.8)
}
export async function decode(file: File): Promise<Picture> {
  const url = URL.createObjectURL(file),
    image = new Image()
  try {
    image.src = url
    await image.decode()
    return { file, image, thumb: preview(image, 0) }
  } finally {
    URL.revokeObjectURL(url)
  }
}
export const boundScale = (w: number, h: number) =>
  Math.min(8192 / w, 8192 / h, Math.sqrt(16_000_000 / (w * h)), 4)
export async function encode(pic: Picture, edit: Edits, format: string, quality: number, scale: number) {
  const canvas = document.createElement('canvas')
  try {
    const mime = 'image/' + format
    render(canvas, pic.image, edit, scale, format === 'jpeg')
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, mime, quality / 100))
    if (!blob || blob.type !== mime) throw Error('Format unavailable')
    const name = pic.file.name.replace(/\.[^.]+$/, '') + '-PictKit.' + (format === 'jpeg' ? 'jpg' : format)
    return new File([blob], name, { type: blob.type })
  } finally {
    canvas.width = canvas.height = 1
  }
}

// Keep the original bytes (including EXIF) until the photo has been modified.
export async function currentFile(pic: Picture, edit: Edits) {
  if (edit === defaults) return pic.file
  const { w, h } = extent(pic.image, edit)
  return encode(pic, edit, 'png', 100, Math.min(1, boundScale(w, h)))
}
export function thumbnail(pic: Picture, edit: Edits) {
  if (edit === defaults) return pic.thumb
  const { w, h } = extent(pic.image, edit)
  const canvas = document.createElement('canvas')
  render(canvas, pic.image, edit, Math.min(1, 160 / Math.max(w, h)))
  return canvas.toDataURL('image/png')
}
