/* Makes the Chatterbox language model loadable by the ONNX Runtime that transformers.js ships (1.21).
   Its export writes GroupQueryAttention with 11 inputs, the last two (position_ids, attention_bias) left empty; ONNX
   Runtime before 1.24 accepts at most 9, and 1.24 and later have no Intel Mac build. Trailing empty inputs are
   "not provided", so dropping them changes nothing in what the graph computes.

   This rewrites the graph file only (≈ 170 KB of protobuf); the weights stay in language_model.onnx_data, which the
   patched file still points to. */
import fs from 'node:fs';

const varint = (b, p) => { let v = 0, s = 1, x; do { x = b[p++]; v += (x & 0x7f) * s; s *= 128; } while (x & 0x80); return [v, p]; };
const enc = v => { const o = []; do { let x = v % 128; v = Math.floor(v / 128); if (v) x |= 0x80; o.push(x); } while (v); return Buffer.from(o); };

/** a protobuf message as its fields, in order: { field, wire, raw (whole field), body (length-delimited payload) } */
function fields(b) {
  const out = [];
  for (let p = 0; p < b.length;) {
    const s = p; let key; [key, p] = varint(b, p);
    const field = Math.floor(key / 8), wire = key & 7; let body;
    if (wire === 0) [, p] = varint(b, p);
    else if (wire === 1) p += 8;
    else if (wire === 5) p += 4;
    else if (wire === 2) { let n; [n, p] = varint(b, p); body = b.subarray(p, p + n); p += n; }
    else throw new Error(`unsupported wire type ${wire}`);
    out.push({ field, wire, raw: b.subarray(s, p), body });
  }
  return out;
}
const lenField = (field, body) => Buffer.concat([enc(field * 8 + 2), enc(body.length), body]);

/** ModelProto.graph (7) → GraphProto.node (1) → NodeProto: input (1), op_type (4) */
export function patchGQA(src, dst) {
  let count = 0;
  const model = fields(fs.readFileSync(src)).map(f => {
    if (f.field !== 7 || f.wire !== 2) return f.raw;
    const graph = fields(f.body).map(g => {
      if (g.field !== 1 || g.wire !== 2) return g.raw;
      const node = fields(g.body);
      if (!node.some(n => n.field === 4 && n.body.toString() === 'GroupQueryAttention')) return g.raw;
      const inputs = node.filter(n => n.field === 1);
      const drop = new Set();
      for (let i = inputs.length - 1; i >= 0 && inputs[i].body.length === 0; i--) drop.add(inputs[i]);
      if (!drop.size) return g.raw;
      count++;
      return lenField(1, Buffer.concat(node.filter(n => !drop.has(n)).map(n => n.raw)));
    });
    return lenField(7, Buffer.concat(graph));
  });
  fs.writeFileSync(dst, Buffer.concat(model));
  return count;
}
