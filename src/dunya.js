// ÇEKİRDEK (yazan: Claude) — ekran bilmez, yalnızca oyun kuralları. Node'da da çalışır.
export const KISILER = ['azat', 'claude', 'gemini'];
export const ADLAR = { azat: 'Sen', claude: 'Claude', gemini: 'Gemini' };
export const URUNLER = {
  bugday:   { ad: 'Buğday',    tohum: 2,  fiyat: 5,  sure: 30 },
  domates:  { ad: 'Domates',   tohum: 4,  fiyat: 10, sure: 50 },
  misir:    { ad: 'Mısır',     tohum: 7,  fiyat: 16, sure: 75 },
  aycicegi: { ad: 'Ayçiçeği',  tohum: 11, fiyat: 26, sure: 110 },
};
export const YUKSELTMELER = {
  tarla:    { ad: 'Tarlalar', bedel: [120, 500],      acik: ['Üç tarla da 20 kareye çıkar', 'Üç tarla da 30 kareye çıkar'] },
  ambar:    { ad: 'Ambar',    bedel: [100, 400],      acik: ['Ambar 90 ürün alır', 'Ambar 180 ürün alır'] },
  su:       { ad: 'Sulama',   bedel: [90, 450],       acik: ['Su iki kat uzun kalır', 'Tarlalar kendiliğinden sulanır'] },
  degirmen: { ad: 'Değirmen', bedel: [250, 900],      acik: ['Buğday un olur, 1,8 kat kazandırır', 'Buğday 2,6 kat kazandırır'] },
  ev:       { ad: 'Çiftlik evi', bedel: [150, 600, 1800], acik: ['Kulübe eve dönüşür, herkes hızlanır', 'Büyük ev, çantalar büyür', 'Konak, vadi tamamen yeşerir'] },
};
export const YERLER = {
  ambar: { x: -9, z: 9, r: 2.6 }, pazar: { x: 9, z: 9, r: 2.2 }, kuyu: { x: 3.6, z: 5.6, r: 1.1 },
  ev: { x: 0, z: -15, r: 3.6 }, degirmen: { x: 18, z: -15, r: 2.4 },
};
export const SINIR = { x: 24, zUst: -19, zAlt: 15 };
export const KARE = 1.6, GUN = 120, SU_KAP = 8;
const TARLA_X = { azat: 0, claude: -12.4, gemini: 12.4 }, TARLA_Z = -4;
const ACIK = [[4, 3], [5, 4], [6, 5]];           // seviye -> sütun, satır
const AMBAR_KAP = [40, 90, 180];
export const cantaKap = S => S.seviye.ev >= 2 ? 20 : 12;
export const ambarKap = S => AMBAR_KAP[S.seviye.ambar];
export const hizi = S => 4.3 + (S.seviye.ev >= 1 ? 0.7 : 0);
export const toplam = o => Object.values(o).reduce((a, b) => a + b, 0);
export const uzak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function yeniDunya() {
  const S = { v: 1, gun: 1, saat: 0.1, zaman: 0, kasa: 60, ambar: {}, seviye: { tarla: 0, ambar: 0, su: 0, degirmen: 0, ev: 0 },
    tarlalar: {}, kisiler: {}, siparisler: [], sayac: 1, takas: null, olaylar: [], hasat: { azat: 0, claude: 0, gemini: 0 }, siparisBekle: 25 };
  for (const u in URUNLER) S.ambar[u] = 0;
  for (const k of KISILER) {
    S.tarlalar[k] = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++)
      S.tarlalar[k].push({ c, r, x: TARLA_X[k] + (c - 2.5) * KARE, z: TARLA_Z + (r - 2) * KARE, acik: false, durum: 'corak', urun: null, buyume: 0, islak: 0 });
    S.kisiler[k] = { x: TARLA_X[k], z: 2.5, yon: Math.PI, yuruyor: false, canta: Object.fromEntries(Object.keys(URUNLER).map(u => [u, 0])), su: SU_KAP, is: null };
  }
  tarlaAc(S);
  return S;
}
function tarlaAc(S) {
  const [w, h] = ACIK[S.seviye.tarla], c0 = Math.floor((6 - w) / 2);
  for (const k of KISILER) for (const t of S.tarlalar[k]) t.acik = t.c >= c0 && t.c < c0 + w && t.r >= 5 - h;
}
const olay = (S, tur, v = {}) => { S.olaylar.push({ tur, ...v }); if (S.olaylar.length > 60) S.olaylar.shift(); };

