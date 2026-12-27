// Bongkar logo candidates v7 — NO letter. The zipper itself, half-open.
// A macro vertical: stitched tapes, closed teeth on top, tapes parting into
// a V below the slider with documents peeking out of the opening.
// B horizontal zipper mouth: closed teeth left of the slider, opening wedge
// right of it with files sliding out.
// C cropped macro diagonal: giant zipper edge-to-edge across the tile,
// closed at top-left, tapes parting at bottom-right.
// Usage: cd brand && node logo-v7.mjs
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
function tooth(ctx, cx, cy, w, h, rot, c0, c1) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot)
  rr(ctx, -w / 2, -h / 2, w, h, Math.min(8, h / 2.4))
  ctx.fillStyle = lg(ctx, 0, -h / 2, 0, h / 2, [[0, c0], [1, c1]]); ctx.fill()
  ctx.strokeStyle = 'rgba(95,10,22,0.28)'; ctx.lineWidth = 3; ctx.stroke()
  ctx.restore()
}
function stitchLine(ctx, x0, y0, x1, y1, color, step = 34, len = 20, thick = 7) {
  const dx = x1 - x0, dy = y1 - y0
  const dist = Math.hypot(dx, dy)
  const ang = Math.atan2(dy, dx)
  const n = Math.max(1, Math.floor(dist / step))
  ctx.fillStyle = color
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n
    ctx.save(); ctx.translate(x0 + dx * t, y0 + dy * t); ctx.rotate(ang)
    rr(ctx, -len / 2, -thick / 2, len, thick, thick / 2); ctx.fill()
    ctx.restore()
  }
}
const STITCH = 'rgba(185,28,46,0.50)'
const CREAM_V = (ctx, y0, y1) => lg(ctx, 0, y0, 0, y1, [[0, '#FFF8E6'], [1, '#E9DFC6']])
function paper(ctx, cx, cy, w, h, rot, fill, lines) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot)
  rr(ctx, -w / 2, -h / 2, w, h, 16); ctx.fillStyle = fill; ctx.fill()
  if (lines) {
    ctx.fillStyle = 'rgba(185,28,46,0.40)'
    for (let i = 0; i < 3; i++) { rr(ctx, -w / 2 + 24, -h / 2 + 44 + i * 44, w - 48 - (i === 2 ? 44 : 0), 15, 7); ctx.fill() }
  }
  ctx.restore()
}

// ---- A: macro vertical zipper, documents peeking out ------------------------
function macroVertical(ctx) {
  tile(ctx)
  // interior of the opening + documents inside it (behind the tapes)
  poly(ctx, [[470, 580], [554, 580], [660, 860], [364, 860]])
  ctx.fillStyle = lg(ctx, 0, 580, 0, 860, [[0, '#8F1220'], [1, '#5C0A15']]); ctx.fill()
  paper(ctx, 478, 712, 140, 190, -0.07, lg(ctx, 0, 620, 0, 800, [[0, '#FFC04D'], [1, '#F59E0B']]), false)
  paper(ctx, 542, 724, 150, 200, 0.06, CREAM_V(ctx, 624, 824), true)
  // open tapes below the slider, parting into a V
  poly(ctx, [[372, 585], [498, 585], [378, 850], [252, 850]])
  ctx.fillStyle = lg(ctx, 252, 585, 498, 850, [[0, '#FFF8E6'], [1, '#E9DFC6']]); ctx.fill()
  poly(ctx, [[526, 585], [652, 585], [772, 850], [646, 850]])
  ctx.fillStyle = lg(ctx, 526, 585, 772, 850, [[0, '#F3EAD2'], [1, '#DED2B4']]); ctx.fill()
  // closed tapes above
  rr(ctx, 372, 180, 126, 405, 24); ctx.fillStyle = CREAM_V(ctx, 180, 585); ctx.fill()
  rr(ctx, 526, 180, 126, 405, 24); ctx.fillStyle = CREAM_V(ctx, 180, 585); ctx.fill()
  // channel + interlocked teeth (closed top half)
  rr(ctx, 486, 196, 52, 300, 26); ctx.fillStyle = 'rgba(95,10,22,0.16)'; ctx.fill()
  ctx.lineJoin = 'round'
  for (let y = 226; y <= 452; y += 44) {
    tooth(ctx, 489, y, 40, 20, 0, '#E6E8EE', '#A7AEBD')
    tooth(ctx, 535, y + 22, 40, 20, 0, '#D8DBE3', '#99A1B2')
  }
  // teeth along the parted inner edges
  for (const t of [0.18, 0.38, 0.58, 0.78]) {
    tooth(ctx, 498 - 120 * t + 14, 585 + 265 * t, 38, 19, 0.42, '#E6E8EE', '#A7AEBD')
    tooth(ctx, 526 + 120 * t - 14, 585 + 265 * t, 38, 19, -0.42, '#D8DBE3', '#99A1B2')
  }
  // stitching on the tapes
  stitchLine(ctx, 392, 214, 392, 556, STITCH)
  stitchLine(ctx, 632, 214, 632, 556, STITCH)
  stitchLine(ctx, 392, 606, 274, 832, STITCH)
  stitchLine(ctx, 632, 606, 750, 832, STITCH)
  // slider at the opening point + pull-tab ring
  rr(ctx, 437, 465, 150, 120, 22)
  ctx.fillStyle = lg(ctx, 0, 465, 0, 585, [[0, '#F6BE4A'], [1, '#DE8A06']]); ctx.fill()
  rr(ctx, 496, 486, 32, 32, 10); ctx.fillStyle = 'rgba(146,64,0,0.38)'; ctx.fill()
  rr(ctx, 462, 534, 100, 12, 6); ctx.fillStyle = 'rgba(146,64,0,0.45)'; ctx.fill()
  rr(ctx, 462, 554, 100, 12, 6); ctx.fillStyle = 'rgba(146,64,0,0.45)'; ctx.fill()
  ctx.save(); ctx.translate(512, 468); ctx.rotate(-0.35)
  rr(ctx, -11, -6, 22, 32, 9); ctx.fillStyle = '#C77400'; ctx.fill()
  rr(ctx, -38, -120, 76, 118, 38)
  ctx.strokeStyle = lg(ctx, -38, -120, 38, -2, [[0, '#F6BE4A'], [1, '#DE8A06']])
  ctx.lineWidth = 22; ctx.stroke()
  ctx.restore()
}

