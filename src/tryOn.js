// Clothing try-on for the Angelic demo, using the same colour maths as Angelic itself.
// Angelic finds the clothes with MediaPipe in the browser. Here the shirt mask was made once
// with that model, so the demo only changes colours and loads no model.
// Each shirt pixel keeps its own lightness (folds and weave); only hue and chroma change, in CIE Lab.

const TO_LINEAR = new Float32Array(256)
for (let i = 0; i < 256; i++) {
  const c = i / 255
  TO_LINEAR[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

const XN = 0.95047
const ZN = 1.08883
const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
const fInv = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787)
const toByte = (c) => {
  const v = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055
  return Math.min(255, Math.max(0, v * 255))
}

const rgbToLab = (r, g, b) => {
  const [R, G, B] = [TO_LINEAR[r], TO_LINEAR[g], TO_LINEAR[b]]
  const fx = f((R * 0.4124 + G * 0.3576 + B * 0.1805) / XN)
  const fy = f(R * 0.2126 + G * 0.7152 + B * 0.0722)
  const fz = f((R * 0.0193 + G * 0.1192 + B * 0.9505) / ZN)
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)]
}

const labToRgb = (L, a, b, out) => {
  const fy = (L + 16) / 116
  const x = fInv(fy + a / 500) * XN
  const y = fInv(fy)
  const z = fInv(fy - b / 200) * ZN
  out[0] = toByte(x * 3.2406 - y * 1.5372 - z * 0.4986)
  out[1] = toByte(-x * 0.9689 + y * 1.8758 + z * 0.0415)
  out[2] = toByte(x * 0.0557 - y * 0.204 + z * 1.057)
}

const smoothstep = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

const load = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

const pixels = (img, size) => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, size, size)
  return ctx.getImageData(0, 0, size, size)
}

// Reads the photo and the shirt mask once, ready for any colour.
export const prepareTryOn = async (photoSrc, maskSrc) => {
  const [photo, mask] = await Promise.all([load(photoSrc), load(maskSrc)])
  const size = photo.naturalWidth
  const original = pixels(photo, size)
  const m = pixels(mask, size).data
  const d = original.data
  const alpha = new Float32Array(size * size)
  const L = new Float32Array(size * size)
  let weight = 0
  let sum = 0
  for (let i = 0, p = 0; i < alpha.length; i++, p += 4) {
    alpha[i] = (m[p] / 255) * (d[p + 3] / 255)
    if (alpha[i] < 0.01) continue
    L[i] = rgbToLab(d[p], d[p + 1], d[p + 2])[0]
    weight += alpha[i]
    sum += alpha[i] * L[i]
  }
  const meanL = weight ? sum / weight : 50
  let variance = 0
  for (let i = 0; i < L.length; i++) if (alpha[i] >= 0.01) variance += alpha[i] * (L[i] - meanL) ** 2
  return { size, original, alpha, L, meanL, sdL: weight ? Math.sqrt(variance / weight) : 0 }
}

// Draws the photo on the canvas with the shirt in the given colour.
export const drawTryOn = (canvas, state, hex) => {
  const { size, original, alpha, L, meanL, sdL } = state
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  const out = ctx.createImageData(size, size)
  const o = out.data
  const d = original.data
  const n = parseInt(hex.slice(1), 16)
  const [Lt, at, bt] = rgbToLab(n >> 16, (n >> 8) & 255, n & 255)
  // Keep the fold contrast, but don't let a flat or dark shirt get noisy.
  const k = sdL > 0 ? Math.min(1.25, Math.max(0.75, 9 / sdL)) : 1
  const px = [0, 0, 0]

  for (let i = 0, p = 0; i < alpha.length; i++, p += 4) {
    const a = alpha[i]
    o[p + 3] = d[p + 3]
    if (a < 0.01) {
      o[p] = d[p]
      o[p + 1] = d[p + 1]
      o[p + 2] = d[p + 2]
      continue
    }
    const nL = Math.min(100, Math.max(0, Lt + (L[i] - meanL) * k))
    // Shadows hold less colour and highlights fade towards white.
    const s = nL <= Lt ? (Lt > 4 ? Math.max(0.45, nL / Lt) : 1) : 1 - 0.45 * smoothstep(Lt, 100, nL)
    labToRgb(nL, at * s, bt * s, px)
    o[p] = d[p] * (1 - a) + px[0] * a
    o[p + 1] = d[p + 1] * (1 - a) + px[1] * a
    o[p + 2] = d[p + 2] * (1 - a) + px[2] * a
  }
  ctx.putImageData(out, 0, 0)
}
