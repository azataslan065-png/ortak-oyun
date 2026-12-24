// Sahne, kamera, kontrol, arayüz, kayıt (yazan: Claude)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as D from './dunya.js';
import * as M from './modeller_ek.js';
import { tepki } from './ortaklar.js';
import { ORTAKLAR, ortaklariSur, planAl, yeniSurucu } from './surucu.js';
import { ciftciYap } from './ciftci.js';
const $ = id => document.getElementById(id), KAYIT = 'uc-ortak-ciftligi-test-v1';
let S = D.yeniDunya(), SR = yeniSurucu(), basladi = false, secili = 'bugday', sesAcik = true, ses = null;

// ---------- sahne ----------
const R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.08;
const sahne = new THREE.Scene(); sahne.fog = new THREE.Fog(0xbfd6dc, 46, 105);
const kam = new THREE.PerspectiveCamera(45, 1, 0.5, 160);
const gok = new THREE.HemisphereLight(0xd8ecff, 0x8a7a52, 1.25), gunes = new THREE.DirectionalLight(0xfff0d0, 2.6);
gunes.castShadow = true; gunes.shadow.mapSize.set(1536, 1536); Object.assign(gunes.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 70 }); gunes.shadow.normalBias = 0.05; gunes.shadow.bias = -0.0004;
sahne.add(gok, gunes, gunes.target);
let oran = Math.min(devicePixelRatio || 1, 1.75);
function boyut() { const w = innerWidth, h = innerHeight; R.setPixelRatio(oran); R.setSize(w, h, false); kam.aspect = w / h; kam.fov = w < h ? 52 : 42; kam.updateProjectionMatrix(); }
addEventListener('resize', boyut); boyut();
const rastgele = t => { let s = t * 7919 + 13; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const gurultu = (x, z) => Math.sin(x * 0.31 + z * 0.17) * 0.5 + Math.sin(x * 0.13 - z * 0.37 + 2) * 0.35 + Math.sin(x * 0.9 + z * 0.8) * 0.15;
const DERE = -24.5, disari = (x, z) => Math.max(Math.abs(x) - 27, z - 19, -22.5 - z, 0);
const dereMi = (x, z) => Math.abs(z - (DERE + Math.sin(x * 0.12) * 1.3));
const yukseklik = (x, z) => { const d = disari(x, z); let h = d > 0 ? Math.min(7, d * d * 0.02) * (0.75 + 0.4 * gurultu(x * 0.6, z * 0.6)) : 0; if (z > 19) h *= 0.25; const k = dereMi(x, z); if (k < 3.4) h = h * (k / 3.4) - (1 - k / 3.4) * 0.9; return h; };
const zG = new THREE.PlaneGeometry(170, 130, 136, 104).rotateX(-Math.PI / 2).translate(0, 0, -14); { const p = zG.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, yukseklik(p.getX(i), p.getZ(i))); zG.computeVertexNormals(); zG.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3), 3)); }
const zemin = new THREE.Mesh(zG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); zemin.receiveShadow = true; sahne.add(zemin);
const YOLLAR = [[0, -11, 0, 13], [-9, 12, 9, 12], [-14, 3, 14, 3], [-9, 3, -9, 12], [9, 3, 9, 12]];
const yolU = (x, z) => Math.min(...YOLLAR.map(([a, b, c, d]) => { const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - t * (c - a), z - b - t * (d - b)); }));
let yesil = -1; const c1 = new THREE.Color(), c2 = new THREE.Color();
function zeminBoya(y) { // vadi yükseltmelerle çorak renkten yeşile döner
  if (Math.abs(y - yesil) < 0.004) return; yesil = y; const p = zG.attributes.position, c = zG.attributes.color, e = y * 0.85 + 0.1;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), g = gurultu(x, z), yk = Math.max(0, Math.min(1, (e - 0.5 - g * 0.45) * 2 + 0.5 + (disari(x, z) > 4 ? 0.25 : 0)));
    c1.set(0xb59a63).lerp(c2.set(0x6f9a3e), yk).multiplyScalar(0.93 + g * 0.09);
    const yo = yolU(x, z); if (yo < 1.25) c1.lerp(c2.set(0xc7a673), (1.25 - yo) / 1.25 * 0.9); if (dereMi(x, z) < 2.6) c1.lerp(c2.set(0x9a8a66), 0.7);
    c.setXYZ(i, c1.r, c1.g, c1.b); } c.needsUpdate = true; }
const suG = new THREE.PlaneGeometry(170, 3.6, 170, 1).rotateX(-Math.PI / 2); { const p = suG.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + DERE + Math.sin(p.getX(i) * 0.12) * 1.3); }
const su = new THREE.Mesh(suG, new THREE.MeshStandardMaterial({ color: 0x4f9fb8, roughness: 0.18, metalness: 0.1, transparent: true, opacity: 0.86 })); su.position.y = -0.42; sahne.add(su);