// ---- B: horizontal zipper mouth, files sliding out --------------------------
function zipperMouth(ctx) {
  tile(ctx)
  rr(ctx, 140, 404, 744, 82, 18); ctx.fillStyle = CREAM_V(ctx, 404, 486); ctx.fill()
  rr(ctx, 140, 538, 744, 82, 18); ctx.fillStyle = CREAM_V(ctx, 538, 620); ctx.fill()
  rr(ctx, 150, 486, 724, 52, 26); ctx.fillStyle = 'rgba(95,10,22,0.16)'; ctx.fill()
  stitchLine(ctx, 172, 426, 852, 426, STITCH)
  stitchLine(ctx, 172, 598, 852, 598, STITCH)
  // closed teeth left of the slider
  ctx.lineJoin = 'round'
  for (let x = 186; x <= 392; x += 44) {
    tooth(ctx, x, 501, 20, 40, 0, '#E6E8EE', '#A7AEBD')
    tooth(ctx, x + 22, 523, 20, 40, 0, '#D8DBE3', '#99A1B2')
  }
  // opening wedge right of the slider, files sliding out of it
  poly(ctx, [[545, 512], [884, 480], [884, 544]])
  ctx.fillStyle = lg(ctx, 545, 512, 884, 512, [[0, '#8F1220'], [1, '#5C0A15']]); ctx.fill()
  // teeth along the wedge edges first, so the files slide out over them
  for (const x of [600, 672, 744, 816]) {
    tooth(ctx, x, 512 - (x - 545) * (32 / 339) - 10, 30, 17, -0.09, '#E6E8EE', '#A7AEBD')
    tooth(ctx, x, 512 + (x - 545) * (32 / 339) + 10, 30, 17, 0.09, '#D8DBE3', '#99A1B2')
  }
  paper(ctx, 692, 488, 130, 176, -0.14, lg(ctx, 0, 400, 0, 576, [[0, '#FFC04D'], [1, '#F59E0B']]), false)
  paper(ctx, 656, 514, 136, 184, 0.10, CREAM_V(ctx, 422, 606), true)
  paper(ctx, 772, 520, 136, 184, -0.07, lg(ctx, 0, 428, 0, 612, [[0, '#FFFFFF'], [1, '#E6E6EC']]), true)
  // slider at the mouth + pull-tab hanging below it
  rr(ctx, 425, 450, 120, 124, 22)
  ctx.fillStyle = lg(ctx, 425, 450, 545, 574, [[0, '#F6BE4A'], [1, '#DE8A06']]); ctx.fill()
  rr(ctx, 470, 492, 30, 40, 10); ctx.fillStyle = 'rgba(146,64,0,0.38)'; ctx.fill()
  rr(ctx, 452, 478, 12, 68, 6); ctx.fillStyle = 'rgba(146,64,0,0.45)'; ctx.fill()
  rr(ctx, 506, 478, 12, 68, 6); ctx.fillStyle = 'rgba(146,64,0,0.45)'; ctx.fill()
  ctx.save(); ctx.translate(485, 574); ctx.rotate(0.25)
  rr(ctx, -9, -4, 18, 30, 8); ctx.fillStyle = '#C77400'; ctx.fill()
  rr(ctx, -29, 18, 58, 104, 29)
  ctx.strokeStyle = lg(ctx, -29, 18, 29, 122, [[0, '#F6BE4A'], [1, '#DE8A06']])
  ctx.lineWidth = 17; ctx.stroke()
  ctx.restore()
}

