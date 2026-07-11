export type Unit = 'px' | 'cm' | 'inch'

export const pxToUnit = (px: number, unit: Unit, dpi: number = 72): number => {
  if (unit === 'px') return px
  if (unit === 'inch') return Number((px / dpi).toFixed(2))
  if (unit === 'cm') return Number(((px / dpi) * 2.54).toFixed(2))
  return px
}

export const unitToPx = (val: number, unit: Unit, dpi: number = 72): number => {
  if (unit === 'px') return Math.round(val)
  if (unit === 'inch') return Math.round(val * dpi)
  if (unit === 'cm') return Math.round((val / 2.54) * dpi)
  return Math.round(val)
}