const golge = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); return g; };
const koy = (g, x, z, y = 0) => { golge(g); g.position.set(x, y, z); sahne.add(g); return g; };
const duz = g => { g.updateMatrixWorld(true); const l = []; let mt; g.traverse(o => { if (o.isMesh) { let q = o.geometry.clone().applyMatrix4(o.matrixWorld); if (q.index) q = q.toNonIndexed(); for (const a in q.attributes) if (!['position', 'normal', 'color'].includes(a)) q.deleteAttribute(a); l.push(q); mt = o.material; } }); return { geo: l.length > 1 ? mergeGeometries(l) : l[0], mt }; };
const dum = new THREE.Object3D();
function dagit(model, n, tohum, yer, olcek) { const { geo, mt } = duz(model), m = new THREE.InstancedMesh(geo, mt, n), r = rastgele(tohum); let i = 0, g = 0;
  while (i < n && g++ < 4000) { const [x, z] = yer(r); if (dereMi(x, z) < 3.6) continue; dum.position.set(x, yukseklik(x, z) - 0.05, z); dum.rotation.set(0, r() * 6.28, 0); dum.scale.setScalar(olcek * (0.8 + r() * 0.5)); dum.updateMatrix(); m.setMatrixAt(i++, dum.matrix); }
  m.count = i; m.userData.n = i; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; sahne.add(m); return m; }
const kenar = r => { for (;;) { const x = (r() - 0.5) * 100, z = -58 + r() * 76; if (disari(x, z) > 0.6) return [x, z]; } };
const icKenar = r => { const s = r() < 0.5 ? -1 : 1; return r() < 0.6 ? [s * (23.6 + r() * 3), -18 + r() * 34] : [s * (6 + r() * 7), -18.5 + r() * 5]; };
const agaclar = []; for (let t = 0; t < 3; t++) { dagit(M.agacModeli(t, t + 1), 26, t + 3, kenar, 1.05); agaclar.push(dagit(M.agacModeli(t, t + 7), 9, t + 31, icKenar, 0.8)); }
dagit(M.kayaModeli(3), 26, 9, kenar, 1); dagit(M.kayaModeli(5), 9, 12, icKenar, 0.6);
const calilar = dagit(M.caliModeli(2), 34, 15, r => r() < 0.5 ? icKenar(r) : kenar(r), 0.9);

