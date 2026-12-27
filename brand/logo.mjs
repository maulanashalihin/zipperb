// Bongkar logo candidates — drawn from code with Bediz (Canvas 2D).
// Usage: cd brand && npm i && node logo.mjs
// Outputs per concept: <name>.png (1024) + <name>.svg (true vector, linear gradients only).
import { writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createCanvas, SvgExportFlag } from '@code-a-man/bediz'

const OUT = dirname(fileURLToPath(import.meta.url))
const S = 1024

// ---- helpers -------------------------------------------------------------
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
const WHITE_V = (ctx, y0, y1) => lg(ctx, 0, y0, 0, y1, [[0, '#FFFFFF'], [1, '#E6E6EC']])
const SHADE_V = (ctx, y0, y1) => lg(ctx, 0, y0, 0, y1, [[0, '#DEDEE5'], [1, '#B4B4C0']])
const INNER_V = (ctx, y0, y1) => lg(ctx, 0, y0, 0, y1, [[0, '#7A0F1D'], [1, '#5C0A15']])
const AMBER = (ctx, x0, y0, x1, y1) => lg(ctx, x0, y0, x1, y1, [[0, '#FFC04D'], [1, '#F59E0B']])
const CREAM = (ctx, x0, y0, x1, y1) => lg(ctx, x0, y0, x1, y1, [[0, '#FFF8E6'], [1, '#FFE9B8']])

// paper centred at (cx,cy), w×h, rotated `a` rad; optional text lines
function paper(ctx, cx, cy, w, h, a, fill, lines) {
  ctx.save()
  ctx.translate(cx, cy); ctx.rotate(a)
  rr(ctx, -w / 2, -h / 2, w, h, 20); ctx.fillStyle = fill; ctx.fill()
  if (lines) {
    ctx.fillStyle = 'rgba(185,28,46,0.45)'
    for (let i = 0; i < 3; i++) { rr(ctx, -w / 2 + 34, -h / 2 + 56 + i * 52, w - 68 - (i === 2 ? 60 : 0), 17, 8); ctx.fill() }
  }
  ctx.restore()
}

// ---- concept 1: front open box, papers rising -----------------------------
function concept1(ctx) {
  tile(ctx)
  paper(ctx, 432, 348, 176, 252, -0.24, AMBER(ctx, 340, 230, 520, 470), false)
  paper(ctx, 588, 362, 184, 264, 0.20, CREAM(ctx, 500, 240, 680, 490), true)
  // mouth slit behind body top edge
  rr(ctx, 324, 440, 376, 66, 33); ctx.fillStyle = INNER_V(ctx, 440, 506); ctx.fill()
  // flaps
  poly(ctx, [[320, 472], [454, 472], [398, 362], [252, 412]])
  ctx.fillStyle = lg(ctx, 252, 362, 454, 472, [[0, '#F2F2F6'], [1, '#C9C9D4']]); ctx.fill()
  poly(ctx, [[704, 472], [570, 472], [626, 362], [772, 412]])
  ctx.fillStyle = lg(ctx, 772, 362, 570, 472, [[0, '#E4E4EA'], [1, '#AEAEBA']]); ctx.fill()
  // body
  rr(ctx, 296, 470, 432, 300, 44); ctx.fillStyle = WHITE_V(ctx, 470, 770); ctx.fill()
  rr(ctx, 336, 546, 352, 14, 7); ctx.fillStyle = 'rgba(185,28,46,0.85)'; ctx.fill()
  rr(ctx, 452, 606, 120, 26, 13); ctx.fillStyle = '#8F1220'; ctx.fill()
}

// ---- concept 2: monogram B as folded tape + flap accent -------------------
function concept2(ctx) {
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
  // open flap accent: amber lid slab hinged on the B's top-right shoulder
  poly(ctx, [[470, 232], [636, 178], [668, 238], [502, 292]])
  ctx.fillStyle = lg(ctx, 470, 178, 668, 292, [[0, '#FFC04D'], [1, '#F59E0B']]); ctx.fill()
}

// ---- concept 3: isometric open box, papers rising -------------------------
function concept3(ctx) {
  tile(ctx)
  // back flaps (shaded grey so they stay distinct from the pale papers)
  poly(ctx, [[272, 478], [512, 346], [388, 238], [140, 392]])
  ctx.fillStyle = lg(ctx, 140, 238, 512, 478, [[0, '#DCDCE4'], [1, '#AFAFBC']]); ctx.fill()
  poly(ctx, [[512, 346], [752, 478], [884, 392], [636, 238]])
  ctx.fillStyle = lg(ctx, 884, 238, 512, 478, [[0, '#C6C6D0'], [1, '#9A9AA8']]); ctx.fill()
  // papers
  paper(ctx, 512, 288, 176, 280, -0.06, AMBER(ctx, 420, 156, 600, 426), false)
  paper(ctx, 442, 318, 168, 264, -0.22, CREAM(ctx, 358, 196, 526, 446), false)
  paper(ctx, 602, 332, 168, 264, 0.26, WHITE_V(ctx, 210, 460), true)
  // opening
  poly(ctx, [[272, 478], [512, 346], [752, 478], [512, 610]])
  ctx.fillStyle = lg(ctx, 0, 346, 0, 610, [[0, '#6E0B18'], [1, '#9E1424']]); ctx.fill()
  // front faces
  poly(ctx, [[272, 478], [512, 610], [512, 842], [272, 710]])
  ctx.fillStyle = WHITE_V(ctx, 478, 842); ctx.fill()
  poly(ctx, [[512, 610], [752, 478], [752, 710], [512, 842]])
  ctx.fillStyle = SHADE_V(ctx, 478, 842); ctx.fill()
  // centre edge + rim
  ctx.strokeStyle = 'rgba(20,10,20,0.18)'; ctx.lineWidth = 10; ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(512, 614); ctx.lineTo(512, 838); ctx.stroke()
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 14; ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(272, 478); ctx.lineTo(512, 346); ctx.lineTo(752, 478); ctx.lineTo(512, 610); ctx.closePath(); ctx.stroke()
}

const concepts = [
  ['bongkar-open-box', concept1],
  ['bongkar-monogram-b', concept2],
  ['bongkar-isometric', concept3],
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
