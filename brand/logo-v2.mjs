// Bongkar logo candidates v2 — new directions, drawn from code with Bediz.
// User rejected v1 (open box + papers) as too generic / too similar to other brands.
// Usage: cd brand && node logo-v2.mjs
// Outputs per concept: <name>.png (1024) + <name>.svg (true vector).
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
function poly(ctx, pts) {
  ctx.beginPath()
  ctx.moveTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1])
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

// ---- A: Zipper B — bold B, zipper teeth on its contours, pull-tab on top --
function zipperB(ctx) {
  tile(ctx)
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
  // zipper track down the B's spine: centre line + alternating teeth
  ctx.strokeStyle = 'rgba(95,10,22,0.45)'; ctx.lineWidth = 16; ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(357, 296); ctx.lineTo(357, 732); ctx.stroke()
  ctx.fillStyle = 'rgba(95,10,22,0.62)'
  for (let i = 0, y = 318; y <= 724; y += 48, i++) {
    const x = 357 + (i % 2 === 0 ? -17 : 17)
    rr(ctx, x - 17, y - 8, 34, 16, 7); ctx.fill()
  }
  // pull-tab ring above the stem
  ctx.save(); ctx.translate(340, 190); ctx.rotate(-0.4)
  rr(ctx, -11, 26, 22, 30, 8); ctx.fillStyle = '#F59E0B'; ctx.fill()
  rr(ctx, -27, -48, 54, 94, 27)
  ctx.strokeStyle = lg(ctx, -27, -48, 27, 46, [[0, '#FFC04D'], [1, '#F59E0B']])
  ctx.lineWidth = 17; ctx.stroke()
  ctx.restore()
}

// ---- B: exploded bundle — a sealed parcel coming apart into slabs ---------
function slab(ctx, cx, cy, w, h, rot, fill, topFill, tapeOff) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot)
  // top face (lid perspective) so each slab reads as a parcel layer, not a bar
  poly(ctx, [[-w / 2 + 34, -h / 2], [w / 2 - 6, -h / 2], [w / 2 + 22, -h / 2 - 34], [-w / 2 + 68, -h / 2 - 34]])
  ctx.fillStyle = topFill; ctx.fill()
  rr(ctx, -w / 2, -h / 2, w, h, 38)
  ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, fill[0]], [1, fill[1]]]); ctx.fill()
  rr(ctx, tapeOff - 43, -h / 2 + 30, 86, h - 60, 15)
  ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, '#FFF6DE'], [1, '#F3E2B8']]); ctx.fill()
  ctx.restore()
}
function exploded(ctx) {
  slab(ctx, 505, 720, 590, 178, -0.05, ['#C81E2C', '#A81222'], '#DE2531', -10)
  slab(ctx, 488, 492, 545, 165, 0.045, ['#DE2531', '#BC1826'], '#EE3E4C', -6)
  slab(ctx, 535, 272, 495, 155, -0.06, ['#EE3E4C', '#D92B36'], '#F76A78', -2)
  // fragments flying off the top-right
  poly(ctx, [[724, 196], [792, 222], [748, 278]]); ctx.fillStyle = '#F5A623'; ctx.fill()
  poly(ctx, [[796, 322], [850, 302], [846, 356]]); ctx.fillStyle = '#F5A623'; ctx.fill()
  poly(ctx, [[684, 120], [740, 104], [732, 156]]); ctx.fillStyle = '#8F1220'; ctx.fill()
  ctx.beginPath(); ctx.arc(816, 196, 14, 0, Math.PI * 2); ctx.fillStyle = '#F5A623'; ctx.fill()
}

// ---- C: archive tag — pointed tag silhouette, punched hole, B inside ------
function archiveTag(ctx) {
  ctx.save(); ctx.translate(512, 512); ctx.rotate(-0.16)
  const grad = lg(ctx, -340, -210, 300, 210, [[0, '#DE2531'], [0.55, '#C81E2C'], [1, '#9E1424']])
  ctx.beginPath()
  ctx.moveTo(-190, -210)
  ctx.lineTo(212, -210); ctx.quadraticCurveTo(260, -210, 260, -162)
  ctx.lineTo(260, 162); ctx.quadraticCurveTo(260, 210, 212, 210)
  ctx.lineTo(-190, 210)
  ctx.lineTo(-340, 0)
  ctx.closePath()
  // punched hole as a subpath -> evenodd fill cuts it out in raster and SVG
  ctx.moveTo(-211, 0); ctx.arc(-245, 0, 34, 0, Math.PI * 2)
  ctx.fillStyle = grad; ctx.fill('evenodd')
  // hole reinforcement ring
  ctx.beginPath(); ctx.arc(-245, 0, 42, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 10; ctx.stroke()
  // string loop through the hole
  ctx.beginPath(); ctx.arc(-245, 0, 62, Math.PI * 0.6, Math.PI * 1.4)
  ctx.strokeStyle = '#F3E2B8'; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.stroke()
  // B (scaled from the v1 monogram geometry)
  ctx.strokeStyle = lg(ctx, -70, -157, 150, 157, [[0, '#FFFFFF'], [1, '#E2E2E9']])
  ctx.lineWidth = 64; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  ctx.beginPath(); ctx.moveTo(-38, 125); ctx.lineTo(-38, -125); ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-38, -125); ctx.lineTo(30, -125)
  ctx.bezierCurveTo(81, -125, 104, -93, 104, -62)
  ctx.bezierCurveTo(104, -27, 81, 0, 30, 0); ctx.lineTo(-38, 0); ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-38, 0); ctx.lineTo(41, 0)
  ctx.bezierCurveTo(94, 0, 118, 30, 118, 64)
  ctx.bezierCurveTo(118, 100, 91, 125, 41, 125); ctx.lineTo(-38, 125); ctx.stroke()
  ctx.restore()
}

const concepts = [
  ['bongkar-zipper-b', zipperB],
  ['bongkar-exploded', exploded],
  ['bongkar-tag', archiveTag],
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