let binalar = {}, citler = null, kanat = null; const binaSv = {};
function binaYap(id, yap) { const y = D.YERLER[id]; if (binalar[id]) sahne.remove(binalar[id]); binalar[id] = koy(yap(), y.x, y.z); if (id === 'ambar' || id === 'pazar') binalar[id].rotation.y = id === 'ambar' ? 0.35 : -0.35; }
function binalariGuncelle() {
  const s = S.seviye, k = (ad, v, f) => { if (binaSv[ad] !== v) { binaSv[ad] = v; f(); } };
  k('ev', s.ev, () => binaYap('ev', () => M.evModeli(s.ev))); k('ambar', s.ambar, () => binaYap('ambar', () => M.ambarModeli(s.ambar)));
  k('kuyu', s.su, () => binaYap('kuyu', () => M.kuyuModeli(s.su))); k('pazar', 0, () => binaYap('pazar', () => M.pazarModeli()));
  k('degirmen', s.degirmen, () => { if (binalar.degirmen) sahne.remove(binalar.degirmen); kanat = null; if (s.degirmen) { binaYap('degirmen', () => M.degirmenModeli(s.degirmen)); kanat = binalar.degirmen.userData.kanat; } });
  k('tarla', s.tarla, () => { if (citler) sahne.remove(citler); citler = new THREE.Group();
    for (const kim of D.KISILER) { const t = S.tarlalar[kim].filter(q => q.acik), a = Math.min(...t.map(q => q.x)) - 1.15, b = Math.max(...t.map(q => q.x)) + 1.15, u = Math.min(...t.map(q => q.z)) - 1.15, v = Math.max(...t.map(q => q.z)) + 0.8;
      const c = (uz, x, z, ry) => { const g = M.citModeli(uz); g.position.set(x, 0, z); g.rotation.y = ry; citler.add(golge(g)); }; c(b - a, (a + b) / 2, u, 0); c(v - u, a, (u + v) / 2, Math.PI / 2); c(v - u, b, (u + v) / 2, Math.PI / 2); } sahne.add(citler); });
}
// ---------- kareler ve ekinler ----------
const tumKareler = D.KISILER.flatMap(k => S.tarlalar[k].map((t, i) => ({ k, i })));
const topG = (() => { const g = new THREE.BoxGeometry(1.5, 0.16, 1.5, 1, 1, 10).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, 0.08 + (Math.round((p.getZ(i) / 1.5 + 0.5) * 10) % 2 ? 0.055 : -0.03)); g.computeVertexNormals(); return g; })();
const duzG = new THREE.BoxGeometry(1.5, 0.1, 1.5);
const surulu = new THREE.InstancedMesh(topG, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), 90), corak = new THREE.InstancedMesh(duzG, new THREE.MeshStandardMaterial({ roughness: 1 }), 90);
const ekinM = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, side: THREE.DoubleSide });
ekinM.onBeforeCompile = s => { s.uniforms.uT = ekinM.userData.t = { value: 0 }; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ru=sin(uT*1.7+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4)*.07*max(position.y,0.);transformed.x+=ru;transformed.z+=ru*.4;\n#endif'); };
const ekinler = {}; for (const u in D.URUNLER) ekinler[u] = [0, 1, 2, 3].map(e => { const m = new THREE.InstancedMesh(M.ekinGeometrisi(u, e), ekinM, 90); m.castShadow = e > 1; m.receiveShadow = true; m.frustumCulled = false; sahne.add(m); return m; });
for (const m of [surulu, corak]) { m.receiveShadow = true; m.frustumCulled = false; sahne.add(m); }
const RK = { kuru: new THREE.Color(0x8f6840), islak: new THREE.Color(0x573a22), corak: new THREE.Color(0xbda271) };
function kareleriCiz() {
  let a = 0, b = 0; const n = {}; for (const u in ekinler) n[u] = [0, 0, 0, 0];
  for (const { k, i } of tumKareler) { const t = S.tarlalar[k][i]; if (!t.acik) continue;
    dum.rotation.set(0, 0, 0); dum.scale.setScalar(1); dum.position.set(t.x, 0.03, t.z);
    if (t.durum === 'corak') { dum.position.y = 0; dum.updateMatrix(); corak.setMatrixAt(b, dum.matrix); corak.setColorAt(b++, c1.copy(RK.corak).multiplyScalar(0.94 + ((i * 7) % 5) * 0.025)); continue; }
    dum.updateMatrix(); surulu.setMatrixAt(a, dum.matrix); surulu.setColorAt(a++, t.islak > 0 ? RK.islak : RK.kuru);
    if (t.urun) { const e = t.durum === 'olgun' ? 3 : Math.min(2, Math.floor(t.buyume * 3)), ic = e === 3 ? 1 : t.buyume * 3 - e; dum.position.y = 0.1; dum.rotation.y = (i % 2) * Math.PI; dum.scale.setScalar(e === 3 ? 1 : 0.75 + ic * 0.3); dum.updateMatrix(); ekinler[t.urun][e].setMatrixAt(n[t.urun][e]++, dum.matrix); } }
  surulu.count = a; corak.count = b; for (const m of [surulu, corak]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  for (const u in ekinler) ekinler[u].forEach((m, e) => { m.count = n[u][e]; m.instanceMatrix.needsUpdate = true; });
}
const halka = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.02, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff3a6, transparent: true, opacity: 0.9, depthWrite: false })); sahne.add(halka);
// parçacıklar: su, toprak, hasat
const PN = 160, pG = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial(), PN), pL = []; pG.frustumCulled = false; sahne.add(pG); for (let i = 0; i < PN; i++) { pL.push({ o: 0 }); pG.setColorAt(i, c1.set(0xffffff)); } let pi = 0;
const sac = (x, y, z, renk, n, hiz) => { for (let i = 0; i < n; i++) { const p = pL[pi], a = Math.random() * 6.28; Object.assign(p, { x, y, z, a: Math.cos(a) * hiz * Math.random(), b: hiz * (0.8 + Math.random()), c: Math.sin(a) * hiz * Math.random(), o: 0.75 }); pG.setColorAt(pi, c1.set(renk)); pi = (pi + 1) % PN; } pG.instanceColor.needsUpdate = true; };
const ciftciler = {}; for (const k of D.KISILER) { ciftciler[k] = ciftciYap(k); sahne.add(ciftciler[k].g); }

// ---------- ses ----------
function bip(f, s = 0.08, tip = 'triangle', v = 0.09, f2 = f, g = 0) { if (!sesAcik || !ses) return; const t = ses.currentTime + g, o = ses.createOscillator(), a = ses.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + s); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.0001, t + s); o.connect(a).connect(ses.destination); o.start(t); o.stop(t + s); }
const SES = { sur: () => bip(130, 0.13, 'sawtooth', 0.06, 60), ek: () => bip(420, 0.07, 'sine', 0.09, 300), sula: () => { for (let i = 0; i < 4; i++) bip(700 + i * 130, 0.06, 'sine', 0.045, 380, i * 0.045); }, bic: () => { bip(520, 0.07); bip(780, 0.09, 'triangle', 0.08, 780, 0.06); }, birak: () => bip(180, 0.15, 'sine', 0.14, 90), doldur: () => bip(300, 0.3, 'sine', 0.08, 640), para: () => [880, 1175, 1568].forEach((f, i) => bip(f, 0.12, 'triangle', 0.07, f, i * 0.07)), yuksel: () => [523, 659, 784, 1047].forEach((f, i) => bip(f, 0.25, 'triangle', 0.08, f, i * 0.11)), soz: () => bip(340, 0.06, 'sine', 0.05, 430) };