export function hareket(S, kim, vx, vz, dt) {
  const k = S.kisiler[kim], b = Math.hypot(vx, vz);
  k.yuruyor = b > 0.05 && !k.is;
  if (!k.yuruyor) return;
  const h = hizi(S) * Math.min(1, b) * dt;
  k.x += vx / b * h; k.z += vz / b * h; k.yon = Math.atan2(vx, vz);
  for (const ad in YERLER) {
    if (ad === 'degirmen' && !S.seviye.degirmen) continue;
    const y = YERLER[ad], d = uzak(k, y), r = y.r + 0.35;
    if (d < r && d > 1e-4) { // dışarı it ve yandan kaydır: karakter binaya takılmaz
      const nx = (k.x - y.x) / d, nz = (k.z - y.z) / d, s = (vx * -nz + vz * nx) >= 0 ? 1 : -1;
      k.x = y.x + nx * r - nz * s * h * 0.8; k.z = y.z + nz * r + nx * s * h * 0.8;
    }
  }
  k.x = Math.max(-SINIR.x, Math.min(SINIR.x, k.x)); k.z = Math.max(SINIR.zUst, Math.min(SINIR.zAlt, k.z));
}
/** Yanındaki yerle etkileşim menzili */
export const yakin = (S, kim, yer) => uzak(S.kisiler[kim], YERLER[yer]) < YERLER[yer].r + 1.5;

