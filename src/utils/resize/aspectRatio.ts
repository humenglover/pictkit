import { unitToPx } from './units'
import type { Unit } from './units'

export interface ResizeParams {
  resizeMode: 'percentage' | 'exactSize' | 'longEdge' | 'shortEdge' | 'fitInside' | 'fill'
  percentage: number
  exactWidth: number | ''
  exactHeight: number | ''
  longEdge: number | ''
  shortEdge: number | ''
  unit: Unit
  dpi: number
  preventUpscaling: boolean
  keepRatio: boolean
  algorithm?: string
}

export const calculateResize = (
  origW: number,
  origH: number,
  params: ResizeParams
): { newW: number; newH: number } => {
  let newW = origW
  let newH = origH

  const getPx = (val: number | '') => unitToPx(val === '' ? 0 : val, params.unit, params.dpi)

  switch (params.resizeMode) {
    case 'percentage': {
      const scale = (params.percentage || 100) / 100
      newW = Math.round(origW * scale)
      newH = Math.round(origH * scale)
      break
    }
    case 'exactSize': {
      const targetW = params.exactWidth === '' ? 0 : getPx(params.exactWidth)
      const targetH = params.exactHeight === '' ? 0 : getPx(params.exactHeight)
      
      if (params.keepRatio) {
        if (targetW > 0 && targetH === 0) {
          newW = targetW
          newH = Math.round(origH * (targetW / origW))
        } else if (targetH > 0 && targetW === 0) {
          newH = targetH
          newW = Math.round(origW * (targetH / origH))
        } else if (targetW > 0 && targetH > 0) {
          // If both provided and keepRatio is true, it behaves like fitInside
          const ratioW = targetW / origW
          const ratioH = targetH / origH
          const scale = Math.min(ratioW, ratioH)
          newW = Math.round(origW * scale)
          newH = Math.round(origH * scale)
        } else {
          newW = origW
          newH = origH
        }
      } else {
        newW = targetW || origW
        newH = targetH || origH
      }
      break
    }
    case 'longEdge': {
      const edge = params.longEdge === '' ? Math.max(origW, origH) : getPx(params.longEdge)
      if (origW > origH) {
        newW = edge
        newH = Math.round(origH * (edge / origW))
      } else {
        newH = edge
        newW = Math.round(origW * (edge / origH))
      }
      break
    }
    case 'shortEdge': {
      const edge = params.shortEdge === '' ? Math.min(origW, origH) : getPx(params.shortEdge)
      if (origW < origH) {
        newW = edge
        newH = Math.round(origH * (edge / origW))
      } else {
        newH = edge
        newW = Math.round(origW * (edge / origH))
      }
      break
    }
    case 'fitInside': {
      const tw = params.exactWidth === '' ? origW : getPx(params.exactWidth)
      const th = params.exactHeight === '' ? origH : getPx(params.exactHeight)
      const ratioW = tw / origW
      const ratioH = th / origH
      const scale = Math.min(ratioW, ratioH)
      newW = Math.round(origW * scale)
      newH = Math.round(origH * scale)
      break
    }
    case 'fill': {
      const tw = params.exactWidth === '' ? origW : getPx(params.exactWidth)
      const th = params.exactHeight === '' ? origH : getPx(params.exactHeight)
      const ratioW = tw / origW
      const ratioH = th / origH
      const scale = Math.max(ratioW, ratioH)
      newW = Math.round(origW * scale)
      newH = Math.round(origH * scale)
      break
    }
  }

  // Handle prevent upscaling
  if (params.preventUpscaling && (newW > origW || newH > origH)) {
    // We only downscale it back to original if it exceeds
    // In fitInside/fill, it might exceed both. We need to scale proportionally back
    const scaleW = origW / newW
    const scaleH = origH / newH
    const scale = Math.min(scaleW, scaleH)
    if (scale < 1) {
      newW = Math.round(newW * scale)
      newH = Math.round(newH * scale)
    }
  }

  // Failsafe
  if (newW < 1) newW = 1
  if (newH < 1) newH = 1

  return { newW, newH }
}
