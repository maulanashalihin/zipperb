// Bongkar logo candidates v5 — making the B itself unusual (not just decorated).
// A exploded-b: zipper spine on the left, both bowls detached floating right.
// B teeth-mosaic: B silhouette filled with a mosaic of zipper-teeth blocks.
// C custom-b: asymmetric bowls (small upper, oversized lower) + forward lean.
// Usage: cd brand && node logo-v5.mjs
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
function tile(ctx) {
  rr(ctx, 48, 48, 928, 928, 216)
  ctx.fillStyle = lg(ctx, 48, 48, 976, 976, [[0, '#E63B47'], [0.55, '#C81E2C'], [1, '#9E1424']])
  ctx.fill()
}
// zipper channel + staggered metallic teeth centred on cx
function spineTeeth(ctx, cx, y0, y1) {
  rr(ctx, cx - 25, y0, 50, y1 - y0, 25); ctx.fillStyle = 'rgba(95,10,22,0.16)'; ctx.fill()
  ctx.lineJoin = 'round'
  for (let y = y0 + 46; y <= y1 - 34; y += 44) {
    rr(ctx, cx - 29, y - 10, 38, 20, 6)
    ctx.fillStyle = lg(ctx, 0, y - 10, 0, y + 10, [[0, '#E6E8EE'], [1, '#A7AEBD']]); ctx.fill()
    ctx.strokeStyle = 'rgba(95,10,22,0.28)'; ctx.lineWidth = 3; ctx.stroke()
    rr(ctx, cx - 9, y + 12, 38, 20, 6)
    ctx.fillStyle = lg(ctx, 0, y + 12, 0, y + 32, [[0, '#D8DBE3'], [1, '#99A1B2']]); ctx.fill()
    ctx.stroke()
  }
}
// elongated slider + pull-tab ring, centred on cx, top at y
function sliderTab(ctx, cx, y) {
  rr(ctx, cx - 31, y, 62, 96, 16)
  ctx.fillStyle = lg(ctx, 0, y, 0, y + 96, [[0, '#F6BE4A'], [1, '#DE8A06']]); ctx.fill()
  rr(ctx, cx - 8, y + 14, 16, 22, 8); ctx.fillStyle = 'rgba(146,64,0,0.35)'; ctx.fill()
  rr(ctx, cx - 19, y + 44, 38, 9, 4); ctx.fillStyle = 'rgba(146,64,0,0.45)'; ctx.fill()
  rr(ctx, cx - 19, y + 62, 38, 9, 4); ctx.fillStyle = 'rgba(146,64,0,0.45)'; ctx.fill()
  ctx.save(); ctx.translate(cx, y + 4); ctx.rotate(-0.4)
  rr(ctx, -9, -6, 18, 28, 8); ctx.fillStyle = '#C77400'; ctx.fill()
  rr(ctx, -29, -104, 58, 102, 29)
  ctx.strokeStyle = lg(ctx, -29, -104, 29, -2, [[0, '#F6BE4A'], [1, '#DE8A06']])
  ctx.lineWidth = 17; ctx.stroke()
  ctx.restore()
}
const B_GRAD = (ctx) => lg(ctx, 308, 213, 717, 811, [[0, '#FFFFFF'], [1, '#E2E2E9']])

// ---- A: exploded B --------------------------------------------------------
function explodedB(ctx) {
  tile(ctx)
  ctx.strokeStyle = B_GRAD(ctx); ctx.lineWidth = 98; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  // stem (the zipper spine) stays whole
  ctx.beginPath(); ctx.moveTo(357, 762); ctx.lineTo(357, 262); ctx.stroke()
  // upper bowl detached: floated right on its own row (aligned, tiny tilt)
  ctx.save(); ctx.translate(469, 262); ctx.rotate(-0.02)
  ctx.beginPath()
  ctx.moveTo(0, 0); ctx.lineTo(135, 0)
  ctx.bezierCurveTo(237, 0, 283, 56, 283, 126)
  ctx.bezierCurveTo(283, 196, 237, 250, 135, 250); ctx.lineTo(0, 250); ctx.stroke()
  ctx.restore()
  // lower bowl detached: floated right on its own row (aligned, tiny tilt)
  ctx.save(); ctx.translate(469, 512); ctx.rotate(0.03)
  ctx.beginPath()
  ctx.moveTo(0, 0); ctx.lineTo(157, 0)
  ctx.bezierCurveTo(263, 0, 311, 60, 311, 128)
  ctx.bezierCurveTo(311, 200, 257, 250, 157, 250); ctx.lineTo(0, 250); ctx.stroke()
  ctx.restore()
  spineTeeth(ctx, 357, 306, 740)
  sliderTab(ctx, 357, 242)
}

