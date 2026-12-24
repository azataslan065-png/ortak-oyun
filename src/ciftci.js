// Çiftçi karakteri (yazan: Claude): eklemli gövde, yürüme ve iş animasyonları
import * as THREE from 'three';
const mat = {}; const M = r => mat[r] ||= new THREE.MeshStandardMaterial({ color: r, roughness: 0.85 });
const RENK = {
  azat:   { tulum: 0x2f5d8a, gomlek: 0xc23b2e, sac: 0x2b1b12, sapka: 0xd9b36a, bant: 0x7a2b22 },
  claude: { tulum: 0x6b4a34, gomlek: 0xe08a4a, sac: 0x5a3a22, sapka: 0xcf9f5a, bant: 0xb4552a },
  gemini: { tulum: 0x39406e, gomlek: 0x6fa3e8, sac: 0x1d1a24, sapka: 0xe2c98c, bant: 0x3f6fd0 },
};
function parca(g, geo, renk, x, y, z, ust) { const m = new THREE.Mesh(geo, M(renk)); m.position.set(x, y, z); m.castShadow = true; (ust || g).add(m); return m; }
export function ciftciYap(kim) {
  const r = RENK[kim], g = new THREE.Group(), govde = new THREE.Group(); g.add(govde);
  const ten = 0xe0a884, kapsul = (a, b) => new THREE.CapsuleGeometry(a, b, 4, 10);
  const bacak = s => { const p = new THREE.Group(); p.position.set(0.13 * s, 0.78, 0); govde.add(p);
    parca(g, kapsul(0.105, 0.26), r.tulum, 0, -0.2, 0, p); const d = new THREE.Group(); d.position.y = -0.4; p.add(d);
    parca(g, kapsul(0.09, 0.2), r.tulum, 0, -0.13, 0, d); parca(g, new THREE.BoxGeometry(0.18, 0.13, 0.3), 0x3a2a20, 0, -0.315, 0.05, d); return { p, d }; };
  const L = bacak(-1), R = bacak(1), bel = new THREE.Group(); bel.position.y = 0.78; govde.add(bel);
  parca(g, kapsul(0.21, 0.3), r.gomlek, 0, 0.3, 0, bel).scale.z = 0.78;
  parca(g, kapsul(0.222, 0.1), r.tulum, 0, 0.12, 0, bel).scale.z = 0.8;
  parca(g, new THREE.BoxGeometry(0.26, 0.24, 0.05), r.tulum, 0, 0.34, 0.155, bel);
  for (const s of [-1, 1]) { parca(g, new THREE.BoxGeometry(0.055, 0.3, 0.03), r.tulum, 0.1 * s, 0.5, 0.13, bel).rotation.x = -0.35; parca(g, new THREE.BoxGeometry(0.055, 0.4, 0.03), r.tulum, 0.1 * s, 0.4, -0.165, bel); }
  const bas = new THREE.Group(); bas.position.y = 0.72; bel.add(bas);
  parca(g, new THREE.CylinderGeometry(0.07, 0.08, 0.12, 10), ten, 0, -0.02, 0, bas);
  parca(g, new THREE.SphereGeometry(0.175, 18, 14), ten, 0, 0.17, 0, bas).scale.set(0.95, 1.08, 0.98);
  parca(g, new THREE.SphereGeometry(0.183, 16, 12, 0, 7, 0, 1.75), r.sac, 0, 0.19, -0.022, bas);
  parca(g, new THREE.SphereGeometry(0.033, 8, 6), 0xd4977a, 0, 0.15, 0.178, bas);
  for (const s of [-1, 1]) { parca(g, new THREE.SphereGeometry(0.02, 8, 6), 0x1c1512, 0.064 * s, 0.195, 0.158, bas); parca(g, new THREE.BoxGeometry(0.06, 0.014, 0.02), r.sac, 0.064 * s, 0.232, 0.16, bas); }
  parca(g, new THREE.BoxGeometry(kim === 'azat' ? 0.11 : 0.07, 0.022, 0.02), kim === 'azat' ? r.sac : 0x9c5545, 0, kim === 'azat' ? 0.115 : 0.09, 0.163, bas);
  parca(g, new THREE.CylinderGeometry(0.34, 0.36, 0.025, 20), r.sapka, 0, 0.27, 0, bas); parca(g, new THREE.CylinderGeometry(0.15, 0.19, 0.16, 16), r.sapka, 0, 0.35, 0, bas); parca(g, new THREE.CylinderGeometry(0.188, 0.196, 0.045, 16), r.bant, 0, 0.3, 0, bas);
  const kol = s => { const p = new THREE.Group(); p.position.set(0.265 * s, 0.53, 0); bel.add(p); parca(g, kapsul(0.07, 0.18), r.gomlek, 0, -0.13, 0, p);
    const d = new THREE.Group(); d.position.y = -0.27; p.add(d); parca(g, kapsul(0.057, 0.17), ten, 0, -0.11, 0, d); parca(g, new THREE.SphereGeometry(0.068, 8, 8), ten, 0, -0.25, 0, d); return { p, d }; };
  const KL = kol(-1), KR = kol(1);
  // aletler sağ elde
  const alet = {}; const yeni = ad => { const a = new THREE.Group(); a.position.y = -0.25; a.visible = false; KR.d.add(a); return alet[ad] = a; };
  let a = yeni('sur'); parca(g, new THREE.CylinderGeometry(0.02, 0.024, 1.15, 8), 0x8a5c34, 0, 0, 0.32, a).rotation.x = Math.PI / 2; parca(g, new THREE.BoxGeometry(0.22, 0.2, 0.03), 0x8d959c, 0, -0.09, 0.88, a);
  a = yeni('sula'); parca(g, new THREE.CylinderGeometry(0.13, 0.11, 0.22, 14), 0x4f8f9a, 0, -0.14, 0.06, a); parca(g, new THREE.CylinderGeometry(0.02, 0.026, 0.3, 8), 0x4f8f9a, 0, -0.08, 0.26, a).rotation.x = 0.9;
  a = yeni('bic'); const o = parca(g, new THREE.TorusGeometry(0.16, 0.017, 6, 14, 3.3), 0xc3c9ce, 0, -0.02, 0.2, a); o.rotation.y = Math.PI / 2; parca(g, new THREE.CylinderGeometry(0.022, 0.022, 0.16, 8), 0x8a5c34, 0, -0.03, 0.03, a);
  const sepet = new THREE.Group(); sepet.position.set(0, 0.36, -0.29); bel.add(sepet);
  parca(g, new THREE.CylinderGeometry(0.19, 0.15, 0.32, 12), 0xa8743c, 0, 0, 0, sepet); parca(g, new THREE.TorusGeometry(0.19, 0.022, 6, 14), 0x8a5a2b, 0, 0.16, 0, sepet).rotation.x = Math.PI / 2;
  const yuk = parca(g, new THREE.SphereGeometry(0.17, 12, 8), 0xd9a93a, 0, 0.13, 0, sepet);
  let faz = 0, hiz = 0;
  const yum = (x, h, dt, k = 14) => x + (h - x) * Math.min(1, dt * k);
  /** k: S.kisiler öğesi, doluluk 0..1 */
  function guncelle(k, dt, doluluk, t) {
    g.position.set(k.x, 0, k.z);
    let f = k.yon - g.rotation.y; f = Math.atan2(Math.sin(f), Math.cos(f)); g.rotation.y += f * Math.min(1, dt * 12);
    hiz = yum(hiz, k.yuruyor ? 1 : 0, dt, 10); faz += dt * 10.5 * hiz;
    const s = Math.sin(faz), is = k.is?.tur, p = k.is ? 1 - k.is.kalan / k.is.sure : 0;
    L.p.rotation.x = -s * 0.7 * hiz; R.p.rotation.x = s * 0.7 * hiz;
    L.d.rotation.x = Math.max(0, Math.cos(faz)) * 0.95 * hiz; R.d.rotation.x = Math.max(0, -Math.cos(faz)) * 0.95 * hiz;
    govde.position.y = Math.abs(Math.cos(faz)) * 0.045 * hiz;
    let egil = 0.07 * hiz + Math.sin(t * 1.7) * 0.012, kl = s * 0.55 * hiz, kr = -s * 0.55 * hiz, dir = -0.25 - 0.45 * hiz;
    if (is === 'sur') { const v = Math.sin(p * Math.PI * 2 - 1.2); egil = 0.35 + v * 0.18; kl = kr = -1.15 - v * 0.75; dir = -0.35; }
    else if (is === 'ek' || is === 'bic') { const v = Math.sin(p * Math.PI); egil = 0.35 + v * 0.55; kr = -1.0 - v * 0.35 + Math.sin(p * 13) * 0.18; kl = -0.7; dir = -0.3; }
    else if (is === 'sula') { egil = 0.22; kr = -1.25 + Math.sin(p * 9) * 0.1; kl = -0.35; dir = -0.15; }
    else if (is) { egil = 0.3 + Math.sin(p * Math.PI) * 0.3; kl = kr = -1.1; dir = -0.4; }
    bel.rotation.x = yum(bel.rotation.x, egil, dt); KL.p.rotation.x = yum(KL.p.rotation.x, kl, dt, 18); KR.p.rotation.x = yum(KR.p.rotation.x, kr, dt, 18);
    KL.d.rotation.x = KR.d.rotation.x = yum(KR.d.rotation.x, dir, dt); bas.rotation.x = -bel.rotation.x * 0.45;
    for (const ad in alet) alet[ad].visible = is === ad;
    sepet.visible = doluluk > 0; yuk.scale.setScalar(0.55 + doluluk * 0.55);
  }
  return { g, guncelle };
}
