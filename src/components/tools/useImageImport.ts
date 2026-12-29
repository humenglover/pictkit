'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
export interface ImageFile {
  id: string
  file: File
  url: string
  name: string
  w: number
  h: number
  size: number
  type: string
}

async function loadImage(url: string) {
  const image = new Image()
  await new Promise<void>((ok, fail) => {
    image.onload = () => ok()
    image.onerror = () => fail()
    image.src = url
  })
  return image
}

// Some mobile browsers decode a photo in <img> but reject createImageBitmap,
// or do not implement its resize options. Use the same dimensions in both paths.
export type PhotoBitmap = ImageBitmap | (HTMLCanvasElement & { close: () => void })
export async function photoBitmap(file: File, opts?: ImageBitmapOptions): Promise<PhotoBitmap> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, opts)
    } catch {
      /* Fall through to the image decoder. */
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const image = await loadImage(url)
    const canvas = document.createElement('canvas')
    canvas.width = opts?.resizeWidth ?? image.naturalWidth
    canvas.height = opts?.resizeHeight ?? image.naturalHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) throw Error('Canvas unavailable')
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    return Object.assign(canvas, {
      close: () => {
        canvas.width = canvas.height = 1
      },
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

// The preview only needs natural dimensions. No secure-context API or full-size
// bitmap is required, including when previewing over a LAN from a phone.
async function inspect(file: File): Promise<ImageFile | null> {
  const url = URL.createObjectURL(file)
  try {
    const image = await loadImage(url)
    const w = image.naturalWidth,
      h = image.naturalHeight
    if (!w || !h) throw Error('Empty image')
    return {
      id: url,
      url,
      file,
      name: file.name,
      w,
      h,
      size: file.size,
      type:
        file.type || 'image/' + (file.name.split('.').pop() || 'png').toLowerCase().replace(/^jpg$/, 'jpeg'),
    }
  } catch {
    URL.revokeObjectURL(url)
    return null
  }
}

export function useImageImport(append: (images: ImageFile[]) => void) {
  const [importing, load] = useState(false)
  const [failed, fail] = useState(false)
  const live = useRef(false),
    count = useRef(0)
  const add = useRef(append)
  add.current = append
  useEffect(() => {
    live.current = true
    return () => {
      live.current = false
    }
  }, [])
  const addFiles = useCallback(async (input: FileList | File[]) => {
    const files = Array.from(input).slice(0, 50)
    if (!files.length) return
    count.current++
    load(true)
    fail(false)
    try {
      const images: ImageFile[] = []
      // Limit simultaneous decodes of large camera photos, keeping selection order.
      for (let i = 0; i < files.length && live.current; i += 3) {
        const group = await Promise.all(files.slice(i, i + 3).map(inspect))
        for (const image of group) if (image) images.push(image)
      }
      if (!live.current) images.forEach((img) => URL.revokeObjectURL(img.url))
      else if (images.length) add.current(images)
      else fail(true)
    } finally {
      count.current--
      if (live.current && !count.current) load(false)
    }
  }, [])
  return { importing, failed, addFiles }
}