// ---- B: teeth-mosaic B ----------------------------------------------------
function bPath(ctx) {
  ctx.beginPath()
  // outer silhouette (clockwise)
  ctx.moveTo(314, 219)
  ctx.lineTo(498, 219)
  ctx.bezierCurveTo(596, 219, 684, 288, 684, 380)
  ctx.bezierCurveTo(684, 442, 648, 488, 588, 505)
  ctx.bezierCurveTo(640, 522, 692, 566, 692, 636)
  ctx.bezierCurveTo(692, 724, 612, 805, 500, 805)
  ctx.lineTo(314, 805)
  ctx.closePath()
  // counters (counter-clockwise so nonzero clip also excludes them)
  ctx.moveTo(412, 449)
  ctx.lineTo(500, 449)
  ctx.bezierCurveTo(545, 449, 572, 420, 572, 380)
  ctx.bezierCurveTo(572, 340, 545, 311, 500, 311)
  ctx.lineTo(412, 311)
  ctx.closePath()
  ctx.moveTo(412, 711)
  ctx.lineTo(510, 711)
  ctx.bezierCurveTo(562, 711, 594, 686, 594, 638)
  ctx.bezierCurveTo(594, 590, 562, 555, 510, 555)
  ctx.lineTo(412, 555)
  ctx.closePath()
}
function mosaicB(ctx) {
  tile(ctx)
  bPath(ctx)
  ctx.fillStyle = lg(ctx, 314, 219, 692, 805, [[0, '#FFFFFF'], [1, '#E4E6EC']])
  ctx.fill('evenodd')
  // clip to the B, then stamp a mosaic of zipper-teeth blocks
  ctx.save()
  bPath(ctx); ctx.clip()
  const shades = ['#FFFFFF', '#FFFFFF', '#EDEFF4', '#E4E7ED', '#D8DBE3']
  let row = 0
  for (let y = 228; y < 796; y += 46, row++) {
    const off = (row % 2) * 27
    let col = 0
    for (let x = 314 + off; x < 700; x += 54, col++) {
      const k = (row * 3 + col * 7) % 11
      rr(ctx, x, y, 40, 24, 7)
      ctx.fillStyle = shades[k % shades.length]
      ctx.fill()
    }
  }
  ctx.restore()
  // unifying sheen so small sizes still read as one letterform
  bPath(ctx)
  ctx.fillStyle = lg(ctx, 314, 219, 692, 805, [[0, 'rgba(255,255,255,0.20)'], [1, 'rgba(20,16,32,0.07)']])
  ctx.fill('evenodd')
}

// ---- C: custom-proportion B ------------------------------------------------
function customB(ctx) {
  tile(ctx)
  ctx.save()
  ctx.transform(1, 0, -0.07, 1, 42, 0) // forward lean
  ctx.strokeStyle = lg(ctx, 320, 200, 760, 840, [[0, '#FFFFFF'], [1, '#E2E2E9']])
  ctx.lineWidth = 100; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.beginPath(); ctx.moveTo(370, 790); ctx.lineTo(370, 250); ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(370, 250); ctx.lineTo(520, 250)
  ctx.bezierCurveTo(610, 250, 650, 320, 650, 375)
  ctx.bezierCurveTo(650, 430, 605, 452, 520, 452); ctx.lineTo(370, 452); ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(370, 452); ctx.lineTo(545, 452)
  ctx.bezierCurveTo(655, 452, 710, 520, 710, 620)
  ctx.bezierCurveTo(710, 725, 630, 790, 545, 790); ctx.lineTo(370, 790); ctx.stroke()
  spineTeeth(ctx, 370, 326, 756)
  sliderTab(ctx, 370, 232)
  ctx.restore()
}

const concepts = [
  ['bongkar-b-exploded-v5', explodedB],
  ['bongkar-b-mosaic-v5', mosaicB],
  ['bongkar-b-custom-v5', customB],
]
for (const [name, draw] of concepts) {
  const raster = createCanvas(S, S)
  draw(raster.getContext('2d'))
  await writeFile(join(OUT, `${name}.png`), await raster.encode('png'))
  const svgCanvas = createCanvas(S, S, SvgExportFlag.NoPrettyXML)
  draw(svgCanvas.getContext('2d'))
  await writeFile(join(OUT, `${name}.svg`), svgCanvas.getContent())
  console.log('wrote', name)
}
