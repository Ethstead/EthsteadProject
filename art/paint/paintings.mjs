// Makes the landscapes for the web out of what ComfyUI painted: node art/paint/paintings.mjs
import { statSync } from 'node:fs'
import sharp from 'sharp'
const raw = 'art/textures/raw/', web = 'src/art/', say = f => console.log(f, Math.round(statSync(f).size / 1024) + ' KB')
for (const [n, w] of [['l-sky', 1920], ['l-end', 1536], ['l-desk', 1200], ['l-stamp', 900]]) { let p = sharp(raw + n + '.png').resize(w); if (n === 'l-sky') p = p.linear(0.62, 92); if (n === 'l-end') p = p.linear(0.88, 26); if (n === 'l-desk') p = p.modulate({ brightness: 1.1, saturation: 1.1 }); await p.webp({ quality: 80 }).toFile(web + n + '.webp'); say(web + n + '.webp') }
// The branches were painted on white. What is not white becomes the picture, and the white is taken out of its edges.
for (const n of ['l-branch-a', 'l-branch-b', 'l-bee']) {
  const { data: d, info: { width: w, height: h } } = await sharp(raw + n + '.png').removeAlpha().raw().toBuffer({ resolveWithObject: true }), o = Buffer.alloc(w * h * 4)
  for (let i = 0; i < w * h; i++) { const c = [d[i * 3], d[i * 3 + 1], d[i * 3 + 2]], a = Math.min(1, Math.max(0, (244 - Math.min(...c)) / 70)); for (let k = 0; k < 3; k++) o[i * 4 + k] = a ? Math.min(255, Math.max(0, Math.round((c[k] - 250 * (1 - a)) / a))) : 0; o[i * 4 + 3] = Math.round(a * 255) }
  await sharp(o, { raw: { width: w, height: h, channels: 4 } }).resize(n === 'l-bee' ? 420 : 820).modulate(n === 'l-bee' ? {} : { brightness: 0.74, saturation: 0.95 }).webp({ quality: 80, alphaQuality: 85 }).toFile(web + n + '.webp'); say(web + n + '.webp')
}
