import fs from 'node:fs/promises'
import sharp from 'sharp'
const source = await fs.readFile('public/brand/pictkit.svg', 'utf8')
const dark = source.replace('#123F35', '#F1FFF4').replace('#008663', '#54E4AF').replace('#054E42', '#47DEAB')
const icon =
  source.replace('width="400"', 'width="100"').replace('0 0 400 100', '0 0 100 100').split('<g id="name"')[0] +
  '</svg>\n'
const png = (svg, size) => sharp(Buffer.from(svg), { density: 960 }).resize(size).png().toBuffer()
await fs.writeFile('public/brand/pictkit-dark.svg', dark)
await fs.writeFile('public/brand/mark.svg', icon)
await fs.writeFile(
  'public/favicon.svg',
  icon
    .replace('0 0 100 100', '2 2 94 96')
    .replace('<title>', '<style>@media(prefers-color-scheme:dark){#fold{fill:#47DEAB}}</style><title>'),
)
const thumb = await png(icon, 512)
for (const p of ['public/images/logo.png', 'src/assets/logo.png']) await fs.writeFile(p, thumb)
const apple = icon
  .replace('0 0 100 100', '-14 -14 128 128')
  .replace('<g id="symbol">', '<rect x="-14" y="-14" width="128" height="128" fill="#FAFBF5"/><g id="symbol">')
await fs.writeFile('public/apple-touch-icon.png', await png(apple, 180))
// ICO supports one PNG for each requested resolution.
const sizes = [16, 32, 48, 64, 128, 256]
const images = await Promise.all(sizes.map((s) => png(icon, s)))
const dir = Buffer.alloc(6 + sizes.length * 16)
dir.writeUInt16LE(1, 2)
dir.writeUInt16LE(sizes.length, 4)
let offset = dir.length
images.forEach((image, i) => {
  const p = 6 + 16 * i
  dir[p] = dir[p + 1] = sizes[i] % 256
  dir.writeUInt16LE(1, p + 4)
  dir.writeUInt16LE(32, p + 6)
  dir.writeUInt32LE(image.length, p + 8)
  dir.writeUInt32LE(offset, p + 12)
  offset += image.length
})
for (const p of ['public/favicon.ico', 'public/logo.ico', 'src/assets/logo.ico'])
  await fs.writeFile(p, Buffer.concat([dir, ...images]))
