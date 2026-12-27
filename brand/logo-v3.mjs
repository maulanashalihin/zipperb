// Bongkar logo candidate v3 — improved Zipper B (from saved v2a).
// Improvements over v2a: real zipper anatomy on the B spine — dark channel,
// two staggered interlocking rows of metallic teeth (no ruler-like centre
// ticks), an amber slider block seated on the track, and a larger pull-tab
// ring attached to the slider. Tile/B/colours unchanged.
// Usage: cd brand && node logo-v3.mjs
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

function zipperBv3(ctx) {
  // tile
  rr(ctx, 48, 48, 928, 928, 216)
  ctx.fillStyle = lg(ctx, 48, 48, 976, 976, [[0, '#E63B47'], [0.55, '#C81E2C'], [1, '#9E1424']])
  ctx.fill()
  // B letterform (same geometry as v2a)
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

  // zipper channel down the spine
  rr(ctx, 327, 298, 60, 444, 30); ctx.fillStyle = 'rgba(95,10,22,0.28)'; ctx.fill()
  // two staggered rows of metallic teeth interlocking at the centre seam
  for (let y = 322; y <= 706; y += 42) {
    rr(ctx, 330, y - 9, 36, 18, 8)
    ctx.fillStyle = lg(ctx, 0, y - 9, 0, y + 9, [[0, '#D9DBE2'], [1, '#969DAE']]); ctx.fill()
    rr(ctx, 348, y + 12, 36, 18, 8)
    ctx.fillStyle = lg(ctx, 0, y + 12, 0, y + 30, [[0, '#C9CCD6'], [1, '#878FA2']]); ctx.fill()
  }
  // slider block seated on the track
  rr(ctx, 320, 252, 74, 62, 14)
  ctx.fillStyle = lg(ctx, 320, 252, 394, 314, [[0, '#FFC04D'], [1, '#F59E0B']]); ctx.fill()
  rr(ctx, 340, 269, 34, 28, 8); ctx.fillStyle = 'rgba(120,53,0,0.38)'; ctx.fill()
  // pull-tab ring attached to the slider, tilted up-left
  ctx.save(); ctx.translate(357, 254); ctx.rotate(-0.45)
  rr(ctx, -10, -8, 20, 30, 8); ctx.fillStyle = '#D97706'; ctx.fill()
  rr(ctx, -30, -108, 60, 104, 30)
  ctx.strokeStyle = lg(ctx, -30, -108, 30, -4, [[0, '#FFC04D'], [1, '#F59E0B']])
  ctx.lineWidth = 18; ctx.stroke()
  ctx.restore()
}

const raster = createCanvas(S, S)
zipperBv3(raster.getContext('2d'))
await writeFile(join(OUT, 'bongkar-zipper-b-v3.png'), await raster.encode('png'))
const svgCanvas = createCanvas(S, S, SvgExportFlag.NoPrettyXML)
zipperBv3(svgCanvas.getContext('2d'))
await writeFile(join(OUT, 'bongkar-zipper-b-v3.svg'), svgCanvas.getContent())
console.log('wrote bongkar-zipper-b-v3')