// ---- C: cropped macro diagonal ----------------------------------------------
function macroDiagonal(ctx) {
  ctx.save()
  rr(ctx, 48, 48, 928, 928, 216); ctx.clip()
  ctx.fillStyle = lg(ctx, 0, 0, 1024, 1024, [[0, '#D92B36'], [0.55, '#B91C2E'], [1, '#8F1220']])
  ctx.fillRect(0, 0, 1024, 1024)
  ctx.translate(512, 512); ctx.rotate(-0.55)
  // interior of the opening (bottom half)
  poly(ctx, [[-20, 100], [20, 100], [130, 640], [-130, 640]])
  ctx.fillStyle = lg(ctx, 0, 100, 0, 640, [[0, '#8F1220'], [1, '#5C0A15']]); ctx.fill()
  // open tapes parting at the bottom
  poly(ctx, [[-170, 100], [-20, 100], [-130, 640], [-330, 640]])
  ctx.fillStyle = lg(ctx, -330, 100, -20, 640, [[0, '#FFF8E6'], [1, '#E9DFC6']]); ctx.fill()
  poly(ctx, [[20, 100], [170, 100], [330, 640], [130, 640]])
  ctx.fillStyle = lg(ctx, 20, 100, 330, 640, [[0, '#F3EAD2'], [1, '#DED2B4']]); ctx.fill()
  // closed tapes filling the top (cropped by the tile edge)
  rr(ctx, -170, -640, 150, 760, 28); ctx.fillStyle = CREAM_V(ctx, -640, 120); ctx.fill()
  rr(ctx, 20, -640, 150, 760, 28); ctx.fillStyle = CREAM_V(ctx, -640, 120); ctx.fill()
  rr(ctx, -26, -620, 52, 640, 26); ctx.fillStyle = 'rgba(95,10,22,0.16)'; ctx.fill()
  ctx.lineJoin = 'round'
  for (let y = -580; y <= -60; y += 52) {
    tooth(ctx, -25, y, 48, 24, 0, '#E6E8EE', '#A7AEBD')
    tooth(ctx, 25, y + 26, 48, 24, 0, '#D8DBE3', '#99A1B2')
  }
  for (const t of [0.2, 0.45, 0.7, 0.9]) {
    tooth(ctx, -20 - 110 * t + 14, 100 + 540 * t, 44, 22, 0.20, '#E6E8EE', '#A7AEBD')
    tooth(ctx, 20 + 110 * t - 14, 100 + 540 * t, 44, 22, -0.20, '#D8DBE3', '#99A1B2')
  }
  stitchLine(ctx, -140, -600, -140, 80, STITCH, 46, 28, 9)
  stitchLine(ctx, 140, -600, 140, 80, STITCH, 46, 28, 9)
  stitchLine(ctx, -152, 124, -302, 616, STITCH, 46, 28, 9)
  stitchLine(ctx, 152, 124, 302, 616, STITCH, 46, 28, 9)
  // giant slider + pull-tab at the opening point
  rr(ctx, -78, -30, 156, 150, 26)
  ctx.fillStyle = lg(ctx, 0, -30, 0, 120, [[0, '#F6BE4A'], [1, '#DE8A06']]); ctx.fill()
  rr(ctx, -16, 2, 32, 40, 10); ctx.fillStyle = 'rgba(146,64,0,0.38)'; ctx.fill()
  rr(ctx, -52, 72, 104, 14, 7); ctx.fillStyle = 'rgba(146,64,0,0.45)'; ctx.fill()
  rr(ctx, -52, 94, 104, 14, 7); ctx.fillStyle = 'rgba(146,64,0,0.45)'; ctx.fill()
  ctx.save(); ctx.translate(0, -24); ctx.rotate(-0.35)
  rr(ctx, -13, -8, 26, 36, 10); ctx.fillStyle = '#C77400'; ctx.fill()
  rr(ctx, -46, -150, 92, 146, 46)
  ctx.strokeStyle = lg(ctx, -46, -150, 46, -4, [[0, '#F6BE4A'], [1, '#DE8A06']])
  ctx.lineWidth = 24; ctx.stroke()
  ctx.restore()
  ctx.restore()
  ctx.restore()
}

const concepts = [
  ['bongkar-zipper-macro-v7', macroVertical],
  ['bongkar-zipper-mouth-v7', zipperMouth],
  ['bongkar-zipper-diag-v7', macroDiagonal],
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
