/* Minimal WAV I/O: 16/24-bit PCM and 32-bit float in, 16- or 24-bit PCM out. Channels are Float32Arrays. */
import fs from 'node:fs';

export function writeWav(file, channels, sr, bits = 24) {
  const n = channels[0].length, ch = channels.length, bps = bits / 8;
  const buf = Buffer.alloc(44 + n * ch * bps);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * ch * bps, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(ch, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * ch * bps, 28); buf.writeUInt16LE(ch * bps, 32); buf.writeUInt16LE(bits, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * ch * bps, 40);
  let o = 44;
  const max = bits === 16 ? 32767 : 8388607;
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) {
    const v = Math.max(-1, Math.min(1, channels[c][i]));
    const q = Math.round(v * max);
    if (bits === 16) buf.writeInt16LE(q, o); else buf.writeIntLE(q, o, 3);
    o += bps;
  }
  fs.writeFileSync(file, buf);
}

export function readWav(file) {
  const b = fs.readFileSync(file);
  let p = 12, fmt, data;
  while (p < b.length) {
    const id = b.toString('ascii', p, p + 4), size = b.readUInt32LE(p + 4);
    if (id === 'fmt ') fmt = { format: b.readUInt16LE(p + 8), ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22) };
    if (id === 'data') data = [p + 8, size];
    p += 8 + size + (size & 1);
  }
  const { ch, sr, bits, format } = fmt, bps = bits / 8, n = data[1] / (ch * bps);
  const out = Array.from({ length: ch }, () => new Float32Array(n));
  for (let i = 0, o = data[0]; i < n; i++) for (let c = 0; c < ch; c++, o += bps) {
    out[c][i] = format === 3 ? b.readFloatLE(o) : bits === 16 ? b.readInt16LE(o) / 32768 : b.readIntLE(o, 3) / 8388608;
  }
  return { sr, channels: out };
}
