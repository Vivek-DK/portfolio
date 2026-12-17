import { POINTS as RAW, FACE_SHAPE } from './landmarks'

export const MARIGOLD = '#ffb81c'
export const VIEW_W = 100
export const VIEW_H = 125

// MediaPipe's top points stop part-way up the forehead. For display only, lift everything
// above the brows so the outline reaches the hairline.
const BROW = RAW[105][1]
const TOP = RAW[10][1]
const LIFT = 5
const POINTS = RAW.map(([x, y, z]) => {
  const t = Math.max(0, (BROW - y) / (BROW - TOP))
  return [x, y - LIFT * t, z]
})

export const faceTop = Math.min(...POINTS.map((p) => p[1]))
export const faceBottom = Math.max(...POINTS.map((p) => p[1]))

export const centre = [0, 1].map(
  (axis) => FACE_SHAPE.reduce((sum, i) => sum + POINTS[i][axis], 0) / FACE_SHAPE.length,
)

// Turn around the middle depth of the whole face, so the points stay on it as it moves.
const pivotZ = POINTS.reduce((sum, p) => sum + p[2], 0) / POINTS.length

// Turn a landmark around the middle of the face, using its real depth value.
// MediaPipe depth grows away from the camera and CSS depth grows towards it, hence the minus:
// it keeps the points turning the same way as the photo's rotateY.
const turn = ([x, y, z], yaw) => [
  centre[0] + (x - centre[0]) * Math.cos(yaw) - (z - pivotZ) * Math.sin(yaw),
  y,
]

export const allPoints = (yaw) => POINTS.map((p) => turn(p, yaw))
export const outlinePoints = (yaw) => FACE_SHAPE.map((i) => turn(POINTS[i], yaw))

// The square part of the portrait used in the Angelic demo, in landmark units
export const CROP = { x: 11.97, y: 1.99, size: 74.47 }

// Place landmarks on the demo photo, wherever it is on screen.
export const placeOnDemo = (points, { left, top, width }) =>
  points.map(([x, y]) => [left + ((x - CROP.x) / CROP.size) * width, top + ((y - CROP.y) / CROP.size) * width])

export const drawOutline = (ctx, points, { line, dot, closed = true }) => {
  if (!points.length) return
  ctx.strokeStyle = ctx.fillStyle = MARIGOLD
  ctx.lineWidth = line
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  if (closed) ctx.closePath()
  ctx.stroke()
  points.forEach(([x, y]) => {
    ctx.beginPath()
    ctx.arc(x, y, dot, 0, Math.PI * 2)
    ctx.fill()
  })
}

// Match a canvas to its size on screen and return a context that draws in CSS pixels.
export const prepare = (canvas) => {
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
  }
  const ctx = canvas.getContext('2d')
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.clearRect(0, 0, width, height)
  return { ctx, width, height }
}

export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
