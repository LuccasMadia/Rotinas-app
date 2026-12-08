// Gera os ícones PNG do PWA sem dependências: fundo creme com um "anel de progresso" terracota.
import { writeFileSync, mkdirSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}

function png(size, padding) {
  const bg = [251, 246, 238], ring = [196, 80, 47], track = [236, 225, 209], dot = [91, 138, 99]
  const raw = Buffer.alloc((size * 4 + 1) * size)
  const c = size / 2, rOut = (size / 2) * (1 - padding), rIn = rOut * 0.72
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    for (let x = 0; x < size; x++) {
      const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy)
      let col = bg
      if (d <= rOut && d >= rIn) {
        const ang = (Math.atan2(dx, -dy) + 2 * Math.PI) % (2 * Math.PI)
        col = ang < Math.PI * 1.5 ? ring : track
      }
      if (d < rIn * 0.3) col = dot
      const i = y * (size * 4 + 1) + 1 + x * 4
      raw[i] = col[0]; raw[i + 1] = col[1]; raw[i + 2] = col[2]; raw[i + 3] = 255
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ])
}

mkdirSync('public/icons', { recursive: true })
writeFileSync('public/icons/icon-192.png', png(192, 0.18))
writeFileSync('public/icons/icon-512.png', png(512, 0.18))
writeFileSync('public/icons/icon-maskable-512.png', png(512, 0.3))
writeFileSync('public/icons/apple-touch-icon.png', png(180, 0.2))
console.log('ícones gerados')
