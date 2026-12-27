// Bongkar logo candidates v6 — "half-open zipper" applied to the custom B (v5C).
// A half-zipped spine: teeth interlocked above a mid-stem slider, parted
// below it over a widening opening wedge, pull-tab dangling over the gap.
// B unzipping junction: slider at the bowl junction, lower bowl parted
// down-right with exposed teeth rows facing each other across the gap.
// Usage: cd brand && node logo-v6.mjs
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
function tooth(ctx, cx, cy, w, h, rot, c0, c1) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot)
  rr(ctx, -w / 2, -h / 2, w, h, 6)
  ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, c0], [1, c1]]); ctx.fill()
  ctx.strokeStyle = 'rgba(95,10,22,0.28)'; ctx.lineWidth = 3; ctx.stroke()
  ctx.restore()
}
// custom B strokes (stem + upper bowl), gradient set by caller
function customUpper(ctx) {
  ctx.beginPath(); ctx.moveTo(370, 790); ctx.lineTo(370, 250); ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(370, 250); ctx.lineTo(520, 250)
  ctx.bezierCurveTo(610, 250, 650, 320, 650, 375)
  ctx.bezierCurveTo(650, 430, 605, 452, 520, 452); ctx.lineTo(370, 452); ctx.stroke()
}
function customLowerRelative(ctx) {
  // lower bowl in junction-local coords (origin at 370,452)
  ctx.beginPath()
  ctx.moveTo(0, 0); ctx.lineTo(175, 0)
  ctx.bezierCurveTo(285, 0, 340, 68, 340, 168)
  ctx.bezierCurveTo(340, 273, 260, 338, 175, 338); ctx.lineTo(0, 338); ctx.stroke()
}
function sliderBody(ctx, cx, y) {
  rr(ctx, cx - 31, y, 62, 96, 16)
  ctx.fillStyle = lg(ctx, 0, y, 0, y + 96, [[0, '#F6BE4A'], [1, '#DE8A06']]); ctx.fill()
  rr(ctx, cx - 8, y + 14, 16, 22, 8); ctx.fillStyle = 'rgba(146,64,0,0.35)'; ctx.fill()
  rr(ctx, cx - 19, y + 44, 38, 9, 4); ctx.fillStyle = 'rgba(146,64,0,0.45)'; ctx.fill()
  rr(ctx, cx - 19, y + 62, 38, 9, 4); ctx.fillStyle = 'rgba(146,64,0,0.45)'; ctx.fill()
}
function pullTabUp(ctx, cx, y) {
  ctx.save(); ctx.translate(cx, y + 4); ctx.rotate(-0.4)
  rr(ctx, -9, -6, 18, 28, 8); ctx.fillStyle = '#C77400'; ctx.fill()
  rr(ctx, -29, -104, 58, 102, 29)
  ctx.strokeStyle = lg(ctx, -29, -104, 29, -2, [[0, '#F6BE4A'], [1, '#DE8A06']])
  ctx.lineWidth = 17; ctx.stroke()
  ctx.restore()
}
function beginCustom(ctx) {
  tile(ctx)
  ctx.save()
  ctx.transform(1, 0, -0.07, 1, 42, 0)
  ctx.strokeStyle = lg(ctx, 320, 200, 760, 840, [[0, '#FFFFFF'], [1, '#E2E2E9']])
  ctx.lineWidth = 100; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
}

// ---- A: half-zipped spine ---------------------------------------------------
function halfZippedSpine(ctx) {
  beginCustom(ctx)
  customUpper(ctx)
  ctx.save(); ctx.translate(370, 452); customLowerRelative(ctx); ctx.restore()
  // closed segment: faint channel + interlocked teeth above the slider
  rr(ctx, 345, 326, 50, 174, 25); ctx.fillStyle = 'rgba(95,10,22,0.16)'; ctx.fill()
  ctx.lineJoin = 'round'
  for (let y = 340; y <= 466; y += 42) {
    tooth(ctx, 360, y, 38, 20, 0, '#E6E8EE', '#A7AEBD')
    tooth(ctx, 380, y + 21, 38, 20, 0, '#D8DBE3', '#99A1B2')
  }
  // opening wedge below the slider
  ctx.beginPath()
  ctx.moveTo(362, 592); ctx.lineTo(378, 592); ctx.lineTo(409, 756); ctx.lineTo(331, 756); ctx.closePath()
  ctx.fillStyle = lg(ctx, 0, 592, 0, 756, [[0, '#B91C2E'], [1, '#7E0E1B']]); ctx.fill()
  // parted teeth along the wedge edges, splaying out as the gap widens
  for (const y of [624, 668, 712]) {
    const hw = 8 + ((y - 592) / 164) * 31
    tooth(ctx, 346 - hw, y, 36, 19, -0.14, '#E6E8EE', '#A7AEBD')
    tooth(ctx, 394 + hw, y, 36, 19, 0.14, '#D8DBE3', '#99A1B2')
  }
  // slider parked mid-stem, pull-tab dangling over the opening
  sliderBody(ctx, 370, 500)
  ctx.save(); ctx.translate(370, 592); ctx.rotate(-0.18)
  rr(ctx, -9, -4, 18, 30, 8); ctx.fillStyle = '#C77400'; ctx.fill()
  rr(ctx, -29, 16, 58, 102, 29)
  ctx.strokeStyle = lg(ctx, -29, 16, 29, 118, [[0, '#F6BE4A'], [1, '#DE8A06']])
  ctx.lineWidth = 17; ctx.stroke()
  ctx.restore()
  ctx.restore()
}

// ---- B: unzipping junction --------------------------------------------------
function unzippingJunction(ctx) {
  beginCustom(ctx)
  customUpper(ctx)
  ctx.save(); ctx.translate(370, 452); customLowerRelative(ctx); ctx.restore()
  // opening mouth cut across the junction bar, widening to the right
  ctx.beginPath()
  ctx.moveTo(432, 470); ctx.lineTo(692, 430); ctx.lineTo(692, 520); ctx.lineTo(432, 500); ctx.closePath()
  ctx.fillStyle = lg(ctx, 432, 452, 692, 452, [[0, '#B91C2E'], [1, '#7E0E1B']]); ctx.fill()
  // exposed teeth rows facing each other across the mouth
  for (const [x, y] of [[486, 462], [546, 454], [606, 446], [662, 439]]) tooth(ctx, x, y, 34, 17, -0.08, '#E6E8EE', '#A7AEBD')
  for (const [x, y] of [[486, 502], [546, 507], [606, 512], [662, 517]]) tooth(ctx, x, y, 34, 17, 0.08, '#D8DBE3', '#99A1B2')
  // slider seated at the closed end of the opening (the junction)
  sliderBody(ctx, 370, 410)
  pullTabUp(ctx, 370, 410)
  ctx.restore()
}

const concepts = [
  ['bongkar-b-halfzip-spine-v6', halfZippedSpine],
  ['bongkar-b-halfzip-junction-v6', unzippingJunction],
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
