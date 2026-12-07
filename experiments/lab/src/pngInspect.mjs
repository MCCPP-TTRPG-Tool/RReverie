// Minimal PNG inspection: header parse + full pixel decode (8-bit RGB/RGBA,
// non-interlaced) using only node:zlib. Used for G03-E raster evidence —
// sampling actual rasterized pixels without any dependency.
import { inflateSync } from 'node:zlib';

export function pngHeader(buf) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!buf.subarray(0, 8).equals(sig)) throw new Error('not a PNG (bad signature)');
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const bitDepth = buf[24];
  const colorType = buf[25];
  const interlace = buf[28];
  return { width, height, bitDepth, colorType, interlace };
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

/** Decode 8-bit non-interlaced truecolor (colorType 2/6) PNG to raw pixels. */
export function decodePng(buf) {
  const hdr = pngHeader(buf);
  if (hdr.bitDepth !== 8 || (hdr.colorType !== 2 && hdr.colorType !== 6) || hdr.interlace !== 0) {
    throw new Error(`unsupported PNG variant: bitDepth=${hdr.bitDepth} colorType=${hdr.colorType} interlace=${hdr.interlace}`);
  }
  const channels = hdr.colorType === 6 ? 4 : 3;
  let pos = 8;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    if (type === 'IDAT') idat.push(buf.subarray(pos + 8, pos + 8 + len));
    if (type === 'IEND') break;
    pos += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const bpp = channels;
  const stride = hdr.width * bpp;
  const out = Buffer.alloc(hdr.width * hdr.height * channels);
  const prev = Buffer.alloc(stride);
  for (let y = 0; y < hdr.height; y++) {
    const filter = raw[y * (stride + 1)];
    const row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const cur = Buffer.from(row);
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0;
      const b = prev[x];
      const c = x >= bpp ? prev[x - bpp] : 0;
      switch (filter) {
        case 0: break;
        case 1: cur[x] = (cur[x] + a) & 0xff; break;
        case 2: cur[x] = (cur[x] + b) & 0xff; break;
        case 3: cur[x] = (cur[x] + ((a + b) >> 1)) & 0xff; break;
        case 4: cur[x] = (cur[x] + paeth(a, b, c)) & 0xff; break;
        default: throw new Error(`unsupported PNG filter ${filter}`);
      }
    }
    cur.copy(out, y * stride);
    prev.set(cur);
  }
  return { ...hdr, channels, data: out };
}

/** Sample one pixel as [r,g,b,(a)]. */
export function pngPixel(decoded, x, y) {
  const i = (y * decoded.width + x) * decoded.channels;
  const px = [decoded.data[i], decoded.data[i + 1], decoded.data[i + 2]];
  if (decoded.channels === 4) px.push(decoded.data[i + 3]);
  return px;
}
