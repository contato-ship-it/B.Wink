// Gera PNGs placeholder para o PWA usando apenas APIs nativas do Node.
// Substitua por arte real (pode usar `sharp` no futuro) quando os assets
// definitivos chegarem.

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = `${__dirname}/../public/icons`;
mkdirSync(OUT_DIR, { recursive: true });

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function makePng(size, drawPixel) {
  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = drawPixel(x, y, size);
      const off = y * (stride + 1) + 1 + x * 4;
      raw[off] = r;
      raw[off + 1] = g;
      raw[off + 2] = b;
      raw[off + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const INK = [0x0b, 0x0d, 0x12, 0xff];
const GOLD = [0xf5, 0xc8, 0x4a, 0xff];
const GOLD_DARK = [0xe0, 0xa8, 0x2e, 0xff];

function drawIcon(maskable) {
  return (x, y, size) => {
    const cx = size / 2;
    const cy = size / 2;
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const safe = (size / 2) * (maskable ? 0.65 : 0.85);
    if (dist > safe) return INK;
    const hexR = (size / 2) * (maskable ? 0.55 : 0.75);
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    const hex = ax * 0.866 + ay * 0.5 < hexR && ay < hexR;
    if (!hex) return INK;
    const inner = (size / 2) * (maskable ? 0.35 : 0.5);
    if (Math.abs(dx) * 0.866 + Math.abs(dy) * 0.5 < inner && Math.abs(dy) < inner) {
      return GOLD;
    }
    return GOLD_DARK;
  };
}

const sizes = [
  { name: 'icon-192.png', size: 192, maskable: false },
  { name: 'icon-512.png', size: 512, maskable: false },
  { name: 'icon-maskable-512.png', size: 512, maskable: true },
];

for (const { name, size, maskable } of sizes) {
  const png = makePng(size, drawIcon(maskable));
  writeFileSync(`${OUT_DIR}/${name}`, png);
  console.log(`✓ ${name} (${size}x${size})`);
}
