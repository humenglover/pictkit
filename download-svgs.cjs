const fs = require('fs')
const path = require('path')
const https = require('https')

const POPULAR_ICONS = [
  'activity', 'alert-circle', 'alert-triangle', 'align-center', 'align-justify', 'align-left', 'align-right', 'anchor', 'aperture', 'archive', 'arrow-down', 'arrow-left', 'arrow-right', 'arrow-up', 'at-sign', 'award', 'bar-chart', 'battery', 'bell', 'bluetooth', 'bold', 'book', 'bookmark', 'box', 'briefcase', 'calendar', 'camera', 'cast', 'check-circle', 'check', 'chevron-down', 'chevron-left', 'chevron-right', 'chevron-up', 'chrome', 'circle', 'clipboard', 'clock', 'cloud', 'code', 'coffee', 'command', 'compass', 'copy', 'cpu', 'credit-card', 'crop', 'crosshair', 'database', 'delete', 'disc', 'dollar-sign', 'download', 'droplet', 'edit', 'eye-off', 'eye', 'facebook', 'feather', 'figma', 'file', 'film', 'filter', 'flag', 'folder', 'framer', 'frown', 'gift', 'github', 'gitlab', 'globe', 'grid', 'hard-drive', 'hash', 'headphones', 'heart', 'help-circle', 'hexagon', 'home', 'image', 'inbox', 'info', 'instagram', 'italic', 'key', 'layers', 'layout', 'life-buoy', 'link', 'linkedin', 'list', 'loader', 'lock', 'log-in', 'log-out', 'mail', 'map-pin', 'map', 'maximize', 'menu', 'message-circle', 'message-square', 'mic', 'minimize', 'minus', 'monitor', 'moon', 'mouse-pointer', 'move', 'music', 'navigation', 'octagon', 'package', 'paperclip', 'pause', 'percent', 'phone', 'pie-chart', 'play', 'plus', 'pocket', 'power', 'printer', 'radio', 'refresh-ccw', 'refresh-cw', 'repeat', 'rewind', 'save', 'scissors', 'search', 'send', 'server', 'settings', 'share-2', 'share', 'shield', 'shopping-bag', 'shopping-cart', 'shuffle', 'sidebar', 'skip-back', 'skip-forward', 'slack', 'slash', 'sliders', 'smartphone', 'smile', 'speaker', 'square', 'star', 'sun', 'tablet', 'tag', 'target', 'terminal', 'thermometer', 'thumbs-down', 'thumbs-up', 'tool', 'trash-2', 'trash', 'trello', 'trending-down', 'trending-up', 'triangle', 'truck', 'tv', 'twitch', 'twitter', 'type', 'umbrella', 'underline', 'unlock', 'upload', 'user', 'users', 'video', 'voicemail', 'volume-2', 'volume-x', 'volume', 'watch', 'wifi', 'wind', 'x', 'youtube', 'zap', 'zoom-in', 'zoom-out'
]

const outDir = path.join(__dirname, 'public', 'icons', 'svg')

const download = (url, dest) => {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest)
    https.get(url, response => {
      if (response.statusCode === 302) {
        https.get(response.headers.location, res2 => {
          res2.pipe(file)
          file.on('finish', () => { file.close(); resolve() })
        }).on('error', reject)
      } else {
        response.pipe(file)
        file.on('finish', () => { file.close(); resolve() })
      }
    }).on('error', err => {
      fs.unlink(dest, () => {})
      reject(err)
    })
  })
}

async function run() {
  console.log(`Downloading ${POPULAR_ICONS.length} icons...`)
  let count = 0
  for (const name of POPULAR_ICONS) {
    const url = `https://unpkg.com/lucide-static@0.378.0/icons/${name}.svg`
    const dest = path.join(outDir, `${name}.svg`)
    if (!fs.existsSync(dest)) {
      try {
        await download(url, dest)
        count++
        if (count % 20 === 0) console.log(`Downloaded ${count}...`)
      } catch (e) {
        console.error(`Failed: ${name}`, e.message)
      }
    }
  }
  console.log('Done.')
}

run()