// ---------- kontrol ----------
const kol = { id: null, x: 0, y: 0, vx: 0, vz: 0 }, tus = {}; let isBasili = false;
$('c').addEventListener('pointerdown', e => { if (!basladi || kol.id !== null) return; kol.id = e.pointerId; kol.x = e.clientX; kol.y = e.clientY; try { $('c').setPointerCapture(e.pointerId); } catch (_) {} const k = $('kol'); k.style.left = e.clientX + 'px'; k.style.top = e.clientY + 'px'; k.firstChild.style.transform = ''; k.classList.remove('gizli'); });
$('c').addEventListener('pointermove', e => { if (e.pointerId !== kol.id) return; let x = e.clientX - kol.x, y = e.clientY - kol.y; const d = Math.hypot(x, y), m = 46; if (d > m) { x *= m / d; y *= m / d; } $('kol').firstChild.style.transform = `translate(${x}px,${y}px)`; kol.vx = d < 7 ? 0 : x / m; kol.vz = d < 7 ? 0 : y / m; });
const birakKol = e => { if (e && e.pointerId !== kol.id) return; kol.id = null; kol.vx = kol.vz = 0; $('kol').classList.add('gizli'); };
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) $('c').addEventListener(t, birakKol);
$('isB').addEventListener('pointerdown', e => { isBasili = true; try { $('isB').setPointerCapture(e.pointerId); } catch (_) {} isYap(true); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) $('isB').addEventListener(t, () => isBasili = false);
addEventListener('keydown', e => { tus[e.code] = 1; if (e.code === 'Space' && basladi && !e.repeat) { e.preventDefault(); isBasili = true; isYap(true); } }); addEventListener('keyup', e => { tus[e.code] = 0; if (e.code === 'Space') isBasili = false; });
addEventListener('blur', () => { birakKol(); isBasili = false; for (const k in tus) tus[k] = 0; });
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

/** Oyuncunun önündeki en anlamlı iş */
function isBul() {
  const k = S.kisiler.azat; let en = null, enP = 1e9, neden = '';
  if (D.yakin(S, 'azat', 'ambar') && D.toplam(k.canta)) return { is: { tur: 'birak' }, ad: 'Bırak', neden: D.isUygun(S, 'azat', { tur: 'birak' }) };
  if (D.yakin(S, 'azat', 'pazar')) return { pazar: true, ad: 'Pazar' };
  if (D.yakin(S, 'azat', 'kuyu') && k.su < D.SU_KAP) return { is: { tur: 'doldur' }, ad: 'Su al' };
  const ox = k.x + Math.sin(k.yon) * 0.7, oz = k.z + Math.cos(k.yon) * 0.7;
  for (const sahip of D.KISILER) S.tarlalar[sahip].forEach((t, i) => {
    if (!t.acik || Math.hypot(t.x - k.x, t.z - k.z) > 1.95) return;
    const tur = t.durum === 'corak' ? 'sur' : t.durum === 'surulmus' ? 'ek' : t.durum === 'olgun' ? 'bic' : t.islak <= 8 ? 'sula' : null; if (!tur) return;
    const is = { tur, sahip, i, urun: secili }, nd = D.isUygun(S, 'azat', is), p = Math.hypot(t.x - ox, t.z - oz) + (nd ? 5 : 0) + (sahip === 'azat' ? 0 : 0.6);
    if (p < enP) { enP = p; en = { is, t, neden: nd, ad: { sur: 'Sür', ek: 'Ek', sula: 'Sula', bic: 'Biç' }[tur] }; } });
  return en;
}
let hedef = null;
/** Düğme basılıyken yakındaki işler bitince aynı tarlada sıradaki kareye yürür */
function siradakiKareyeYuru(dt) { const k = S.kisiler.azat; let en = null, d0 = 9;
  for (const sahip of D.KISILER) S.tarlalar[sahip].forEach((t, i) => { if (!t.acik) return; const d = Math.hypot(t.x - k.x, t.z - k.z); if (d >= d0) return;
    const tur = t.durum === 'corak' ? 'sur' : t.durum === 'surulmus' ? 'ek' : t.durum === 'olgun' ? 'bic' : t.islak <= 8 ? 'sula' : null; if (!tur) return;
    const n = D.isUygun({ ...S, kisiler: { azat: { ...k, x: t.x, z: t.z } } }, 'azat', { tur, sahip, i, urun: secili }); if (!n) { en = t; d0 = d; } });
  if (en && d0 > 0.5) D.hareket(S, 'azat', (en.x - k.x) / d0, (en.z - k.z) / d0, dt); }
function isYap(dokunus) { if (!basladi || !$('panel').classList.contains('gizli')) return; const h = isBul(); if (!h) return; if (h.pazar) { if (dokunus) { isBasili = false; panelAc('sat'); } return; } if (h.neden) { if (dokunus) bildir(h.neden === 'Kova boş' ? 'Kova boş, kuyudan su al' : h.neden === 'Çanta dolu' ? 'Çanta dolu, ambara bırak' : h.neden); return; } D.baslaIs(S, 'azat', h.is); }

// ---------- arayüz ----------
const bildir = m => { const d = document.createElement('div'); d.textContent = m; const b = $('bildirim'); if ([...b.children].some(c => c.textContent === m)) return; b.append(d); while (b.children.length > 3) b.firstChild.remove(); setTimeout(() => d.remove(), 2600); };
const balon = {}, etiket = {}; for (const k of ORTAKLAR) { const b = document.createElement('div'); b.className = 'balon gizli'; const e = document.createElement('div'); e.className = 'etiket'; e.textContent = D.ADLAR[k]; $('oyunUI').append(b, e); balon[k] = { el: b, sure: 0 }; etiket[k] = e; }
const soyle = (kim, m, s = 4.5) => { if (!m) return; balon[kim].ara = 16; balon[kim].el.innerHTML = `<b>${D.ADLAR[kim]}</b> `; balon[kim].el.append(m); balon[kim].sure = s; SES.soz(); };
const kac = o => Object.entries(o).filter(([, n]) => n > 0).map(([u, n]) => `${n} ${D.URUNLER[u].ad.toLocaleLowerCase('tr')}`).join(', ');
$('tohumlar').innerHTML = Object.entries(D.URUNLER).map(([u, v]) => `<button class="tohum" data-u="${u}"><b>${v.ad}</b><i class="altin" style="width:10px;height:10px;vertical-align:-1px"></i> ${v.tohum}</button>`).join('');
$('tohumlar').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { secili = b.dataset.u; ui(); } });
function siradaki() { const T = S.tarlalar.azat, k = S.kisiler.azat, var_ = d => T.some(t => t.acik && t.durum === d), s = S.seviye;
  if (D.toplam(k.canta) >= D.cantaKap(S)) return 'Çantan doldu. Ambara git ve bırak.';
  if (S.hasat.azat === 0) { if (var_('olgun')) return 'Ekinin olgun! Yanına gidip biç.'; if (T.some(t => t.durum === 'ekili' && t.islak <= 0)) return k.su ? 'Ekini sula, hızlı büyüsün.' : 'Kovan boş. Kuyudan su al.'; if (var_('ekili')) return 'Ekin büyüyor. Boş kareleri de sürüp ek.'; if (var_('surulmus')) return 'Tohum seç ve sürdüğün kareye ek.'; return 'Tarlana yürü ve toprağı sür.'; }
  if (S.siparisler.some(q => Object.entries(q.ister).every(([u, n]) => S.ambar[u] >= n))) return 'Bir sipariş hazır! Pazara gidip teslim et.';
  const al = Object.keys(D.YUKSELTMELER).find(u => D.YUKSELTMELER[u].bedel[s[u]] <= S.kasa); if (al) return `Paran yetiyor: Çiftlik düğmesinden ${D.YUKSELTMELER[al].ad.toLocaleLowerCase('tr')} yükselt.`;
  if (D.toplam(S.ambar) >= 15) return 'Ambarda ürün birikti. Pazarda sat.'; if (D.toplam(k.canta) >= 6) return 'Çantandakileri ambara bırak.';
  return 'Vadiyi büyüt: ek, sat, yükselt.'; }
