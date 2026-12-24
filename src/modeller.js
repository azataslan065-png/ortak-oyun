import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const paylasimliMalzeme = new THREE.MeshStandardMaterial({
  vertexColors: true,
  flatShading: true,
  roughness: 0.85,
  metalness: 0.08
});

function prng(seed = 12345) {
  let s = (Math.abs(Math.floor(seed)) || 1) % 2147483647;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function renkAyarla(geo, renkKodu) {
  const renk = new THREE.Color(renkKodu);
  const sayi = geo.attributes.position.count;
  const renkDizisi = new Float32Array(sayi * 3);
  for (let i = 0; i < sayi; i++) {
    renkDizisi[i * 3] = renk.r;
    renkDizisi[i * 3 + 1] = renk.g;
    renkDizisi[i * 3 + 2] = renk.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(renkDizisi, 3));
  return geo;
}

function kutu(w, h, d, renk, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  let g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
  renkAyarla(g, renk);
  const m = new THREE.Matrix4();
  const rot = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz));
  const pos = new THREE.Matrix4().makeTranslation(x, y, z);
  m.multiplyMatrices(pos, rot);
  g.applyMatrix4(m);
  return g;
}

function silindir(rt, rb, h, seg, renk, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  let g = new THREE.CylinderGeometry(rt, rb, h, seg).toNonIndexed();
  renkAyarla(g, renk);
  const m = new THREE.Matrix4();
  const rot = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz));
  const pos = new THREE.Matrix4().makeTranslation(x, y, z);
  m.multiplyMatrices(pos, rot);
  g.applyMatrix4(m);
  return g;
}

function koni(r, h, seg, renk, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  let g = new THREE.ConeGeometry(r, h, seg).toNonIndexed();
  renkAyarla(g, renk);
  const m = new THREE.Matrix4();
  const rot = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz));
  const pos = new THREE.Matrix4().makeTranslation(x, y, z);
  m.multiplyMatrices(pos, rot);
  g.applyMatrix4(m);
  return g;
}

function beşikCati(w, h, d, renk, x = 0, y = 0, z = 0, ry = 0) {
  const g = new THREE.BufferGeometry();
  const hw = w * 0.5;
  const hd = d * 0.5;
  const pos = [
    -hw, 0, -hd,   0, h, -hd,   hw, 0, -hd,
    hw, 0,  hd,   0, h,  hd,  -hw, 0,  hd,
    -hw, 0, -hd,  -hw, 0,  hd,   0, h,  hd,
    -hw, 0, -hd,   0, h,  hd,   0, h, -hd,
     hw, 0, -hd,   0, h, -hd,   0, h,  hd,
     hw, 0, -hd,   0, h,  hd,  hw, 0,  hd,
    -hw, 0, -hd,  hw, 0, -hd,  hw, 0,  hd,
    -hw, 0, -hd,  hw, 0,  hd, -hw, 0,  hd
  ];
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  renkAyarla(g, renk);
  const m = new THREE.Matrix4();
  const rot = new THREE.Matrix4().makeRotationY(ry);
  const tra = new THREE.Matrix4().makeTranslation(x, y, z);
  m.multiplyMatrices(tra, rot);
  g.applyMatrix4(m);
  return g;
}

function birlestirVeMesh(parcalar) {
  const temiz = parcalar.filter(Boolean);
  if (!temiz.length) return new THREE.Mesh();
  const bilesik = mergeGeometries(temiz, false);
  bilesik.computeVertexNormals();
  return new THREE.Mesh(bilesik, paylasimliMalzeme);
}

