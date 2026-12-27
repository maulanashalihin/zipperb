// Bongkar logo candidate v4 — Zipper B refined from v3.
// Fixes vs v3: slider is now an elongated vertical body riding the track
// (not a square block, so it no longer reads as a padlock), teeth are
// blockier with a separating outline (less capsule-like), and the spine
// channel is narrower/fainter so it stops reading as a capsule tube.
// Tile/B/colours unchanged. Usage: cd brand && node logo-v4.mjs
import { writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createCanvas, SvgExportFlag } from '@code-a-man/bediz'

const OUT = dirname(fileURLToPath(import.meta.url))
const S = 1024

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r)
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r)
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r)
  ctx.closePath()
}
function lg(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1)
  for (const [o, c] of stops) g.addColorStop(o, c)
  return g
}

function zipperBv4(ctx) {
  rr(ctx, 48, 48, 928, 928, 216)
  ctx.fillStyle = lg(ctx, 48, 48, 976, 976, [[0, '#E63B47'], [0.55, '#C81E2C'], [1, '#9E1424']])
  ctx.fill()
  ctx.strokeStyle = lg(ctx, 308, 213, 717, 811, [[0, '#FFFFFF'], [1, '#E2E2E9']])
  ctx.lineWidth = 98; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.beginPath(); ctx.moveTo(357, 762); ctx.lineTo(357, 262); ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(357, 262); ctx.lineTo(492, 262)
  ctx.bezierCurveTo(594, 262, 640, 318, 640, 388)
  ctx.bezierCurveTo(640, 458, 594, 512, 492, 512); ctx.lineTo(357, 512); ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(357, 512); ctx.lineTo(514, 512)
  ctx.bezierCurveTo(620, 512, 668, 572, 668, 640)
  ctx.bezierCurveTo(668, 712, 614, 762, 514, 762); ctx.lineTo(357, 762); ctx.stroke()

  // faint, narrower channel under the teeth
  rr(ctx, 332, 306, 50, 434, 25); ctx.fillStyle = 'rgba(95,10,22,0.16)'; ctx.fill()
  // blockier interlocking teeth, staggered rows, thin separating outline
  ctx.lineJoin = 'round'
  for (let y = 352; y <= 700; y += 44) {
    rr(ctx, 328, y - 10, 38, 20, 6)
    ctx.fillStyle = lg(ctx, 0, y - 10, 0, y + 10, [[0, '#E6E8EE'], [1, '#A7AEBD']]); ctx.fill()
    ctx.strokeStyle = 'rgba(95,10,22,0.28)'; ctx.lineWidth = 3; ctx.stroke()
    rr(ctx, 348, y + 12, 38, 20, 6)
    ctx.fillStyle = lg(ctx, 0, y + 12, 0, y + 32, [[0, '#D8DBE3'], [1, '#99A1B2']]); ctx.fill()
    ctx.stroke()
  }
  // elongated slider body riding the track (vertical, deeper amber)
  rr(ctx, 326, 242, 62, 96, 16)
  ctx.fillStyle = lg(ctx, 0, 242, 0, 338, [[0, '#F6BE4A'], [1, '#DE8A06']]); ctx.fill()
  rr(ctx, 349, 256, 16, 22, 8); ctx.fillStyle = 'rgba(146,64,0,0.35)'; ctx.fill()
  rr(ctx, 338, 286, 38, 9, 4); ctx.fillStyle = 'rgba(146,64,0,0.45)'; ctx.fill()
  rr(ctx, 338, 304, 38, 9, 4); ctx.fillStyle = 'rgba(146,64,0,0.45)'; ctx.fill()
  // pull-tab ring attached to the slider top, tilted up-left
  ctx.save(); ctx.translate(357, 246); ctx.rotate(-0.4)
  rr(ctx, -9, -6, 18, 28, 8); ctx.fillStyle = '#C77400'; ctx.fill()
  rr(ctx, -29, -104, 58, 102, 29)
  ctx.strokeStyle = lg(ctx, -29, -104, 29, -2, [[0, '#F6BE4A'], [1, '#DE8A06']])
  ctx.lineWidth = 17; ctx.stroke()
  ctx.restore()
}

const raster = createCanvas(S, S)
zipperBv4(raster.getContext('2d'))
await writeFile(join(OUT, 'bongkar-zipper-b-v4.png'), await raster.encode('png'))
const svgCanvas = createCanvas(S, S, SvgExportFlag.NoPrettyXML)
zipperBv4(svgCanvas.getContext('2d'))
await writeFile(join(OUT, 'bongkar-zipper-b-v4.svg'), svgCanvas.getContent())
console.log('wrote bongkar-zipper-b-v4')