let sonUi = '';
function ui() {
  const k = S.kisiler.azat, hz = S.siparisler.filter(s => Object.entries(s.ister).every(([u, n]) => S.ambar[u] >= n)).length;
  const sa = Math.floor(((S.saat + 0.25) % 1) * 24), v = [S.kasa, S.gun, sa, JSON.stringify(k.canta), k.su, secili, hz, S.siparisler.length, hedef?.ad, hedef?.neden, siradaki(), D.cantaKap(S)].join('|'); if (v === sonUi) return; sonUi = v;
  $('kasaS').textContent = S.kasa; $('gun').innerHTML = `<b>${S.gun}. gün</b>${String(sa).padStart(2, '0')}:00`;
  $('canta').innerHTML = `<span>Çanta <b>${D.toplam(k.canta)}/${D.cantaKap(S)}</b></span><span>Su <b>${k.su}/${D.SU_KAP}</b></span>`;
  for (const b of $('tohumlar').children) b.classList.toggle('sec', b.dataset.u === secili);
  $('rozet').textContent = hz; $('rozet').classList.toggle('gizli', !hz); $('hedef').innerHTML = `<small>Sıradaki iş</small>${siradaki()}`;
  $('isB').textContent = hedef ? (hedef.neden === 'Kova boş' ? 'Kova boş' : hedef.neden === 'Çanta dolu' ? 'Çanta dolu' : hedef.ad) : 'İş yok'; $('isB').classList.toggle('pasif', !hedef || !!hedef.neden);
}
let sekme = 'siparis';
function panelAc(s) { sekme = s || sekme; $('panel').classList.remove('gizli'); panelCiz(); }
function panelCiz() {
  const pz = D.yakin(S, 'azat', 'pazar'), P = `<i class="altin"></i>`;
  $('sekmeler').innerHTML = [['siparis', 'Siparişler'], ['sat', 'Sat'], ['yukselt', 'Yükselt']].map(([i, a]) => `<button data-s="${i}" class="${i === sekme ? 'sec' : ''}">${a}</button>`).join('') + '<button id="kapat" data-s="kapat">Kapat</button>';
  let h = `<div class="satir"><div>Ortak kasa: ${S.kasa} ${P}<small>Ambar ${D.toplam(S.ambar)}/${D.ambarKap(S)}: ${kac(S.ambar) || 'boş'}</small></div></div>`;
  if (sekme !== 'yukselt' && !pz) h += '<div class="satir"><div>Pazardan uzaktasın<small>Satmak ve teslim etmek için sağ alttaki çizgili tenteli tezgâha git.</small></div></div>';
  if (sekme === 'siparis') h += S.siparisler.map(s => { const ok = Object.entries(s.ister).every(([u, n]) => S.ambar[u] >= n); return `<div class="satir"><div>${s.isteyen}<small>İstediği: ${Object.entries(s.ister).map(([u, n]) => `${D.URUNLER[u].ad} ${Math.min(n, S.ambar[u])}/${n}`).join(', ')}</small><small>Kalan süre: ${Math.ceil(s.sure / 10) * 10} sn</small></div><button class="dugme" data-siparis="${s.id}" ${ok && pz ? '' : 'disabled'}>${s.odul} ${P}</button></div>`; }).join('') || '<div class="satir"><div>Şu an sipariş yok<small>Birazdan yenisi gelir.</small></div></div>';
  if (sekme === 'sat') h += Object.entries(D.URUNLER).map(([u, v]) => `<div class="satir"><div>${u === 'bugday' && S.seviye.degirmen ? 'Un (buğday)' : v.ad}<small>Ambarda ${S.ambar[u]} tane, tanesi ${D.fiyat(S, u)} altın</small></div><button class="dugme bos" data-sat="${u}" data-n="5" ${S.ambar[u] && pz ? '' : 'disabled'}>5 sat</button><button class="dugme" data-sat="${u}" data-n="999" ${S.ambar[u] && pz ? '' : 'disabled'}>Hepsi</button></div>`).join('');
  if (sekme === 'yukselt') h += Object.entries(D.YUKSELTMELER).map(([u, v]) => { const n = S.seviye[u], b = v.bedel[n], oy = ORTAKLAR.filter(o => planAl(S, o).yatirim === u).map(o => D.ADLAR[o]); return `<div class="satir"><div>${v.ad} ${n}/${v.bedel.length}<small>${b === undefined ? 'En üst seviyede' : v.acik[n]}</small>${oy.length && b !== undefined ? `<small class="oy">${oy.join(' ve ')} bunu istiyor</small>` : ''}</div>${b === undefined ? '' : `<button class="dugme" data-yuk="${u}" ${S.kasa >= b ? '' : 'disabled'}>${b} ${P}</button>`}</div>`; }).join('');
  const y = $('icerik').scrollTop; $('icerik').innerHTML = h; $('icerik').scrollTop = y;
}
$('panel').addEventListener('click', e => { if (e.target === $('panel')) return $('panel').classList.add('gizli'); const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.s === 'kapat') return $('panel').classList.add('gizli'); if (d.s) sekme = d.s; if (d.sat) D.sat(S, d.sat, +d.n); if (d.siparis) D.siparisVer(S, +d.siparis); if (d.yuk && D.yukselt(S, d.yuk)) $('panel').classList.add('gizli'); olaylariIsle(); panelCiz(); ui(); kaydet(); });
$('panelAc').onclick = () => panelAc('siparis'); $('sesB').onclick = () => { sesAcik = !sesAcik; $('sesB').textContent = sesAcik ? 'Ses açık' : 'Ses kapalı'; };
$('takasE').onclick = () => { const t = S.takas; if (t && !D.takasCevap(S, true)) bildir(`Çantanda yeterli ${D.URUNLER[t.ister.urun].ad.toLocaleLowerCase('tr')} yok`); }; $('takasH').onclick = () => D.takasCevap(S, false);