// -------------------------------------------------------------
// EV MODELİ (seviye 0..3)
// -------------------------------------------------------------
export function evModeli(seviye = 1) {
  const grup = new THREE.Group();
  const parcalar = [];

  const TAS_TEMEL = 0x6e685f;
  const KERPIÇ_KIRIK = 0x9e8d77;
  const BEYAZ_DUVAR = 0xe4ded3;
  const KIREMIT = 0xa43d25;
  const KIREMIT_KOYU = 0x7c2c1a;
  const AHSAP = 0x51351e;
  const AHSAP_PERVAZ = 0x3d2514;
  const CAM = 0x486b77;
  const KAPI = 0x422a18;

  if (seviye <= 0) {
    // Yıkık Kulübe
    parcalar.push(kutu(2.8, 0.4, 2.4, TAS_TEMEL, 0, 0.2, 0));
    parcalar.push(kutu(0.35, 1.1, 2.2, KERPIÇ_KIRIK, -1.2, 0.9, 0));
    parcalar.push(kutu(1.6, 0.9, 0.35, KERPIÇ_KIRIK, 0.2, 0.8, -1.0));
    parcalar.push(kutu(0.35, 0.6, 1.4, KERPIÇ_KIRIK, 1.2, 0.65, 0.3));
    parcalar.push(kutu(0.18, 1.8, 0.18, AHSAP, -0.6, 0.9, -0.3, 0.2, 0.1, 0.4));
    parcalar.push(kutu(0.16, 2.1, 0.16, AHSAP, 0.4, 0.8, 0.2, -0.35, 0.2, -0.1));
    parcalar.push(kutu(1.2, 0.12, 1.4, KIREMIT_KOYU, -0.4, 1.2, 0.4, 0.3, 0.2, 0.45));
    parcalar.push(kutu(0.5, 0.3, 0.4, TAS_TEMEL, 0.6, 0.15, 0.7, 0, 0.4, 0));
    parcalar.push(kutu(0.4, 0.25, 0.35, TAS_TEMEL, -0.7, 0.12, 0.9, 0.1, -0.3, 0));
  } else if (seviye === 1) {
    // 1 Katlı Köy Evi
    parcalar.push(kutu(3.6, 0.6, 3.2, TAS_TEMEL, 0, 0.3, 0));
    parcalar.push(kutu(3.4, 2.0, 3.0, BEYAZ_DUVAR, 0, 1.6, 0));
    parcalar.push(kutu(0.12, 2.0, 0.14, AHSAP, -1.68, 1.6, 1.48));
    parcalar.push(kutu(0.12, 2.0, 0.14, AHSAP, 1.68, 1.6, 1.48));
    parcalar.push(kutu(0.12, 2.0, 0.14, AHSAP, -1.68, 1.6, -1.48));
    parcalar.push(kutu(0.12, 2.0, 0.14, AHSAP, 1.68, 1.6, -1.48));
    parcalar.push(kutu(3.44, 0.12, 0.08, AHSAP, 0, 1.6, 1.51));

    // Kapı & Basamak
    parcalar.push(kutu(0.8, 0.18, 0.5, TAS_TEMEL, 0, 0.09, 1.65));
    parcalar.push(kutu(0.7, 1.5, 0.06, KAPI, 0, 1.35, 1.52));
    parcalar.push(kutu(0.82, 0.08, 0.08, AHSAP_PERVAZ, 0, 2.12, 1.54));
    parcalar.push(kutu(0.08, 1.55, 0.08, AHSAP_PERVAZ, -0.37, 1.35, 1.54));
    parcalar.push(kutu(0.08, 1.55, 0.08, AHSAP_PERVAZ, 0.37, 1.35, 1.54));

    // Pencereler
    parcalar.push(kutu(0.65, 0.75, 0.05, CAM, -1.0, 1.7, 1.52));
    parcalar.push(kutu(0.75, 0.85, 0.07, AHSAP_PERVAZ, -1.0, 1.7, 1.52));
    parcalar.push(kutu(0.65, 0.75, 0.05, CAM, 1.0, 1.7, 1.52));
    parcalar.push(kutu(0.75, 0.85, 0.07, AHSAP_PERVAZ, 1.0, 1.7, 1.52));

    // Çatı & Saçaklar
    parcalar.push(kutu(3.8, 0.16, 3.4, AHSAP, 0, 2.65, 0));
    parcalar.push(beşikCati(3.8, 1.25, 3.4, KIREMIT, 0, 2.73, 0));
    parcalar.push(kutu(0.45, 1.1, 0.45, TAS_TEMEL, 0.9, 3.4, -0.6));
    parcalar.push(kutu(0.55, 0.1, 0.55, KIREMIT_KOYU, 0.9, 3.98, -0.6));
  } else if (seviye === 2) {
    // 2 Katlı Balkonlu / Cumbalı Köy Evi
    parcalar.push(kutu(4.2, 0.8, 3.6, TAS_TEMEL, 0, 0.4, 0));
    parcalar.push(kutu(4.0, 1.8, 3.4, BEYAZ_DUVAR, 0, 1.7, 0));

    // Kat arası ahşap hatıl ve çıkma (cumba)
    parcalar.push(kutu(4.3, 0.18, 3.7, AHSAP, 0, 2.65, 0));
    parcalar.push(kutu(4.2, 1.8, 3.7, BEYAZ_DUVAR, 0, 3.6, 0.15));

    // Alt kapı & pervaz
    parcalar.push(kutu(0.8, 1.6, 0.06, KAPI, -0.8, 1.4, 1.72));
    parcalar.push(kutu(0.94, 1.7, 0.08, AHSAP_PERVAZ, -0.8, 1.42, 1.73));
    parcalar.push(kutu(0.7, 0.8, 0.05, CAM, 1.0, 1.6, 1.72));
    parcalar.push(kutu(0.82, 0.92, 0.07, AHSAP_PERVAZ, 1.0, 1.6, 1.73));

    // Üst kat cumba balkon
    parcalar.push(kutu(1.8, 0.15, 0.7, AHSAP, 0.8, 2.7, 2.05));
    parcalar.push(kutu(1.8, 0.65, 0.08, AHSAP, 0.8, 3.08, 2.38));
    parcalar.push(kutu(0.08, 0.65, 0.65, AHSAP, -0.06, 3.08, 2.06));
    parcalar.push(kutu(0.08, 0.65, 0.65, AHSAP, 1.66, 3.08, 2.06));
    parcalar.push(kutu(0.12, 0.8, 0.12, AHSAP, 0.8, 2.3, 1.95, -0.4, 0, 0));

    // Üst kat pencereleri
    parcalar.push(kutu(0.65, 0.8, 0.05, CAM, -1.1, 3.7, 2.02));
    parcalar.push(kutu(0.75, 0.92, 0.07, AHSAP_PERVAZ, -1.1, 3.7, 2.03));
    parcalar.push(kutu(0.65, 0.8, 0.05, CAM, 0.8, 3.7, 2.02));
    parcalar.push(kutu(0.75, 0.92, 0.07, AHSAP_PERVAZ, 0.8, 3.7, 2.03));

    // Kırma Çatı
    parcalar.push(kutu(4.5, 0.2, 4.0, AHSAP, 0, 4.55, 0.15));
    parcalar.push(beşikCati(4.6, 1.4, 4.1, KIREMIT, 0, 4.67, 0.15));
    parcalar.push(kutu(0.5, 1.2, 0.5, TAS_TEMEL, -1.2, 5.4, 0));
    parcalar.push(kutu(0.62, 0.1, 0.62, KIREMIT_KOYU, -1.2, 6.03, 0));
  } else {
    // Geniş Anadolu Konağı
    parcalar.push(kutu(5.2, 0.9, 4.4, TAS_TEMEL, 0, 0.45, 0));
    parcalar.push(kutu(5.0, 1.8, 4.2, BEYAZ_DUVAR, 0, 1.8, 0));

    // Geniş cumba katı
    parcalar.push(kutu(5.4, 0.22, 4.6, AHSAP, 0, 2.76, 0.1));
    parcalar.push(kutu(5.2, 1.9, 4.4, BEYAZ_DUVAR, 0, 3.78, 0.1));

    // Payandalar (Cumba destekleri)
    for (let px of [-2.0, -0.7, 0.7, 2.0]) {
      parcalar.push(kutu(0.14, 0.9, 0.14, AHSAP, px, 2.35, 2.15, -0.45, 0, 0));
      parcalar.push(kutu(0.14, 0.9, 0.14, AHSAP, px, 2.35, -2.15, 0.45, 0, 0));
    }

    // Giriş revakı & sütunlar
    parcalar.push(kutu(1.6, 0.15, 0.9, TAS_TEMEL, 0, 0.08, 2.3));
    parcalar.push(silindir(0.1, 0.12, 1.8, 8, TAS_TEMEL, -0.65, 0.95, 2.35));
    parcalar.push(silindir(0.1, 0.12, 1.8, 8, TAS_TEMEL, 0.65, 0.95, 2.35));
    parcalar.push(kutu(1.6, 0.2, 0.9, AHSAP, 0, 1.88, 2.35));
    parcalar.push(kutu(1.0, 1.6, 0.08, KAPI, 0, 1.4, 2.12));
    parcalar.push(kutu(1.15, 1.72, 0.1, AHSAP_PERVAZ, 0, 1.42, 2.13));

    // 2. Kat pencereleri sıralı
    for (let px of [-1.8, -0.6, 0.6, 1.8]) {
      parcalar.push(kutu(0.65, 0.95, 0.06, CAM, px, 3.9, 2.32));
      parcalar.push(kutu(0.77, 1.07, 0.08, AHSAP_PERVAZ, px, 3.9, 2.33));
      parcalar.push(kutu(0.65, 0.95, 0.06, CAM, px, 3.9, -2.12));
    }

    // Geniş saçak ve beşik çatı
    parcalar.push(kutu(5.6, 0.2, 4.8, AHSAP, 0, 4.78, 0.1));
    parcalar.push(beşikCati(5.8, 1.6, 4.9, KIREMIT, 0, 4.9, 0.1));

    // Çift Baca
    parcalar.push(kutu(0.55, 1.3, 0.55, TAS_TEMEL, -1.6, 5.75, 0.2));
    parcalar.push(kutu(0.68, 0.12, 0.68, KIREMIT_KOYU, -1.6, 6.42, 0.2));
    parcalar.push(kutu(0.55, 1.3, 0.55, TAS_TEMEL, 1.6, 5.75, 0.2));
    parcalar.push(kutu(0.68, 0.12, 0.68, KIREMIT_KOYU, 1.6, 6.42, 0.2));
  }

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

// -------------------------------------------------------------
// AMBAR MODELİ (seviye 0..2)
// -------------------------------------------------------------
export function ambarModeli(seviye = 0) {
  const grup = new THREE.Group();
  const parcalar = [];

  const AHSAP_GÖVDE = 0x694627;
  const AHSAP_KIRIŞ = 0x482f1a;
  const KIREMIT = 0x9b3a23;
  const TAS = 0x746e65;
  const TAHIL = 0xd2a843;
  const DEMIR = 0x36393b;

  if (seviye <= 0) {
    // Basit açık ahşap sundurma ambar
    parcalar.push(kutu(2.6, 0.2, 2.2, AHSAP_KIRIŞ, 0, 0.1, 0));
    parcalar.push(kutu(0.18, 2.0, 0.18, AHSAP_KIRIŞ, -1.15, 1.05, -0.95));
    parcalar.push(kutu(0.18, 2.0, 0.18, AHSAP_KIRIŞ, 1.15, 1.05, -0.95));
    parcalar.push(kutu(0.18, 1.6, 0.18, AHSAP_KIRIŞ, -1.15, 0.85, 0.95));
    parcalar.push(kutu(0.18, 1.6, 0.18, AHSAP_KIRIŞ, 1.15, 0.85, 0.95));

    // Yan ve arka tahtalar
    parcalar.push(kutu(2.3, 1.4, 0.06, AHSAP_GÖVDE, 0, 0.9, -0.95));
    parcalar.push(kutu(0.06, 1.2, 1.9, AHSAP_GÖVDE, -1.15, 0.8, 0));
    parcalar.push(kutu(0.06, 1.2, 1.9, AHSAP_GÖVDE, 1.15, 0.8, 0));

    // Sundurma eğik çatı
    parcalar.push(kutu(2.8, 0.12, 2.5, AHSAP_KIRIŞ, 0, 1.95, 0.05, 0.18, 0, 0));

    // Önünde sandık ve çuval
    parcalar.push(kutu(0.65, 0.45, 0.5, AHSAP_KIRIŞ, -0.4, 0.35, 0.4));
    parcalar.push(kutu(0.55, 0.1, 0.4, TAHIL, -0.4, 0.55, 0.4));
    parcalar.push(silindir(0.22, 0.26, 0.55, 7, 0xc8bc9e, 0.4, 0.38, 0.45, 0.15, 0, 0.1));
  } else if (seviye === 1) {
    // Serender / Ayaklı Anadolu Zahire Ambarı
    for (let px of [-1.1, 1.1]) {
      for (let pz of [-0.9, 0.9]) {
        parcalar.push(silindir(0.15, 0.2, 0.6, 6, TAS, px, 0.3, pz));
        parcalar.push(silindir(0.3, 0.3, 0.1, 8, TAS, px, 0.65, pz)); // Fare tablası
      }
    }
    parcalar.push(kutu(2.8, 0.2, 2.4, AHSAP_KIRIŞ, 0, 0.78, 0));
    parcalar.push(kutu(2.6, 1.6, 2.2, AHSAP_GÖVDE, 0, 1.65, 0));

    // Kapı & Merdiven basamağı
    parcalar.push(kutu(0.7, 1.2, 0.08, AHSAP_KIRIŞ, 0, 1.5, 1.12));
    parcalar.push(kutu(0.6, 0.3, 0.4, TAS, 0, 0.2, 1.35));

    // Kiremit Beşik Çatı
    parcalar.push(beşikCati(3.0, 0.9, 2.6, KIREMIT, 0, 2.5, 0));
  } else {
    // Sağlam Taş Temelli Geniş Çiftlik Ambarı
    parcalar.push(kutu(3.6, 0.8, 3.0, TAS, 0, 0.4, 0));
    parcalar.push(kutu(3.4, 1.8, 2.8, AHSAP_GÖVDE, 0, 1.7, 0));

    // Ahşap köşebentler ve takviyeler
    for (let px of [-1.7, 1.7]) {
      parcalar.push(kutu(0.18, 1.8, 0.18, AHSAP_KIRIŞ, px, 1.7, 1.4));
      parcalar.push(kutu(0.18, 1.8, 0.18, AHSAP_KIRIŞ, px, 1.7, -1.4));
    }
    parcalar.push(kutu(3.45, 0.12, 0.08, AHSAP_KIRIŞ, 0, 1.6, 1.42));

    // Çift Kanatlı Büyük Kapı
    parcalar.push(kutu(1.2, 1.4, 0.08, AHSAP_KIRIŞ, 0, 1.4, 1.43));
    parcalar.push(kutu(1.1, 0.06, 0.1, DEMIR, 0, 1.8, 1.44));
    parcalar.push(kutu(1.1, 0.06, 0.1, DEMIR, 0, 1.0, 1.44));

    // Dış Taş Rampa
    parcalar.push(kutu(1.4, 0.35, 0.8, TAS, 0, 0.2, 1.75));

    // Kiremit Çatı ve Havalandırma Şapkası
    parcalar.push(beşikCati(3.8, 1.2, 3.2, KIREMIT, 0, 2.65, 0));
    parcalar.push(kutu(0.7, 0.5, 0.7, AHSAP_KIRIŞ, 0, 3.4, 0));
    parcalar.push(beşikCati(0.9, 0.35, 0.9, KIREMIT, 0, 3.65, 0));

    // Yanında Ürün Sandıkları
    parcalar.push(kutu(0.6, 0.4, 0.5, AHSAP_KIRIŞ, 2.0, 0.22, 0.5, 0, 0.2, 0));
    parcalar.push(kutu(0.5, 0.1, 0.4, TAHIL, 2.0, 0.42, 0.5, 0, 0.2, 0));
  }

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

// -------------------------------------------------------------
// PAZAR MODELİ (Köşeli Çizgili Tenteli Tezgâh)
// -------------------------------------------------------------
export function pazarModeli() {
  const grup = new THREE.Group();
  const parcalar = [];

  const AHSAP = 0x5a3c20;
  const AHSAP_KOYU = 0x3d2714;
  const BEYAZ_TENTE = 0xf0ece1;
  const KIRMIZI_TENTE = 0xb42b2b;
  const DOMATES = 0xc92828;
  const MISIR_SARI = 0xdbac24;
  const BUGDAY = 0xcd9f40;
  const YESIL = 0x386e24;

  // Masa Kaidesi
  parcalar.push(kutu(2.4, 0.7, 1.2, AHSAP, 0, 0.38, 0));
  parcalar.push(kutu(2.55, 0.12, 1.35, AHSAP_KOYU, 0, 0.77, 0));

  // Ahşap Direkler (4 köşe)
  const dx = [-1.18, 1.18];
  for (let px of dx) {
    parcalar.push(silindir(0.06, 0.06, 1.9, 6, AHSAP_KOYU, px, 1.3, -0.6));
    parcalar.push(silindir(0.06, 0.06, 1.7, 6, AHSAP_KOYU, px, 1.2, 0.6));
  }

  // Tente Çizgileri (8 şerit, kırmızı-beyaz)
  const toplamGenislik = 2.65;
  const seritSayisi = 8;
  const seritGen = toplamGenislik / seritSayisi;
  for (let i = 0; i < seritSayisi; i++) {
    const sx = -toplamGenislik * 0.5 + (i + 0.5) * seritGen;
    const renk = i % 2 === 0 ? KIRMIZI_TENTE : BEYAZ_TENTE;
    // Tente eğimi (öne doğru hafif eğik)
    parcalar.push(kutu(seritGen * 0.96, 0.04, 1.5, renk, sx, 2.15, 0, 0.16, 0, 0));
    // Öne sarkan saçak fırfırı
    parcalar.push(kutu(seritGen * 0.96, 0.22, 0.04, renk, sx, 1.95, 0.72));
  }

  // Tezgâh Üzeri Sandıklar ve Ürünler
  // 1. Sandık: Domates
  parcalar.push(kutu(0.65, 0.25, 0.45, AHSAP_KOYU, -0.75, 0.9, 0.05));
  for (let ox of [-0.18, 0, 0.18]) {
    for (let oz of [-0.1, 0.1]) {
      parcalar.push(silindir(0.07, 0.07, 0.08, 6, DOMATES, -0.75 + ox, 1.05, 0.05 + oz));
    }
  }

  // 2. Sandık: Mısır
  parcalar.push(kutu(0.65, 0.25, 0.45, AHSAP_KOYU, 0, 0.9, 0.05));
  for (let ox of [-0.16, 0.16]) {
    parcalar.push(kutu(0.12, 0.1, 0.34, MISIR_SARI, ox, 1.05, 0.05, 0.1, 0, 0));
  }

  // 3. Sandık: Yeşillik / Ayçiçeği tohumu
  parcalar.push(kutu(0.65, 0.25, 0.45, AHSAP_KOYU, 0.75, 0.9, 0.05));
  parcalar.push(kutu(0.55, 0.1, 0.35, YESIL, 0.75, 1.04, 0.05));

  // Ön tarafta yerde çuval & yedek sandık
  parcalar.push(silindir(0.25, 0.28, 0.5, 7, BUGDAY, -0.85, 0.26, 0.85, 0.1, 0.2, 0));
  parcalar.push(kutu(0.55, 0.35, 0.4, AHSAP_KOYU, 0.8, 0.18, 0.8, 0, -0.2, 0));

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

// -------------------------------------------------------------
// KUYU MODELİ (seviye 0..2)
// -------------------------------------------------------------
export function kuyuModeli(seviye = 0) {
  const grup = new THREE.Group();
  const parcalar = [];

  const TAS_GÖVDE = 0x6d6961;
  const TAS_KOYU = 0x4f4b45;
  const SU = 0x225566;
  const AHSAP = 0x583b24;
  const HALAT = 0xb59963;
  const KIREMIT = 0xa23c24;

  // Taban / Taş Bilezik
  parcalar.push(silindir(0.85, 0.9, 0.7, 10, TAS_GÖVDE, 0, 0.35, 0));
  parcalar.push(silindir(0.65, 0.65, 0.05, 8, SU, 0, 0.58, 0));
  parcalar.push(silindir(0.92, 0.88, 0.14, 10, TAS_KOYU, 0, 0.72, 0));

  if (seviye >= 1) {
    // Ahşap Dikmeler ve Çıkrık Makarası
    parcalar.push(kutu(0.12, 1.5, 0.12, AHSAP, -0.7, 1.25, 0));
    parcalar.push(kutu(0.12, 1.5, 0.12, AHSAP, 0.7, 1.25, 0));
    parcalar.push(kutu(1.45, 0.1, 0.1, AHSAP, 0, 1.9, 0));

    // Makara silindiri & ip
    parcalar.push(silindir(0.1, 0.1, 0.6, 8, HALAT, 0, 1.6, 0, 0, 0, Math.PI / 2));
    parcalar.push(kutu(0.04, 0.75, 0.04, HALAT, 0.12, 1.18, 0));

    // Kova
    parcalar.push(silindir(0.16, 0.12, 0.28, 7, AHSAP, 0.12, 0.8, 0));
    // Çıkrık kolu
    parcalar.push(kutu(0.2, 0.05, 0.05, TAS_KOYU, 0.78, 1.6, 0));
    parcalar.push(kutu(0.05, 0.25, 0.05, TAS_KOYU, 0.88, 1.5, 0));
  }

  if (seviye >= 2) {
    // Kiremit Sundurma Çatısı & Taş Yalak
    parcalar.push(beşikCati(1.8, 0.55, 1.4, KIREMIT, 0, 2.05, 0));
    // Taş Su Yalağı (Yanında)
    parcalar.push(kutu(0.6, 0.35, 1.1, TAS_KOYU, 1.15, 0.18, 0));
    parcalar.push(kutu(0.48, 0.08, 0.95, SU, 1.15, 0.32, 0));
  }

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

// -------------------------------------------------------------
// DEĞİRMEN MODELİ (seviye 1..2)
// -------------------------------------------------------------
export function degirmenModeli(seviye = 1) {
  const grup = new THREE.Group();
  const govdeParcalari = [];
  const kanatParcalari = [];

  const TAS_GÖVDE = 0xd5cebe;
  const TAS_TEMEL = 0x6e685f;
  const AHSAP = 0x4d331d;
  const CATI_AHSAP = 0x6d4422;
  const KANAT_ISKELET = 0x3d2514;
  const KANAT_BEZ = 0xe7e2d3;
  const DEMIR = 0x2b2d2f;

  if (seviye === 1) {
    // 1 Kat Taş Taban + Koni Gövde
    govdeParcalari.push(silindir(1.7, 2.0, 1.0, 10, TAS_TEMEL, 0, 0.5, 0));
    govdeParcalari.push(silindir(1.2, 1.7, 3.6, 10, TAS_GÖVDE, 0, 2.8, 0));
    govdeParcalari.push(koni(1.45, 1.4, 10, CATI_AHSAP, 0, 5.3, 0));

    // Giriş Kapısı & Pencereler
    govdeParcalari.push(kutu(0.7, 1.4, 0.1, AHSAP, 0, 0.8, 1.85, -0.15, 0, 0));
    govdeParcalari.push(kutu(0.5, 0.6, 0.1, AHSAP, 0, 3.0, 1.45, -0.15, 0, 0));

    // Kanat Mili Çıkıntısı (+z yönünde)
    govdeParcalari.push(silindir(0.18, 0.18, 0.8, 8, DEMIR, 0, 4.4, 1.25, Math.PI / 2, 0, 0));
  } else {
    // 2 Katlı Güçlü Taş Değirmen + Çevre Balkonu
    govdeParcalari.push(silindir(1.9, 2.2, 1.4, 10, TAS_TEMEL, 0, 0.7, 0));
    govdeParcalari.push(silindir(1.3, 1.85, 4.2, 10, TAS_GÖVDE, 0, 3.5, 0));

    // Seyir / Ayar Balkonu
    govdeParcalari.push(silindir(1.9, 1.9, 0.15, 12, AHSAP, 0, 3.0, 0));
    govdeParcalari.push(silindir(1.9, 1.9, 0.55, 12, AHSAP, 0, 3.3, 0, 0, 0, 0)); // Korkuluk
    govdeParcalari.push(silindir(1.85, 1.85, 0.6, 12, 0x000000, 0, 3.3, 0)); // İç oyuk

    // Çatı Koniği
    govdeParcalari.push(koni(1.55, 1.6, 10, CATI_AHSAP, 0, 6.4, 0));

    // Giriş Kapısı ve Üst Kapı
    govdeParcalari.push(kutu(0.8, 1.5, 0.12, AHSAP, 0, 0.8, 2.05, -0.15, 0, 0));
    govdeParcalari.push(kutu(0.6, 1.2, 0.1, AHSAP, 0, 3.7, 1.55, -0.15, 0, 0));

    // Kanat Mili
    govdeParcalari.push(silindir(0.22, 0.22, 0.9, 8, DEMIR, 0, 5.3, 1.35, Math.PI / 2, 0, 0));
  }

  // 4 Kanat Geometrisi (Merkezi mil etrafında, Z ekseninde döner)
  const milY = seviye === 1 ? 4.4 : 5.3;
  const milZ = seviye === 1 ? 1.65 : 1.78;
  const kanatBoyu = seviye === 1 ? 2.4 : 2.9;

  for (let i = 0; i < 4; i++) {
    const aci = (i * Math.PI) / 2;
    const cos = Math.cos(aci);
    const sin = Math.sin(aci);
    const kx = cos * (kanatBoyu * 0.5 + 0.2);
    const ky = sin * (kanatBoyu * 0.5 + 0.2);

    // Ahşap Kol
    kanatParcalari.push(kutu(kanatBoyu, 0.1, 0.08, KANAT_ISKELET, kx, ky, 0, 0, 0, aci));

    // Yelken Kumaşı (Açılı ve kafesli)
    const bezX = cos * (kanatBoyu * 0.5 + 0.3) - sin * 0.25;
    const bezY = sin * (kanatBoyu * 0.5 + 0.3) + cos * 0.25;
    kanatParcalari.push(kutu(kanatBoyu * 0.85, 0.45, 0.03, KANAT_BEZ, bezX, bezY, 0.02, 0, 0, aci));
  }
  // Göbek kapağı
  kanatParcalari.push(silindir(0.3, 0.3, 0.15, 8, DEMIR, 0, 0, 0.06, Math.PI / 2, 0, 0));

  const kanatMesh = birlestirVeMesh(kanatParcalari);
  const kanatGrubu = new THREE.Group();
  kanatGrubu.position.set(0, milY, milZ);
  kanatGrubu.add(kanatMesh);

  grup.userData.kanat = kanatGrubu;
  grup.add(birlestirVeMesh(govdeParcalari));
  grup.add(kanatGrubu);

  return grup;
}

// -------------------------------------------------------------
// DOĞA MODELLERİ: AĞAÇ, KAYA, ÇALI, ÇİT
// -------------------------------------------------------------
export function agacModeli(tur = 0, tohum = 101) {
  const grup = new THREE.Group();
  const parcalar = [];
  const rnd = prng(tohum);

  const GOVDE_RENK = 0x53381e;

  if (tur === 0) {
    // Anadolu Meşesi / Dut (Geniş Taçlı)
    const h = 3.6 + rnd() * 0.8;
    parcalar.push(silindir(0.24, 0.42, h * 0.65, 7, GOVDE_RENK, 0, h * 0.32, 0, (rnd() - 0.5) * 0.1, 0, (rnd() - 0.5) * 0.1));

    // Yaprak Kümeleri
    const yaprakRenkleri = [0x3e5e24, 0x496e2b, 0x334d1e];
    const kumeSayisi = 5;
    for (let i = 0; i < kumeSayisi; i++) {
      const yr = yaprakRenkleri[i % yaprakRenkleri.length];
      const aci = (i / kumeSayisi) * Math.PI * 2 + rnd() * 0.5;
      const r = 0.7 + rnd() * 0.5;
      const kx = Math.cos(aci) * r;
      const kz = Math.sin(aci) * r;
      const ky = h * 0.55 + rnd() * 0.9;
      const b = 0.9 + rnd() * 0.4;
      parcalar.push(silindir(b * 0.8, b, b * 0.9, 7, yr, kx, ky, kz, (rnd() - 0.5) * 0.3, rnd() * 3, (rnd() - 0.5) * 0.3));
    }
    // Tepe kümesi
    parcalar.push(silindir(0.7, 1.1, 1.1, 7, yaprakRenkleri[0], 0, h + 0.3, 0));
  } else if (tur === 1) {
    // Köy Kavağı / Servi (İnce Uzun)
    const h = 4.8 + rnd() * 0.9;
    parcalar.push(silindir(0.18, 0.32, h * 0.4, 7, GOVDE_RENK, 0, h * 0.2, 0));

    const kavakRenkleri = [0x506d2c, 0x5b7c32, 0x435c24];
    const katSayisi = 4;
    for (let k = 0; k < katSayisi; k++) {
      const ky = h * 0.35 + k * 0.85;
      const cap = 0.95 - k * 0.16 + (rnd() - 0.5) * 0.1;
      const yr = kavakRenkleri[k % kavakRenkleri.length];
      parcalar.push(koni(cap, 1.5, 7, yr, (rnd() - 0.5) * 0.1, ky, (rnd() - 0.5) * 0.1));
    }
  } else {
    // Meyve Ağacı (Elma / Armut - meyve benekli)
    const h = 3.2 + rnd() * 0.5;
    parcalar.push(silindir(0.2, 0.35, h * 0.55, 6, GOVDE_RENK, 0, h * 0.27, 0, 0.1, 0, -0.08));

    const MEYVE_RENK = 0xbd2a2a;
    const YAPRAK = 0x476a27;
    // Ana yaprak katmanı
    parcalar.push(silindir(1.2, 1.4, 1.1, 7, YAPRAK, 0, h * 0.75, 0));
    parcalar.push(silindir(0.7, 1.2, 0.9, 7, YAPRAK, 0, h * 0.98, 0));

    // Kırmızı Meyveler
    for (let m = 0; m < 8; m++) {
      const ma = (m / 8) * Math.PI * 2 + rnd() * 0.4;
      const mr = 1.15 + (rnd() - 0.5) * 0.2;
      const mx = Math.cos(ma) * mr;
      const mz = Math.sin(ma) * mr;
      const my = h * 0.65 + rnd() * 0.7;
      parcalar.push(silindir(0.08, 0.08, 0.08, 5, MEYVE_RENK, mx, my, mz));
    }
  }

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

export function kayaModeli(tohum = 202) {
  const grup = new THREE.Group();
  const parcalar = [];
  const rnd = prng(tohum);

  const KAYA_RENK = 0x767065;
  const KAYA_GOLGE = 0x5e584f;

  const b1 = 0.8 + rnd() * 0.4;
  parcalar.push(silindir(b1 * 0.65, b1, 0.7, 6, KAYA_RENK, 0, 0.3, 0, (rnd() - 0.5) * 0.3, rnd() * 4, (rnd() - 0.5) * 0.3));

  const b2 = b1 * 0.6;
  const aci = rnd() * Math.PI * 2;
  parcalar.push(silindir(b2 * 0.5, b2, 0.5, 5, KAYA_GOLGE, Math.cos(aci) * 0.4, 0.22, Math.sin(aci) * 0.4, 0.3, rnd() * 3, -0.2));

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

export function caliModeli(tohum = 303) {
  const grup = new THREE.Group();
  const parcalar = [];
  const rnd = prng(tohum);

  const CALI_YESIL1 = 0x4e6b29;
  const CALI_YESIL2 = 0x3d5420;

  const parcaSayisi = 3 + Math.floor(rnd() * 3);
  for (let i = 0; i < parcaSayisi; i++) {
    const r = 0.28 + rnd() * 0.2;
    const h = 0.35 + rnd() * 0.3;
    const ox = (rnd() - 0.5) * 0.5;
    const oz = (rnd() - 0.5) * 0.5;
    const col = i % 2 === 0 ? CALI_YESIL1 : CALI_YESIL2;
    parcalar.push(silindir(r * 0.7, r, h, 6, col, ox, h * 0.5, oz, (rnd() - 0.5) * 0.2, rnd() * 3, (rnd() - 0.5) * 0.2));
  }

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

export function citModeli(uzunluk = 2.0) {
  const grup = new THREE.Group();
  const parcalar = [];

  const AHSAP = 0x5a3e26;
  const AHSAP_ESKI = 0x452e1a;

  const direkAdet = Math.max(2, Math.round(uzunluk / 1.0) + 1);
  const adim = uzunluk / (direkAdet - 1);
  const baslangicX = -uzunluk * 0.5;

  // Dikey Kazıklar
  for (let i = 0; i < direkAdet; i++) {
    const px = baslangicX + i * adim;
    parcalar.push(silindir(0.06, 0.08, 0.95, 6, AHSAP_ESKI, px, 0.47, 0));
    parcalar.push(koni(0.06, 0.12, 6, AHSAP_ESKI, px, 0.98, 0)); // Sivri uç
  }

  // Yatay Çıtalar
  parcalar.push(kutu(uzunluk + 0.1, 0.08, 0.05, AHSAP, 0, 0.65, 0.03));
  parcalar.push(kutu(uzunluk + 0.1, 0.08, 0.05, AHSAP, 0, 0.32, 0.03));

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

// -------------------------------------------------------------
// EKİN GEOMETRİSİ (Tek BufferGeometry - <= 350 Üçgen)
// -------------------------------------------------------------
export function ekinGeometrisi(urun = 'bugday', evre = 3) {
  const parcalar = [];

  // Renk Paleti
  const YESIL_FILIZ = 0x58822a;
  const YESIL_ORTA = 0x416d22;
  const BUGDAY_SARI = 0xd9b33a;
  const BUGDAY_ALTIN = 0xebc953;
  const DOMATES_KIRMIZI = 0xd12424;
  const MISIR_SARI = 0xebb928;
  const MISIR_PUSKUL = 0x774b20;
  const AYCICEK_SARI = 0xf5be18;
  const AYCICEK_GOBEK = 0x3d230e;

  // Izgara yerleşim noktaları (1.4 x 1.4 kare içinde)
  const noktalar = [
    [-0.35, -0.35], [0.35, -0.35],
    [0.0, 0.0],
    [-0.35, 0.35], [0.35, 0.35]
  ];

  if (evre === 0) {
    // Minik Filizler (Çok düşük poli)
    for (let i = 0; i < 5; i++) {
      const [nx, nz] = noktalar[i];
      parcalar.push(kutu(0.04, 0.18, 0.04, YESIL_FILIZ, nx, 0.09, nz));
      parcalar.push(kutu(0.12, 0.03, 0.05, YESIL_FILIZ, nx, 0.17, nz, 0, i * 0.8, 0.4));
    }
  } else if (evre === 1) {
    // Büyüyen Fide
    for (let i = 0; i < 5; i++) {
      const [nx, nz] = noktalar[i];
      parcalar.push(silindir(0.03, 0.04, 0.38, 5, YESIL_ORTA, nx, 0.19, nz));
      parcalar.push(kutu(0.24, 0.04, 0.08, YESIL_FILIZ, nx, 0.3, nz, 0.2, i * 1.1, -0.3));
    }
  } else if (evre === 2) {
    // Çiçek / Koçan Başlangıcı
    if (urun === 'bugday') {
      for (let i = 0; i < 5; i++) {
        const [nx, nz] = noktalar[i];
        parcalar.push(silindir(0.025, 0.035, 0.65, 4, 0x8a9234, nx, 0.32, nz));
        parcalar.push(silindir(0.04, 0.04, 0.22, 5, 0xbab143, nx, 0.65, nz, 0.1, 0, 0));
      }
    } else if (urun === 'domates') {
      for (let i = 0; i < 4; i++) {
        const [nx, nz] = noktalar[i];
        parcalar.push(silindir(0.18, 0.24, 0.48, 5, YESIL_ORTA, nx, 0.24, nz));
        parcalar.push(silindir(0.05, 0.05, 0.05, 4, 0xd0d43a, nx + 0.1, 0.45, nz)); // Sarı çiçek
      }
    } else if (urun === 'misir') {
      for (let i = 0; i < 4; i++) {
        const [nx, nz] = noktalar[i];
        parcalar.push(silindir(0.04, 0.06, 0.85, 5, YESIL_ORTA, nx, 0.42, nz));
        parcalar.push(kutu(0.42, 0.04, 0.1, YESIL_FILIZ, nx, 0.55, nz, 0.3, i * 1.2, 0.2));
      }
    } else {
      // Ayçiçeği tomurcuk
      for (let i = 0; i < 4; i++) {
        const [nx, nz] = noktalar[i];
        parcalar.push(silindir(0.05, 0.07, 0.8, 5, YESIL_ORTA, nx, 0.4, nz));
        parcalar.push(silindir(0.12, 0.12, 0.08, 6, YESIL_FILIZ, nx, 0.82, nz, 0.3, 0, 0));
      }
    }
  } else {
    // Evre 3: Tam Hasat Zamanı - Belirgin ve Zengin
    if (urun === 'bugday') {
      // Altın Sarısı Başaklar (5 küme, her kümede eğik başaklar)
      for (let i = 0; i < 5; i++) {
        const [nx, nz] = noktalar[i];
        parcalar.push(silindir(0.025, 0.04, 0.75, 4, BUGDAY_SARI, nx, 0.37, nz));
        // Eğik olgun altın başak
        parcalar.push(silindir(0.055, 0.04, 0.3, 5, BUGDAY_ALTIN, nx + 0.06, 0.82, nz, 0.25, i * 0.9, 0.3));
        parcalar.push(silindir(0.05, 0.035, 0.26, 5, BUGDAY_ALTIN, nx - 0.05, 0.78, nz, -0.2, i * 0.9, -0.25));
      }
    } else if (urun === 'domates') {
      // Yeşil Çalı Gövdesi ve İri Kırmızı Domatesler
      for (let i = 0; i < 4; i++) {
        const [nx, nz] = noktalar[i];
        parcalar.push(silindir(0.24, 0.3, 0.55, 6, YESIL_ORTA, nx, 0.28, nz));
        // Kırmızı meyveler
        parcalar.push(silindir(0.085, 0.085, 0.1, 5, DOMATES_KIRMIZI, nx + 0.16, 0.28, nz + 0.12));
        parcalar.push(silindir(0.09, 0.09, 0.11, 5, DOMATES_KIRMIZI, nx - 0.14, 0.38, nz - 0.1));
        parcalar.push(silindir(0.08, 0.08, 0.09, 5, DOMATES_KIRMIZI, nx + 0.05, 0.48, nz - 0.15));
      }
    } else if (urun === 'misir') {
      // Boylu Yeşil Gövde, Sarı Koçanlar ve Kahverengi Püsküller
      for (let i = 0; i < 4; i++) {
        const [nx, nz] = noktalar[i];
        // Ana sap
        parcalar.push(silindir(0.05, 0.08, 1.25, 5, YESIL_ORTA, nx, 0.62, nz));
        // Geniş yapraklar
        parcalar.push(kutu(0.55, 0.04, 0.12, YESIL_FILIZ, nx, 0.65, nz, 0.35, i * 1.5, -0.25));
        parcalar.push(kutu(0.55, 0.04, 0.12, YESIL_FILIZ, nx, 0.9, nz, -0.3, i * 1.5 + 1.2, 0.25));
        // Sarı Mısır Koçanı
        parcalar.push(silindir(0.07, 0.08, 0.28, 5, MISIR_SARI, nx + 0.1, 0.72, nz + 0.06, 0.35, 0, 0.2));
        // Püskül
        parcalar.push(koni(0.06, 0.14, 4, MISIR_PUSKUL, nx + 0.15, 0.88, nz + 0.09, 0.35, 0, 0.2));
      }
    } else {
      // Ayçiçeği: İri Sarı Taç ve Kahverengi Çekirdek Göbeği
      for (let i = 0; i < 4; i++) {
        const [nx, nz] = noktalar[i];
        // Kalın sap
        parcalar.push(silindir(0.06, 0.09, 1.2, 5, YESIL_ORTA, nx, 0.6, nz));
        // Yapraklar
        parcalar.push(kutu(0.4, 0.04, 0.16, YESIL_FILIZ, nx, 0.6, nz, 0.2, i * 1.3, -0.3));
        // Büyük Sarı Çiçek Tacı
        parcalar.push(silindir(0.28, 0.28, 0.06, 8, AYCICEK_SARI, nx, 1.22, nz + 0.08, 0.4, 0, 0));
        // Koyu Kahverengi Çekirdek Tablası
        parcalar.push(silindir(0.18, 0.18, 0.07, 7, AYCICEK_GOBEK, nx, 1.23, nz + 0.1, 0.4, 0, 0));
      }
    }
  }

  const temiz = parcalar.filter(Boolean);
  const geo = mergeGeometries(temiz, false);
  geo.computeVertexNormals();
  return geo;
}
