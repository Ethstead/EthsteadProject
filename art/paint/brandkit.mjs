// The logo files to hand out: node art/paint/brandkit.mjs writes them to brand/
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
const fine = readFileSync('art/paint/logo-fine.txt', 'utf8'), smooth = f => readFileSync(f, 'utf8').replace(/ d="M[^"h]{500,}"/, ` d="${fine}"`)
const green = smooth('art/paint/mark.svg'), light = green.replace('#6b9152', '#fbf6df').replace('#416a39', '#bcd68c').replace('#24452c', '#7fb567')
writeFileSync('brand/logo-tile.svg', smooth('art/paint/tile.svg')); await sharp('brand/logo-tile.svg', { density: 1440 }).resize(1000).png().toFile('brand/logo-tile.png'); copyFileSync('brand/logo-tile.png', 'art/paint/avatar.png')
for (const [n, s] of [['logo-green', green], ['logo-light', light]]) { writeFileSync(`brand/${n}.svg`, s); await sharp(Buffer.from(s), { density: 2250 }).resize(1000).png().toFile(`brand/${n}.png`) }