let kamSok = 0;
function olaylariIsle() {
  const l = S.olaylar.splice(0);
  for (const o of l) {
    const ben = o.kim === 'azat';
    if (o.tur === 'sur') sac(o.x, 0.15, o.z, 0x8f6840, 7, 1.5); if (o.tur === 'sula') sac(o.x, 0.6, o.z, 0x7fc6e8, 8, 1.1); if (o.tur === 'bic') sac(o.x, 0.6, o.z, { bugday: 0xe8bd45, domates: 0xd9402c, misir: 0xf2cf4a, aycicegi: 0xffc61a }[o.urun], 9, 1.8);
    if (ben && SES[o.tur]) SES[o.tur](); if (o.tur === 'birak' && ben) bildir(`Ambara ${o.n} ürün bıraktın`);
    if (o.tur === 'sat' || o.tur === 'siparis') { SES.para(); bildir(o.tur === 'sat' ? `${o.p} altın kazandık` : `Sipariş tamam: ${o.p} altın`); }
    if (o.tur === 'yukselt') { SES.yuksel(); kamSok = 1; bildir(`${D.YUKSELTMELER[o.id].ad} yükseldi!`); const y = D.YERLER[o.id === 'su' ? 'kuyu' : o.id]; if (y) sac(y.x, 1.5, y.z, 0xfff0a8, 40, 4); }
    if (o.tur === 'yeniSiparis') bildir('Yeni sipariş geldi'); if (o.tur === 'takasOldu') { SES.para(); bildir('Takas tamam'); }
    if (o.tur === 'gun') { bildir(`${o.gun}. gün başladı`); ORTAKLAR.forEach((k, i) => setTimeout(() => soyle(k, planAl(S, k).soz, 6), 900 + i * 4200)); kaydet(); continue; }
    for (const k of ORTAKLAR) if (balon[k].sure <= 0 && !(balon[k].ara > 0)) { let s = null; try { s = tepki(S, k, o, Math.random); } catch (_) {} if (s) soyle(k, s); }
  }
}
const kaydet = () => { if (!basladi) return; try { localStorage.setItem(KAYIT, JSON.stringify({ ...S, olaylar: [], takas: null })); } catch (_) {} };
const yukle = () => { try { const s = JSON.parse(localStorage.getItem(KAYIT)); return s?.v === 1 && s.tarlalar?.azat?.length === 30 ? s : null; } catch (_) { return null; } };
function basla(yeni) { const y = yukle(); S = !yeni && y ? y : D.yeniDunya(); SR = yeniSurucu(); if (yeni) kamHazir = false; for (const k of D.KISILER) S.kisiler[k].is = null; basladi = true; $('giris').classList.add('gizli'); $('oyunUI').classList.remove('gizli'); try { ses ||= new (window.AudioContext || window.webkitAudioContext)(); ses.resume(); } catch (_) {} sonUi = ''; ORTAKLAR.forEach((k, i) => setTimeout(() => soyle(k, planAl(S, k).soz, 6), 1500 + i * 4500)); }
if (yukle()) { $('devam').classList.remove('gizli'); $('yeni').classList.add('bos'); S = yukle(); }
$('devam').onclick = () => basla(false); let yeniOnay = false; $('yeni').onclick = () => { if (yukle() && !yeniOnay) { yeniOnay = true; $('yeni').textContent = 'Eski çiftlik silinsin mi? Dokun'; setTimeout(() => { yeniOnay = false; $('yeni').textContent = 'Yeni çiftlik kur'; }, 3500); return; } basla(true); };
document.addEventListener('visibilitychange', () => { if (document.hidden) kaydet(); else { son = performance.now(); if (ses && basladi) ses.resume(); } }); addEventListener('pagehide', kaydet);

