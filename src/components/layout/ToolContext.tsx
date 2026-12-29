'use client'
import { createContext, useContext } from 'react'
import type { Locale } from '@/lib/i18n'
import type { SearchableTool } from './GlobalSearch'
export type Entry = SearchableTool & { group: string }
export const areas = ['all', 'library', 'recent', 'saved'] as const
export type Area = (typeof areas)[number]
type Directory = {
  lang: Locale
  tools: Entry[]
  active?: Entry
  saved: string[]
  recent: string[]
  openMenu: (help: () => void) => void
  track: (path: string) => void
  favorite: (path: string) => void
  clear: () => void
  section: Area
  visit: (section: Area) => void
}
export const ToolContext = createContext<Directory | null>(null)
export function useDirectory() {
  return useContext(ToolContext)!
}
export const validPictures = 'image/jpeg,image/png,image/webp'
export const destinations = [
  '/compress-image',
  '/resize-image',
  '/transform-image',
  '/color-adjust',
  '/blur-image',
  '/watermark',
  '/annotate-image',
  '/rounded-border',
  '/color-picker',
  '/palette-generator',
  '/split-image',
  '/exif-viewer',
  '/remove-metadata',
  '/collage-maker',
]
export const single = ['/annotate-image', '/color-picker', '/palette-generator', '/split-image']
// Hold local files only until the selected tool mounts, without storage or a network upload.
let pending: { path: string; files: FileList } | undefined
export function handoff(path: string, files: FileList) {
  pending = { path, files }
}
export function takeFiles(path: string) {
  if (pending?.path !== path) return
  const files = pending.files
  pending = undefined
  return files
}
export function forgetOtherFiles(path: string) {
  if (pending?.path !== path) pending = undefined
}
export async function samplePicture() {
  const res = await fetch('/images/alpine-lake.jpg')
  if (!res.ok) throw Error()
  const bag = new DataTransfer()
  bag.items.add(new File([await res.blob()], 'alpine-lake.jpg', { type: 'image/jpeg' }))
  return bag.files
}
