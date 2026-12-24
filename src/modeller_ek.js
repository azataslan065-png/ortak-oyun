// Gemini'nin modellerine Claude'un tamamlamaları: kulübe, kuyu suyu, domates, fideler, kaya
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as G from './modeller.js';
export * from './modeller.js';
const mt = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.88 });
const c = new THREE.Color(), rs = t => { let s = t * 7919 + 17; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
function p(geo, renk, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  let g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv');
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
  const n = g.attributes.position.count, a = new Float32Array(n * 3); c.set(renk); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
const kutu = (w, h, d, ...a) => p(new THREE.BoxGeometry(w, h, d), ...a), sil = (a, b, h, s, ...k) => p(new THREE.CylinderGeometry(a, b, h, s), ...k), top = (r, d, ...k) => p(new THREE.IcosahedronGeometry(r, d), ...k);
const grup = l => { const g = new THREE.Group(), q = mergeGeometries(l); q.computeVertexNormals(); g.add(new THREE.Mesh(q, mt)); return g; };
/** Yıpranmış ama ayakta kulübe: eksik çatı tahtaları, yamalı duvar */
function kulube() {
  const l = [kutu(4.4, 0.25, 3.5, 0x9a9284, 0, 0.12, 0), kutu(3.9, 2.1, 3, 0x7a5533, 0, 1.25, 0)], r = rs(4), A = [0xa87a4a, 0x94683c, 0xb58a58, 0x8a6a48];
  for (let i = 0; i < 13; i++) { const x = -1.83 + i * 0.305, k = A[i % 4]; if (Math.abs(x) > 0.5) l.push(kutu(0.27, 2.1 - r() * 0.14, 0.09, k, x, 1.24, 1.52, 0, 0, (r() - 0.5) * 0.04)); if (i < 10) for (const s of [-1, 1]) l.push(kutu(0.09, 2.08, 0.27, A[(i + 1) % 4], 1.97 * s, 1.24, -1.35 + i * 0.3)); }
  l.push(kutu(0.95, 2, 0.1, 0x5c3b22, 0, 1.24, 1.5, 0, 0.06), kutu(0.08, 0.12, 0.08, 0xc9a14a, 0.32, 1.2, 1.6), kutu(0.62, 0.56, 0.07, 0x3d3a36, 1.28, 1.5, 1.59), kutu(0.8, 0.09, 0.07, 0xc09a68, 1.28, 1.55, 1.65, 0, 0, 0.5), kutu(0.8, 0.09, 0.07, 0xc09a68, 1.28, 1.45, 1.67, 0, 0, -0.45));
  const eg = 0.62; for (const s of [-1, 1]) { l.push(kutu(4.5, 0.06, 2.2, 0x4a3524, 0, 2.86, 0.86 * s, eg * s)); for (let i = 0; i < 14; i++) { if ((s > 0 && (i === 4 || i === 9)) || (s < 0 && i === 6)) continue; const k = [0x9c8260, 0x877052, 0xa98d68, 0x7c674c][Math.floor(r() * 4)]; l.push(kutu(0.31, 0.07, 2.3 - r() * 0.22, k, -2.15 + i * 0.33, 2.92, 0.88 * s, eg * s, 0, 0)); } }
  l.push(kutu(4.7, 0.12, 0.2, 0x6b4c2e, 0, 3.55, 0), kutu(1.1, 0.06, 0.9, 0xb5633c, -1.2, 3.02, 0.92, eg)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) l.push(kutu(0.1, 0.34, 2.6 - i * 0.68, A[i], 1.95 * s, 2.42 + i * 0.3, 0));
  l.push(sil(0.12, 0.12, 1.1, 8, 0x6f6a64, -1.3, 3.7, -0.7), sil(0.36, 0.33, 0.8, 10, 0x8a5c34, 2.45, 0.42, 1.2), sil(0.37, 0.37, 0.07, 10, 0x55514c, 2.45, 0.6, 1.2), kutu(1, 0.14, 0.5, 0x9a9284, 0, 0.1, 1.95)); return grup(l);
}
export const evModeli = s => s === 0 ? kulube() : (g => { g.scale.setScalar(1.18); return g; })(G.evModeli(s));
export const ambarModeli = s => { const g = G.ambarModeli(s); g.scale.setScalar(1.22); return g; };
export const pazarModeli = () => { const g = G.pazarModeli(); g.scale.setScalar(1.25); return g; };
export function kuyuModeli(s) { const g = G.kuyuModeli(s), b = new THREE.Raycaster(new THREE.Vector3(0.42, 1.25, 0.42), new THREE.Vector3(0, -1, 0)); g.updateMatrixWorld(true); const y = b.intersectObject(g, true)[0]?.point.y ?? 0.9;
  g.add(new THREE.Mesh(mergeGeometries([sil(0.74, 0.74, 0.02, 14, 0x4a433b, 0, y + 0.012, 0), sil(0.65, 0.65, 0.02, 14, 0x3f9fc4, 0, y + 0.03, 0)]), mt)); return g; }
export function kayaModeli(t) { const g = G.kayaModeli(t), r = rs(t); g.traverse(o => { if (!o.isMesh) return; const q = o.geometry = o.geometry.clone(), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + 0.2 * Math.sin(x * 5.1 + t) * Math.cos(z * 4.3 + y * 3); a.setXYZ(i, x * k * 1.15, Math.max(-0.1, y * k * 0.72), z * k); } q.computeVertexNormals(); }); return g; }
export function ekinGeometrisi(u, e) {
  if (e === 3 && u !== 'domates') return G.ekinGeometrisi(u, 3);
  const l = [], r = rs(e + 5), YS = [];
  const n = u === 'bugday' ? 4 : 3; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) YS.push([((a + 0.5) / n - 0.5) * 1.3 + (r() - 0.5) * 0.1, ((b + 0.5) / n - 0.5) * 1.3 + (r() - 0.5) * 0.1]);
  if (u === 'domates') { const b = [0.13, 0.2, 0.3, 0.32][e]; YS.filter((_, i) => i % 2 === 0).forEach(([x, z], i) => { l.push(top(b, 1, [0x86c455, 0x6fb347, 0x5c9f3d, 0x528f38][e], x * 0.92, b * 1.05, z * 0.92, 0, i, 0, 1, 1.15, 1)); if (e === 2) l.push(top(0.05, 0, 0xf2e27a, x, b * 2.1, z + 0.1)); if (e === 3) for (let k = 0; k < 5; k++) { const q = k * 1.26 + i; l.push(top(0.092, 0, 0xe23a26, x * 0.92 + Math.cos(q) * 0.27, 0.3 + (k % 3) * 0.17, z * 0.92 + Math.sin(q) * 0.27)); } }); }
  else for (const [x, z] of YS) { const y = r() * 3;
    if (u === 'bugday') { const h = [0.18, 0.42, 0.75][e], k = [0x9ad05c, 0x8fc552, 0xb9c65a][e]; for (let j = 0; j < 2; j++) l.push(p(new THREE.ConeGeometry(0.045, h, 3), k, x + j * 0.12, h / 2, z + j * 0.08, 0.14 * (j ? 1 : -1), y, 0.1)); }
    else { const h = (u === 'misir' ? [0.22, 0.65, 1.1] : [0.18, 0.5, 0.95])[e], k = u === 'misir' ? 0x5fae48 : 0x7dbb4c, w = u === 'misir' ? 0.07 : 0.17; l.push(sil(0.022, 0.035, h, 4, k, x, h / 2, z)); for (let j = 0; j <= e; j++) for (const s of [-1, 1]) l.push(kutu([0.2, 0.3, 0.36][e], 0.015, w, k, x + s * 0.13 * Math.cos(y + j), h * (0.55 + j * 0.2), z - s * 0.13 * Math.sin(y + j), 0, y + j, 0.45 * s)); if (u === 'aycicegi' && e === 2) l.push(top(0.1, 0, 0xc6c84a, x, h + 0.05, z)); } }
  const q = mergeGeometries(l); q.computeVertexNormals(); return q;
}