// ---------- döngü ----------
const v3 = new THREE.Vector3(), bak = new THREE.Vector3(); let kamHazir = false, son = performance.now(), t = 0, kareSay = 0, yavas = 0, kayitS = 0, panelS = 0;
function yansit(el, x, y, z, ust) { v3.set(x, y, z).project(kam); const g = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05; if (g) el.style.transform = `translate(${(v3.x * 0.5 + 0.5) * innerWidth}px,${(-v3.y * 0.5 + 0.5) * innerHeight}px) translate(-50%,${ust}%)`; return g; }
// ortak ekran dışındaysa sözü ekranın kenarında, onun yönünde durur
function balonYer(el, x, z) { v3.set(x, 2.05, z).project(kam); const w = el.offsetWidth / 2 + 8, W = innerWidth, H = innerHeight, ters = v3.z > 1 ? -1 : 1, px = (v3.x * ters * 0.5 + 0.5) * W, py = (-v3.y * ters * 0.5 + 0.5) * H, h = el.offsetHeight; const X = Math.max(w, Math.min(W - w, px)), alt = Math.max(H - 290, H * 0.5); let y = Math.max((H < 520 ? 60 : 185) + h, Math.min(alt, py));
  const o = balonYer.son; if (o && o.el !== el && o.t === t && Math.abs(o.X - X) < o.w + w - 12 && Math.abs(o.y - y) < Math.max(o.h, h) + 6) y = o.y + h + 8; balonYer.son = { el, X, y, w, h, t };
  el.style.transform = `translate(${X}px,${y}px) translate(-50%,-100%)`; }
const goz = new THREE.Color(), GR = { gun: [0xbfd6dc, 0xfff0d0, 2.6, 1.25], aksam: [0xe8b98c, 0xffb070, 2.1, 1.05], gece: [0x31466a, 0x9db8ff, 0.95, 0.85] };
function isik() { const s = S.saat, gece = s > 0.72 ? Math.min(1, (s - 0.72) / 0.08) * Math.min(1, (1 - s) / 0.06) : 0, aks = Math.max(0, 1 - Math.abs(s - 0.68) / 0.1) + Math.max(0, 1 - Math.abs(s - 0.0) / 0.08);
  goz.set(GR.gun[0]).lerp(c1.set(GR.aksam[0]), Math.min(1, aks) * 0.8).lerp(c1.set(GR.gece[0]), gece); sahne.background = goz; sahne.fog.color.copy(goz);
  gunes.color.set(GR.gun[1]).lerp(c1.set(GR.aksam[1]), Math.min(1, aks)).lerp(c1.set(GR.gece[1]), gece); gunes.intensity = 2.6 - gece * 1.6 - Math.min(1, aks) * 0.3; gok.intensity = 1.25 - gece * 0.4; }
