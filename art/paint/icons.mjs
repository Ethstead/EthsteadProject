// Makes the icons of the site from the logo on its dark tile: node art/paint/icons.mjs (the profile picture comes from brandkit.mjs)
import sharp from 'sharp'
const make = (from, to, s) => sharp(from, { density: Math.max(72, 72 * s / 100 * 2) }).resize(s).png().toFile(to)
for (const [n, s] of [['icon', 512], ['icon-192', 192], ['icon-180', 180]]) await make('art/paint/tile.svg', `public/${n}.png`, s)
for (const [n, s] of [['icon-48', 48], ['icon-32', 32]]) await make('art/paint/tile-small.svg', `public/${n}.png`, s)
