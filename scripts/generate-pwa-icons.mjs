import { mkdir, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const markRaw = await readFile(new URL('../public/brand/mark.svg', import.meta.url), 'utf8')
// Extract inner <g>...</g> content from mark.svg
const innerMatch = markRaw.match(/<g id="symbol">([\s\S]*?)<\/g>/)
if (!innerMatch) throw new Error('Could not find <g id="symbol"> in public/brand/mark.svg')
const symbol = innerMatch[1].trim()

const target = (name) => new URL('../public/' + name, import.meta.url)

// Full-bleed square icon for Apple touch icon & standard PWA icons
const square = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 124 124">
  <rect x="-12" y="-12" width="124" height="124" fill="#fafbf5"/>
  <g>${symbol}</g>
</svg>
`

// Android Adaptive Maskable icon: keeps mark inside central 64% safe zone
const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-26 -26 152 152">
  <rect x="-26" y="-26" width="152" height="152" fill="#fafbf5"/>
  <g>${symbol}</g>
</svg>
`

// Rounded favicon for browser tabs
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 112 112">
  <rect x="-6" y="-6" width="112" height="112" rx="24" fill="#fafbf5"/>
  <g>${symbol}</g>
</svg>
`

const png = (art, size) => sharp(Buffer.from(art)).resize(size, size).png().toBuffer()

await mkdir(target('icons/'), { recursive: true })
await writeFile(target('icons/app-icon.svg'), square)
await writeFile(target('icons/maskable-icon.svg'), maskable)

for (const size of [16, 32, 48, 96]) {
  await writeFile(target(`favicon-${size}x${size}.png`), await png(favicon, size))
}
await writeFile(target('apple-touch-icon.png'), await png(square, 180))

for (const size of [192, 512, 1024]) {
  await writeFile(target(`icons/pwa-${size}x${size}.png`), await png(square, size))
}
for (const size of [192, 512]) {
  await writeFile(target(`icons/maskable-${size}x${size}.png`), await png(maskable, size))
}

console.log('✓ Generated full PictKit PWA, Apple touch, favicon, and Android maskable icon suite')