function adim(dt) { // oyun mantığı, sabit küçük adımlarla
  let x = kol.vx + (tus.KeyD || tus.ArrowRight ? 1 : 0) - (tus.KeyA || tus.ArrowLeft ? 1 : 0), z = kol.vz + (tus.KeyS || tus.ArrowDown ? 1 : 0) - (tus.KeyW || tus.ArrowUp ? 1 : 0); const pan = !$('panel').classList.contains('gizli');
  D.hareket(S, 'azat', pan ? 0 : x, pan ? 0 : z, dt); if (isBasili && !pan && !S.kisiler.azat.is && Math.hypot(x, z) < 0.05) { const h = isBul(); if (h && !h.neden) isYap(false); else siradakiKareyeYuru(dt); }
  ortaklariSur(S, SR, dt); D.guncelle(S, dt); olaylariIsle();
}
function ciz(dt) {
  t += dt; const a = S.kisiler.azat; binalariGuncelle(); zeminBoya(yesil < 0 ? D.yesillik(S) : yesil + (D.yesillik(S) - yesil) * Math.min(1, dt * 0.9 + 0.01));
  const yo = 0.25 + D.yesillik(S) * 0.75; for (const m of [...agaclar, calilar]) m.count = Math.ceil(m.userData.n * yo);
  if (kareSay++ % 6 === 0) kareleriCiz(); if (ekinM.userData.t) ekinM.userData.t.value = t; su.material.color.setHSL(0.545, 0.42, 0.5 + Math.sin(t * 0.8) * 0.015); if (kanat) kanat.rotation.z += dt * 0.9;
  for (const k of D.KISILER) ciftciler[k].guncelle(S.kisiler[k], dt, D.toplam(S.kisiler[k].canta) / D.cantaKap(S), t + (k === 'claude' ? 1 : k === 'gemini' ? 2 : 0));
  for (let i = 0; i < PN; i++) { const p = pL[i]; if (p.o > 0) { p.o -= dt; p.x += p.a * dt; p.y += p.b * dt; p.z += p.c * dt; p.b -= 7 * dt; dum.position.set(p.x, Math.max(0.05, p.y), p.z); dum.scale.setScalar(Math.max(0.001, p.o * 1.5)); } else dum.scale.setScalar(0); dum.rotation.set(0, 0, 0); dum.updateMatrix(); pG.setMatrixAt(i, dum.matrix); } pG.instanceMatrix.needsUpdate = true;
  hedef = basladi && !a.is ? isBul() : hedef; halka.visible = !!(basladi && hedef?.t); if (halka.visible) { halka.position.set(hedef.t.x, 0.2, hedef.t.z); halka.material.color.set(hedef.neden ? 0xff8a5c : 0xfff3a6); halka.material.opacity = 0.65 + Math.sin(t * 6) * 0.25; }
  const dik = innerWidth < innerHeight, bx = basladi ? a.x : Math.sin(t * 0.1) * 5, bz = basladi ? a.z - (dik ? 1 : 1.2) : -7, u = basladi ? (dik ? 21.5 : 16.5) : 24; v3.set(bx, 0, bz); if (!kamHazir) { bak.copy(v3); kamHazir = true; } bak.lerp(v3, Math.min(1, dt * 5));
  kamSok = Math.max(0, kamSok - dt * 1.6); kam.position.set(bak.x, u * 0.76, bak.z + u * 0.7); kam.lookAt(bak.x, 0.6 + Math.sin(t * 40) * kamSok * 0.12, bak.z); kam.updateMatrixWorld();
  gunes.target.position.set(bak.x, 0, bak.z - 2); const ga = -0.75 + S.saat * 1.3; gunes.position.set(bak.x + Math.sin(ga) * 20, 25, bak.z + 10); isik();
  if (basladi) { for (const k of ORTAKLAR) { const q = S.kisiler[k], b = balon[k]; b.sure -= dt; b.ara -= dt; const e = yansit(etiket[k], q.x, 1.95, q.z, -100); etiket[k].classList.toggle('gizli', !e || b.sure > 0); b.el.classList.toggle('gizli', !(b.sure > 0)); if (b.sure > 0) balonYer(b.el, q.x, q.z); }
    const T = S.takas; $('takas').classList.toggle('gizli', !T); if (T) { const y = `${D.ADLAR[T.kimden]}: ${T.soz || 'Takas yapalım mı?'} ${T.verir.adet} ${D.URUNLER[T.verir.urun].ad.toLocaleLowerCase('tr')} verir, ${T.ister.adet} ${D.URUNLER[T.ister.urun].ad.toLocaleLowerCase('tr')} ister.`; const p = $('takas').firstElementChild; if (p.textContent !== y) p.textContent = y; $('takasE').disabled = S.kisiler.azat.canta[T.ister.urun] < T.ister.adet; }
    ui(); if ((panelS += dt) > 1) { panelS = 0; if (!$('panel').classList.contains('gizli')) panelCiz(); } if ((kayitS += dt) > 5) { kayitS = 0; kaydet(); } }
  R.render(sahne, kam);
}
function dongu(n) { if (!window.__dur) requestAnimationFrame(dongu); const g = Math.min(0.1, (n - son) / 1000); son = n; if (g <= 0) return;
  yavas = yavas * 0.97 + g * 0.03; if (t > 4 && yavas > 0.03 && oran > 0.9) { oran = Math.max(0.9, oran - 0.25); yavas = 0.016; boyut(); if (oran <= 1 && gunes.shadow.mapSize.x > 1024) { gunes.shadow.mapSize.set(1024, 1024); gunes.shadow.map?.dispose(); gunes.shadow.map = null; } }
  if (basladi) for (let k = g; k > 1e-5; k -= 1 / 30) adim(Math.min(k, 1 / 30)); ciz(g); }
window.oyun = { get S() { return S; }, get SR() { return SR; }, D, adim, ciz, basla, panelAc, R, isYap };
requestAnimationFrame(dongu);