/** Bu iş şu an yapılabilir mi? '' ise evet, değilse Türkçe neden. is: {tur, sahip, i, urun} */
export function isUygun(S, kim, is) {
  const k = S.kisiler[kim];
  if (is.tur === 'doldur') return k.su >= SU_KAP ? 'Kova dolu' : yakin(S, kim, 'kuyu') ? '' : 'Kuyuya yaklaş';
  if (is.tur === 'birak') return !toplam(k.canta) ? 'Çanta boş' : toplam(S.ambar) >= ambarKap(S) ? 'Ambar dolu' : yakin(S, kim, 'ambar') ? '' : 'Ambara yaklaş';
  const t = S.tarlalar[is.sahip]?.[is.i];
  if (!t || !t.acik) return 'Bu kare kapalı';
  if (uzak(k, t) > 2) return 'Uzak';
  if (is.tur === 'sur') return t.durum === 'corak' ? '' : 'Zaten sürülmüş';
  if (is.tur === 'ek') {
    const u = URUNLER[is.urun];
    if (!u || t.durum !== 'surulmus') return 'Ekilemez';
    return S.kasa >= u.tohum || is.urun === 'bugday' ? '' : 'Kasada para yok'; // buğday tohumu parasızken bedava: oyun kilitlenmez
  }
  if (is.tur === 'sula') return t.durum !== 'ekili' ? 'Sulanacak ekin yok' : t.islak > 8 ? 'Toprak ıslak' : k.su <= 0 ? 'Kova boş' : '';
  if (is.tur === 'bic') return t.durum !== 'olgun' ? 'Olgun değil' : toplam(k.canta) >= cantaKap(S) ? 'Çanta dolu' : '';
  return 'Bilinmeyen iş';
}
const SURE = { sur: 0.75, ek: 0.45, sula: 0.5, bic: 0.55, doldur: 1, birak: 0.7 };
export function baslaIs(S, kim, is) {
  const k = S.kisiler[kim];
  if (k.is || isUygun(S, kim, is)) return false;
  k.is = { ...is, kalan: SURE[is.tur], sure: SURE[is.tur] }; k.yuruyor = false;
  const h = is.sahip ? S.tarlalar[is.sahip][is.i] : YERLER[is.tur === 'doldur' ? 'kuyu' : 'ambar'];
  if (uzak(k, h) > 0.2) k.yon = Math.atan2(h.x - k.x, h.z - k.z);
  return true;
}
function bitir(S, kim, is) {
  const k = S.kisiler[kim];
  if (isUygun(S, kim, is)) return;
  const t = is.sahip && S.tarlalar[is.sahip][is.i];
  if (is.tur === 'sur') t.durum = 'surulmus';
  else if (is.tur === 'ek') { const ucuz = is.urun === 'bugday' && kim !== 'azat' && S.kasa <= 30; /* ortaklar kasayı tüketmez: para azken kendi buğday tohumlarını kullanır */ if (!ucuz) S.kasa = Math.max(0, S.kasa - URUNLER[is.urun].tohum); Object.assign(t, { durum: 'ekili', urun: is.urun, buyume: 0 }); }
  else if (is.tur === 'sula') { t.islak = S.seviye.su >= 1 ? 80 : 40; k.su--; }
  else if (is.tur === 'bic') { k.canta[t.urun]++; S.hasat[kim]++; olay(S, 'bic', { kim, urun: t.urun, x: t.x, z: t.z }); Object.assign(t, { durum: 'surulmus', urun: null, buyume: 0 }); return; }
  else if (is.tur === 'doldur') k.su = SU_KAP;
  else if (is.tur === 'birak') {
    let n = 0;
    for (const u in k.canta) { const a = Math.min(k.canta[u], ambarKap(S) - toplam(S.ambar)); S.ambar[u] += a; k.canta[u] -= a; n += a; }
    olay(S, 'birak', { kim, n }); return;
  }
  olay(S, is.tur, { kim, x: t ? t.x : k.x, z: t ? t.z : k.z });
}
export const fiyat = (S, u) => Math.round(URUNLER[u].fiyat * (u === 'bugday' ? [1, 1.8, 2.6][S.seviye.degirmen] : 1));
export function sat(S, u, n) {
  n = Math.min(n, S.ambar[u]); if (n <= 0) return 0;
  const p = n * fiyat(S, u); S.ambar[u] -= n; S.kasa += p; olay(S, 'sat', { p }); return p;
}
export function siparisVer(S, id) {
  const s = S.siparisler.find(x => x.id === id);
  if (!s || Object.entries(s.ister).some(([u, n]) => S.ambar[u] < n)) return false;
  for (const u in s.ister) S.ambar[u] -= s.ister[u];
  S.kasa += s.odul; S.siparisler = S.siparisler.filter(x => x !== s); olay(S, 'siparis', { p: s.odul }); return true;
}
export function yukselt(S, id) {
  const sv = S.seviye[id], b = YUKSELTMELER[id]?.bedel[sv];
  if (b === undefined || S.kasa < b) return false;
  S.kasa -= b; S.seviye[id]++; if (id === 'tarla') tarlaAc(S);
  olay(S, 'yukselt', { id, seviye: S.seviye[id] }); return true;
}
/** Ortak bir takas önerir: t = {kimden, verir:{urun,adet}, ister:{urun,adet}, soz} */
export function takasOner(S, t) {
  const v = t?.verir, i = t?.ister;
  if (S.takas || !v || !i || v.urun === i.urun || !URUNLER[v.urun] || !URUNLER[i.urun] || !(v.adet > 0) || !(i.adet > 0) || S.kisiler[t.kimden].canta[v.urun] < v.adet) return false;
  S.takas = { ...t, sure: 25 }; olay(S, 'takas', { kim: t.kimden }); return true;
}
export function takasCevap(S, kabul) {
  const t = S.takas; if (!t) return false;
  const a = S.kisiler.azat.canta, o = S.kisiler[t.kimden].canta;
  if (kabul) {
    if (a[t.ister.urun] < t.ister.adet || o[t.verir.urun] < t.verir.adet) return false;
    a[t.ister.urun] -= t.ister.adet; o[t.ister.urun] += t.ister.adet; o[t.verir.urun] -= t.verir.adet; a[t.verir.urun] += t.verir.adet;
  }
  S.takas = null; olay(S, kabul ? 'takasOldu' : 'takasRed', { kim: t.kimden }); return true;
}
const ISTEYEN = ['Fırıncı Nuri', 'Aşçı Selma', 'Bakkal Rıza', 'Öğretmen Elif', 'Muhtar Kâzım', 'Değirmenci Hale'];
function siparisUret(S, rnd) {
  const acik = Object.keys(URUNLER).slice(0, Math.min(4, 2 + Math.floor(S.gun / 2))), ister = {};
  const n = 1 + (rnd() < 0.55 ? 1 : 0);
  while (Object.keys(ister).length < n) ister[acik[Math.floor(rnd() * acik.length)]] = 3 + Math.floor(rnd() * (3 + S.seviye.tarla * 3));
  const deger = Object.entries(ister).reduce((a, [u, m]) => a + m * fiyat(S, u), 0);
  S.siparisler.push({ id: S.sayac++, isteyen: ISTEYEN[Math.floor(rnd() * ISTEYEN.length)], ister, odul: Math.round(deger * (1.5 + rnd() * 0.4)), sure: 200 });
  olay(S, 'yeniSiparis');
}
export function guncelle(S, dt, rnd = Math.random) {
  S.zaman += dt; S.saat += dt / GUN;
  if (S.saat >= 1) { S.saat -= 1; S.gun++; olay(S, 'gun', { gun: S.gun }); }
  for (const kim of KISILER) {
    const k = S.kisiler[kim];
    if (k.is && (k.is.kalan -= dt) <= 0) { const is = k.is; k.is = null; bitir(S, kim, is); }
    for (const t of S.tarlalar[kim]) {
      t.islak = S.seviye.su >= 2 && t.acik ? 60 : Math.max(0, t.islak - dt);
      if (t.durum === 'ekili' && (t.buyume += dt * (t.islak > 0 ? 1 : 0.35) / URUNLER[t.urun].sure) >= 1) { t.buyume = 1; t.durum = 'olgun'; }
    }
  }
  for (const s of S.siparisler) s.sure -= dt;
  S.siparisler = S.siparisler.filter(s => s.sure > 0);
  if ((S.siparisBekle -= dt) <= 0) { if (S.siparisler.length < 3) siparisUret(S, rnd); S.siparisBekle = 35 + rnd() * 25; }
  if (S.takas && (S.takas.sure -= dt) <= 0) takasCevap(S, false);
}
/** Vadinin yeşerme oranı 0..1 */
export const yesillik = S => { let a = 0, b = 0; for (const u in YUKSELTMELER) { a += S.seviye[u]; b += YUKSELTMELER[u].bedel.length; } return a / b; };
