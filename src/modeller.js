import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const paylasimliMalzeme = new THREE.MeshStandardMaterial({
  vertexColors: true,
  flatShading: true,
  roughness: 0.75,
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

function hazirlaGeo(rawGeo, renk, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  let g = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo;
  if (g.attributes.uv) delete g.attributes.uv;
  if (g.attributes.uv1) delete g.attributes.uv1;
  if (g.attributes.tangent) delete g.attributes.tangent;

  renkAyarla(g, renk);

  if (x !== 0 || y !== 0 || z !== 0 || rx !== 0 || ry !== 0 || rz !== 0) {
    const m = new THREE.Matrix4();
    const rot = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz));
    const pos = new THREE.Matrix4().makeTranslation(x, y, z);
    m.multiplyMatrices(pos, rot);
    g.applyMatrix4(m);
  }
  return g;
}

function kutu(w, h, d, renk, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  return hazirlaGeo(new THREE.BoxGeometry(w, h, d), renk, x, y, z, rx, ry, rz);
}

function silindir(rt, rb, h, seg, renk, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  return hazirlaGeo(new THREE.CylinderGeometry(rt, rb, h, seg), renk, x, y, z, rx, ry, rz);
}

function koni(r, h, seg, renk, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  return hazirlaGeo(new THREE.ConeGeometry(r, h, seg), renk, x, y, z, rx, ry, rz);
}

function ikosa(r, det, renk, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  return hazirlaGeo(new THREE.IcosahedronGeometry(r, det), renk, x, y, z, rx, ry, rz);
}

function besikCati(w, h, d, renk, x = 0, y = 0, z = 0, ry = 0) {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const pos = [
    // Ön üçgen (+z)
    -hw, 0, hd,   hw, 0, hd,   0, h, hd,
    // Arka üçgen (-z)
    hw, 0, -hd,  -hw, 0, -hd,  0, h, -hd,
    // Sağ çatı eğimi (+x)
    hw, 0, hd,   hw, 0, -hd,   0, h, -hd,
    hw, 0, hd,   0, h, -hd,    0, h, hd,
    // Sol çatı eğimi (-x)
    -hw, 0, -hd, -hw, 0, hd,   0, h, hd,
    -hw, 0, -hd,  0, h, hd,    0, h, -hd,
    // Taban kapaması
    -hw, 0, -hd,  hw, 0, -hd,  hw, 0, hd,
    -hw, 0, -hd,  hw, 0, hd,  -hw, 0, hd
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return hazirlaGeo(g, renk, x, y, z, 0, ry, 0);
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

  // Sıcak ve Canlı Renk Paleti (45 derece bakış açısına uygun)
  const TAS_TEMEL = 0x888279;
  const KERPIÇ_DUVAR = 0xd9cbb7;
  const BEYAZ_DUVAR = 0xede7dc;
  const KIREMIT = 0xc84c2b;
  const KIREMIT_KOYU = 0x9b3218;
  const AHSAP = 0x9a6a3c;
  const AHSAP_KOYU = 0x6e4a27;
  const AHSAP_PERVAZ = 0x5c3818;
  const CAM = 0x5b8da4;
  const KAPI = 0x6a4220;

  if (seviye <= 0) {
    // Yıkık ama okunaklı kulübe (Yarıçap ~2.0 m)
    parcalar.push(kutu(3.2, 0.3, 2.6, TAS_TEMEL, 0, 0.15, 0));
    // Dikmeler ve yarım duvarlar
    parcalar.push(kutu(0.2, 2.1, 0.2, AHSAP_KOYU, -1.4, 1.1, 1.1));
    parcalar.push(kutu(0.2, 2.1, 0.2, AHSAP_KOYU, 1.4, 1.1, -1.1));
    parcalar.push(kutu(0.2, 1.8, 0.2, AHSAP_KOYU, -1.4, 0.95, -1.1, 0.1, 0, 0.15));
    parcalar.push(kutu(0.25, 1.3, 2.2, KERPIÇ_DUVAR, -1.35, 0.8, 0));
    parcalar.push(kutu(2.0, 1.1, 0.25, KERPIÇ_DUVAR, 0.2, 0.7, -1.15));
    // Yıkık çatı kirişleri ve dökülmüş kiremitler
    parcalar.push(kutu(0.14, 2.6, 0.14, AHSAP, -0.4, 1.9, 0, 0.2, 0.1, 0.5));
    parcalar.push(kutu(1.6, 0.1, 1.8, KIREMIT, -0.5, 1.85, 0.2, 0.25, 0.15, 0.35));
    parcalar.push(kutu(0.6, 0.3, 0.5, TAS_TEMEL, 0.8, 0.15, 0.8, 0, 0.4, 0));
    parcalar.push(kutu(0.5, 0.12, 0.4, KIREMIT_KOYU, -0.7, 0.12, 1.0, 0.1, -0.3, 0));
  } else if (seviye === 1) {
    // 1 Katlı Köy Evi (Yarıçap ~2.7 m)
    parcalar.push(kutu(4.2, 0.5, 3.6, TAS_TEMEL, 0, 0.25, 0));
    parcalar.push(kutu(4.0, 2.2, 3.4, BEYAZ_DUVAR, 0, 1.6, 0));

    // Ahşap köşebentler ve saçak silmesi
    parcalar.push(kutu(0.14, 2.2, 0.14, AHSAP_KOYU, -1.98, 1.6, 1.68));
    parcalar.push(kutu(0.14, 2.2, 0.14, AHSAP_KOYU, 1.98, 1.6, 1.68));
    parcalar.push(kutu(0.14, 2.2, 0.14, AHSAP_KOYU, -1.98, 1.6, -1.68));
    parcalar.push(kutu(0.14, 2.2, 0.14, AHSAP_KOYU, 1.98, 1.6, -1.68));
    parcalar.push(kutu(4.1, 0.14, 0.1, AHSAP, 0, 1.6, 1.71));

    // Kapı (En az 2m yükseklik) & Basamak
    parcalar.push(kutu(1.1, 0.2, 0.6, TAS_TEMEL, 0, 0.1, 1.85));
    parcalar.push(kutu(0.9, 2.05, 0.08, KAPI, 0, 1.25, 1.71));
    parcalar.push(kutu(1.06, 0.1, 0.1, AHSAP_PERVAZ, 0, 2.3, 1.73));
    parcalar.push(kutu(0.1, 2.1, 0.1, AHSAP_PERVAZ, -0.48, 1.25, 1.73));
    parcalar.push(kutu(0.1, 2.1, 0.1, AHSAP_PERVAZ, 0.48, 1.25, 1.73));

    // Pencereler
    parcalar.push(kutu(0.75, 0.9, 0.06, CAM, -1.2, 1.75, 1.71));
    parcalar.push(kutu(0.87, 1.02, 0.08, AHSAP_PERVAZ, -1.2, 1.75, 1.72));
    parcalar.push(kutu(0.75, 0.9, 0.06, CAM, 1.2, 1.75, 1.71));
    parcalar.push(kutu(0.87, 1.02, 0.08, AHSAP_PERVAZ, 1.2, 1.75, 1.72));

    // Geniş Saçaklı Beşik Çatı
    parcalar.push(kutu(4.4, 0.18, 3.8, AHSAP, 0, 2.75, 0));
    parcalar.push(besikCati(4.4, 1.45, 3.8, KIREMIT, 0, 2.84, 0));
    parcalar.push(kutu(0.5, 1.2, 0.5, TAS_TEMEL, 1.1, 3.6, -0.7));
    parcalar.push(kutu(0.62, 0.12, 0.62, KIREMIT_KOYU, 1.1, 4.22, -0.7));
  } else if (seviye === 2) {
    // 2 Katlı Balkonlu / Cumbalı Köy Evi (Yarıçap ~3.1 m)
    parcalar.push(kutu(4.6, 0.6, 4.0, TAS_TEMEL, 0, 0.3, 0));
    parcalar.push(kutu(4.4, 2.0, 3.8, BEYAZ_DUVAR, 0, 1.6, 0));

    // Kat arası ahşap çıkma (cumba)
    parcalar.push(kutu(4.7, 0.2, 4.1, AHSAP, 0, 2.65, 0));
    parcalar.push(kutu(4.6, 2.0, 4.1, BEYAZ_DUVAR, 0, 3.75, 0.15));

    // Giriş kapısı
    parcalar.push(kutu(0.95, 2.05, 0.08, KAPI, -1.0, 1.3, 1.92));
    parcalar.push(kutu(1.1, 2.15, 0.1, AHSAP_PERVAZ, -1.0, 1.32, 1.93));
    parcalar.push(kutu(0.8, 0.9, 0.06, CAM, 1.1, 1.7, 1.92));
    parcalar.push(kutu(0.92, 1.02, 0.08, AHSAP_PERVAZ, 1.1, 1.7, 1.93));

    // Üst kat ahşap balkon / cumba destekleri
    parcalar.push(kutu(2.0, 0.16, 0.8, AHSAP, 0.9, 2.7, 2.25));
    parcalar.push(kutu(2.0, 0.75, 0.08, AHSAP_KOYU, 0.9, 3.15, 2.63));
    parcalar.push(kutu(0.08, 0.75, 0.75, AHSAP_KOYU, -0.06, 3.15, 2.26));
    parcalar.push(kutu(0.08, 0.75, 0.75, AHSAP_KOYU, 1.86, 3.15, 2.26));
    parcalar.push(kutu(0.14, 0.9, 0.14, AHSAP_KOYU, 0.9, 2.3, 2.15, -0.4, 0, 0));

    // Üst kat pencereleri
    parcalar.push(kutu(0.75, 0.9, 0.06, CAM, -1.2, 3.9, 2.22));
    parcalar.push(kutu(0.87, 1.02, 0.08, AHSAP_PERVAZ, -1.2, 3.9, 2.23));
    parcalar.push(kutu(0.75, 0.9, 0.06, CAM, 0.9, 3.9, 2.22));
    parcalar.push(kutu(0.87, 1.02, 0.08, AHSAP_PERVAZ, 0.9, 3.9, 2.23));

    // Kırma Çatı
    parcalar.push(kutu(4.9, 0.22, 4.4, AHSAP, 0, 4.8, 0.15));
    parcalar.push(besikCati(5.0, 1.6, 4.5, KIREMIT, 0, 4.92, 0.15));
    parcalar.push(kutu(0.55, 1.3, 0.55, TAS_TEMEL, -1.3, 5.7, 0.1));
    parcalar.push(kutu(0.68, 0.12, 0.68, KIREMIT_KOYU, -1.3, 6.37, 0.1));
  } else {
    // Geniş Anadolu Konağı (Yarıçap ~3.3 m <= 3.4 limit)
    parcalar.push(kutu(5.0, 0.7, 4.2, TAS_TEMEL, 0, 0.35, 0));
    parcalar.push(kutu(4.8, 2.1, 4.0, BEYAZ_DUVAR, 0, 1.75, 0));

    // Ahşap cumba katı
    parcalar.push(kutu(5.2, 0.22, 4.4, AHSAP, 0, 2.85, 0.1));
    parcalar.push(kutu(5.0, 2.1, 4.2, BEYAZ_DUVAR, 0, 3.95, 0.1));

    // Payandalar (Cumba ahşap destekleri)
    for (let px of [-1.9, -0.6, 0.6, 1.9]) {
      parcalar.push(kutu(0.14, 1.0, 0.14, AHSAP_KOYU, px, 2.4, 2.05, -0.45, 0, 0));
    }

    // Giriş revakı & Sütunlar
    parcalar.push(kutu(1.8, 0.18, 1.0, TAS_TEMEL, 0, 0.09, 2.3));
    parcalar.push(silindir(0.11, 0.13, 2.1, 8, TAS_TEMEL, -0.75, 1.15, 2.4));
    parcalar.push(silindir(0.11, 0.13, 2.1, 8, TAS_TEMEL, 0.75, 1.15, 2.4));
    parcalar.push(kutu(1.8, 0.2, 1.0, AHSAP, 0, 2.25, 2.4));
    parcalar.push(kutu(1.1, 2.1, 0.08, KAPI, 0, 1.35, 2.02));
    parcalar.push(kutu(1.26, 2.22, 0.1, AHSAP_PERVAZ, 0, 1.36, 2.03));

    // 2. Kat pencereleri
    for (let px of [-1.7, -0.6, 0.6, 1.7]) {
      parcalar.push(kutu(0.7, 1.0, 0.06, CAM, px, 4.1, 2.22));
      parcalar.push(kutu(0.82, 1.12, 0.08, AHSAP_PERVAZ, px, 4.1, 2.23));
    }

    // Saçak ve Çatı
    parcalar.push(kutu(5.4, 0.22, 4.6, AHSAP, 0, 5.05, 0.1));
    parcalar.push(besikCati(5.5, 1.75, 4.7, KIREMIT, 0, 5.17, 0.1));

    // Çift Baca
    parcalar.push(kutu(0.55, 1.4, 0.55, TAS_TEMEL, -1.5, 6.1, 0.2));
    parcalar.push(kutu(0.68, 0.12, 0.68, KIREMIT_KOYU, -1.5, 6.82, 0.2));
    parcalar.push(kutu(0.55, 1.4, 0.55, TAS_TEMEL, 1.5, 6.1, 0.2));
    parcalar.push(kutu(0.68, 0.12, 0.68, KIREMIT_KOYU, 1.5, 6.82, 0.2));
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

  const AHSAP = 0x9a6a3c;
  const AHSAP_KOYU = 0x6e4a27;
  const KIREMIT = 0xc84c2b;
  const TAS = 0x888279;
  const TAHIL = 0xebc953;
  const CHUVAL = 0xd5c6a3;
  const DEMIR = 0x484b4d;

  if (seviye <= 0) {
    // Açık Ahşap Sundurma Ambar (Yarıçap ~2.0 m <= 2.5)
    parcalar.push(kutu(3.2, 0.25, 2.6, AHSAP_KOYU, 0, 0.12, 0));
    parcalar.push(kutu(0.2, 2.2, 0.2, AHSAP_KOYU, -1.4, 1.2, -1.1));
    parcalar.push(kutu(0.2, 2.2, 0.2, AHSAP_KOYU, 1.4, 1.2, -1.1));
    parcalar.push(kutu(0.2, 1.8, 0.2, AHSAP_KOYU, -1.4, 1.0, 1.1));
    parcalar.push(kutu(0.2, 1.8, 0.2, AHSAP_KOYU, 1.4, 1.0, 1.1));

    // Yan ve arka ahşap kaplama
    parcalar.push(kutu(2.8, 1.6, 0.08, AHSAP, 0, 1.0, -1.1));
    parcalar.push(kutu(0.08, 1.5, 2.2, AHSAP, -1.4, 0.95, 0));
    parcalar.push(kutu(0.08, 1.5, 2.2, AHSAP, 1.4, 0.95, 0));

    // Sundurma Çatı
    parcalar.push(kutu(3.4, 0.14, 2.9, AHSAP_KOYU, 0, 2.15, 0.05, 0.15, 0, 0));

    // Tahıl Sandıkları ve Çuvallar
    parcalar.push(kutu(0.8, 0.55, 0.6, AHSAP_KOYU, -0.6, 0.4, 0.3));
    parcalar.push(kutu(0.7, 0.12, 0.5, TAHIL, -0.6, 0.7, 0.3));
    parcalar.push(silindir(0.28, 0.32, 0.65, 8, CHUVAL, 0.6, 0.45, 0.4, 0.15, 0, 0.1));
  } else if (seviye === 1) {
    // Serender / Ayaklı Anadolu Zahire Ambarı (Yarıçap ~2.2 m)
    for (let px of [-1.3, 1.3]) {
      for (let pz of [-1.0, 1.0]) {
        parcalar.push(silindir(0.18, 0.24, 0.7, 8, TAS, px, 0.35, pz));
        parcalar.push(silindir(0.38, 0.38, 0.12, 8, TAS, px, 0.76, pz)); // Fare koruma tablası
      }
    }
    parcalar.push(kutu(3.2, 0.25, 2.6, AHSAP_KOYU, 0, 0.92, 0));
    parcalar.push(kutu(3.0, 1.9, 2.4, AHSAP, 0, 1.95, 0));

    // Ahşap Kapı & Merdiven basamağı
    parcalar.push(kutu(0.85, 1.6, 0.08, AHSAP_KOYU, 0, 1.7, 1.22));
    parcalar.push(kutu(0.7, 0.4, 0.5, TAS, 0, 0.2, 1.5));

    // Beşik Kiremit Çatı
    parcalar.push(besikCati(3.4, 1.1, 2.8, KIREMIT, 0, 2.9, 0));
  } else {
    // Taş Temelli Geniş Çiftlik Ambarı (Yarıçap ~2.4 m <= 2.5 limit)
    parcalar.push(kutu(3.8, 0.8, 3.2, TAS, 0, 0.4, 0));
    parcalar.push(kutu(3.6, 2.0, 3.0, AHSAP, 0, 1.8, 0));

    // Ahşap kuşaklar
    for (let px of [-1.8, 1.8]) {
      parcalar.push(kutu(0.18, 2.0, 0.18, AHSAP_KOYU, px, 1.8, 1.5));
      parcalar.push(kutu(0.18, 2.0, 0.18, AHSAP_KOYU, px, 1.8, -1.5));
    }
    parcalar.push(kutu(3.65, 0.14, 0.08, AHSAP_KOYU, 0, 1.8, 1.52));

    // Çift Kanatlı Büyük Kapı (Yükseklik 2.0m)
    parcalar.push(kutu(1.4, 2.0, 0.08, AHSAP_KOYU, 0, 1.8, 1.53));
    parcalar.push(kutu(1.3, 0.08, 0.1, DEMIR, 0, 2.3, 1.54));
    parcalar.push(kutu(1.3, 0.08, 0.1, DEMIR, 0, 1.2, 1.54));

    // Dış Taş Rampa
    parcalar.push(kutu(1.6, 0.4, 1.0, TAS, 0, 0.2, 1.95));

    // Kiremit Çatı ve Havalandırma Feneri
    parcalar.push(besikCati(4.0, 1.3, 3.4, KIREMIT, 0, 2.8, 0));
    parcalar.push(kutu(0.8, 0.5, 0.8, AHSAP_KOYU, 0, 3.65, 0));
    parcalar.push(besikCati(1.0, 0.4, 1.0, KIREMIT, 0, 3.9, 0));

    // Dışarıda Tahıl Sandıkları
    parcalar.push(kutu(0.7, 0.5, 0.5, AHSAP_KOYU, 2.1, 0.25, 0.6, 0, 0.2, 0));
    parcalar.push(kutu(0.6, 0.12, 0.4, TAHIL, 2.1, 0.52, 0.6, 0, 0.2, 0));
  }

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

// -------------------------------------------------------------
// PAZAR MODELİ (Tenteli Köy Tezgâhı, Yarıçap ~1.8 m <= 2.1)
// -------------------------------------------------------------
export function pazarModeli() {
  const grup = new THREE.Group();
  const parcalar = [];

  const AHSAP = 0x9a6a3c;
  const AHSAP_KOYU = 0x6e4a27;
  const BEYAZ_TENTE = 0xf5f2eb;
  const KIRMIZI_TENTE = 0xc83232;
  const DOMATES = 0xdc3224;
  const MISIR_SARI = 0xf5c227;
  const CHUVAL = 0xd5c6a3;
  const YESIL = 0x5a9432;

  // Ahşap Tezgâh Masa Kaidesi
  parcalar.push(kutu(2.8, 0.8, 1.4, AHSAP, 0, 0.4, 0));
  parcalar.push(kutu(2.95, 0.12, 1.55, AHSAP_KOYU, 0, 0.82, 0));

  // Ahşap Dikme Direkleri
  const dx = [-1.35, 1.35];
  for (let px of dx) {
    parcalar.push(silindir(0.07, 0.07, 2.1, 8, AHSAP_KOYU, px, 1.45, -0.65));
    parcalar.push(silindir(0.07, 0.07, 1.8, 8, AHSAP_KOYU, px, 1.3, 0.65));
  }

  // Çizgili Kırmızı-Beyaz Tente (8 Şerit)
  const toplamGenislik = 3.05;
  const seritSayisi = 8;
  const seritGen = toplamGenislik / seritSayisi;
  for (let i = 0; i < seritSayisi; i++) {
    const sx = -toplamGenislik * 0.5 + (i + 0.5) * seritGen;
    const renk = i % 2 === 0 ? KIRMIZI_TENTE : BEYAZ_TENTE;
    // Eğimli tente tavanı
    parcalar.push(kutu(seritGen * 0.98, 0.05, 1.7, renk, sx, 2.38, 0, 0.18, 0, 0));
    // Öne sarkan fırfırlı Saçak
    parcalar.push(kutu(seritGen * 0.98, 0.28, 0.05, renk, sx, 2.12, 0.82));
  }

  // Tezgâh Üzerinde Sandıklar & Ürünler
  // 1. Sandık: Domates
  parcalar.push(kutu(0.8, 0.3, 0.5, AHSAP_KOYU, -0.9, 0.97, 0.05));
  for (let ox of [-0.25, 0, 0.25]) {
    for (let oz of [-0.12, 0.12]) {
      parcalar.push(ikosa(0.09, 1, DOMATES, -0.9 + ox, 1.15, 0.05 + oz));
    }
  }

  // 2. Sandık: Mısır Koçanları
  parcalar.push(kutu(0.8, 0.3, 0.5, AHSAP_KOYU, 0, 0.97, 0.05));
  for (let ox of [-0.22, 0.22]) {
    parcalar.push(kutu(0.14, 0.12, 0.4, MISIR_SARI, ox, 1.14, 0.05, 0.1, 0, 0));
  }

  // 3. Sandık: Taze Yeşillikler
  parcalar.push(kutu(0.8, 0.3, 0.5, AHSAP_KOYU, 0.9, 0.97, 0.05));
  parcalar.push(ikosa(0.24, 1, YESIL, 0.9, 1.16, 0.05));

  // Yerde Çuval ve Yedek Kasa
  parcalar.push(silindir(0.3, 0.35, 0.65, 8, CHUVAL, -1.0, 0.33, 0.95, 0.1, 0.2, 0));
  parcalar.push(kutu(0.65, 0.4, 0.45, AHSAP_KOYU, 0.95, 0.2, 0.9, 0, -0.2, 0));

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

// -------------------------------------------------------------
// KUYU MODELİ (seviye 0..2, Yarıçap ~0.9 m <= 1.0)
// -------------------------------------------------------------
export function kuyuModeli(seviye = 0) {
  const grup = new THREE.Group();
  const parcalar = [];

  const TAS_GÖVDE = 0x8c867c;
  const TAS_KOYU = 0x67625a;
  const SU = 0x2b87ce; // Canlı Berrak Mavi Su
  const AHSAP = 0x9a6a3c;
  const HALAT = 0xcaba88;
  const KIREMIT = 0xc84c2b;

  // Kalın Taş Halka ve Ortada Mavi Su Su Kütlesi (Her seviyede var)
  parcalar.push(silindir(0.9, 0.95, 0.8, 12, TAS_GÖVDE, 0, 0.4, 0));
  parcalar.push(silindir(0.7, 0.7, 0.05, 12, SU, 0, 0.65, 0));
  parcalar.push(silindir(0.98, 0.93, 0.16, 12, TAS_KOYU, 0, 0.82, 0));

  // Seviye 0: Ahşap Dikmeler, Çıkrık Mili, Halat ve Asılı Kova
  parcalar.push(kutu(0.14, 1.8, 0.14, AHSAP, -0.75, 1.3, 0));
  parcalar.push(kutu(0.14, 1.8, 0.14, AHSAP, 0.75, 1.3, 0));
  parcalar.push(kutu(1.6, 0.12, 0.12, AHSAP, 0, 2.15, 0));

  // Çıkrık Silindiri & Halat
  parcalar.push(silindir(0.1, 0.1, 0.7, 8, HALAT, 0, 1.8, 0, 0, 0, Math.PI / 2));
  parcalar.push(kutu(0.04, 0.85, 0.04, HALAT, 0.15, 1.35, 0));

  // Ahşap Su Kovası
  parcalar.push(silindir(0.16, 0.13, 0.3, 8, AHSAP, 0.15, 0.9, 0));

  if (seviye >= 1) {
    // Çıkrık Çevirme Kolu ve Küçük Ahşap Siper
    parcalar.push(kutu(0.25, 0.06, 0.06, TAS_KOYU, 0.85, 1.8, 0));
    parcalar.push(kutu(0.06, 0.3, 0.06, TAS_KOYU, 0.95, 1.7, 0));
  }

  if (seviye >= 2) {
    // Kiremit Çatı & Yan Taş Su Yalağı
    parcalar.push(besikCati(1.9, 0.6, 1.5, KIREMIT, 0, 2.2, 0));
    // Taş Su Yalağı
    parcalar.push(kutu(0.7, 0.4, 1.2, TAS_KOYU, 1.25, 0.2, 0));
    parcalar.push(kutu(0.54, 0.1, 1.04, SU, 1.25, 0.36, 0));
  }

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

// -------------------------------------------------------------
// DEĞİRMEN MODELİ (seviye 1..2, Yarıçap ~2.1 m <= 2.3)
// -------------------------------------------------------------
export function degirmenModeli(seviye = 1) {
  const grup = new THREE.Group();
  const govdeParcalari = [];
  const kanatParcalari = [];

  const TAS_GÖVDE = 0xe4ded3;
  const TAS_TEMEL = 0x888279;
  const AHSAP = 0x9a6a3c;
  const AHSAP_KOYU = 0x6e4a27;
  const KANAT_BEZ = 0xf5f2eb;
  const DEMIR = 0x383b3d;

  if (seviye === 1) {
    // 1 Kat Taş Taban + Koni Gövde
    govdeParcalari.push(silindir(1.8, 2.1, 1.2, 12, TAS_TEMEL, 0, 0.6, 0));
    govdeParcalari.push(silindir(1.3, 1.8, 3.8, 12, TAS_GÖVDE, 0, 3.1, 0));
    govdeParcalari.push(koni(1.5, 1.5, 12, AHSAP_KOYU, 0, 5.75, 0));

    // Ahşap Kapı & Pencereler (2m kapı yüksekliği)
    govdeParcalari.push(kutu(0.85, 2.0, 0.1, AHSAP, 0, 1.0, 1.9, -0.15, 0, 0));
    govdeParcalari.push(kutu(0.55, 0.7, 0.1, AHSAP, 0, 3.3, 1.48, -0.15, 0, 0));

    // Dönme Mili Çıkıntısı (+Z yönü)
    govdeParcalari.push(silindir(0.2, 0.2, 0.9, 8, DEMIR, 0, 4.75, 1.3, Math.PI / 2, 0, 0));
  } else {
    // 2 Katlı Taş Değirmen + Çevre Balkonu (Seviye 2)
    govdeParcalari.push(silindir(2.0, 2.3, 1.5, 12, TAS_TEMEL, 0, 0.75, 0));
    govdeParcalari.push(silindir(1.4, 1.95, 4.4, 12, TAS_GÖVDE, 0, 3.7, 0));

    // Seyir Balkonu Korkuluğu
    govdeParcalari.push(silindir(2.0, 2.0, 0.16, 12, AHSAP, 0, 3.2, 0));
    govdeParcalari.push(silindir(2.0, 2.0, 0.6, 12, AHSAP_KOYU, 0, 3.5, 0));
    govdeParcalari.push(silindir(1.92, 1.92, 0.65, 12, 0x111111, 0, 3.5, 0)); // İç kesik

    // Çatı Koniği
    govdeParcalari.push(koni(1.65, 1.7, 12, AHSAP_KOYU, 0, 6.75, 0));

    // Kapılar
    govdeParcalari.push(kutu(0.9, 2.05, 0.12, AHSAP, 0, 1.0, 2.1, -0.15, 0, 0));
    govdeParcalari.push(kutu(0.65, 1.3, 0.1, AHSAP, 0, 3.9, 1.6, -0.15, 0, 0));

    // Dönme Mili
    govdeParcalari.push(silindir(0.24, 0.24, 1.0, 8, DEMIR, 0, 5.65, 1.4, Math.PI / 2, 0, 0));
  }

  // 4 Yel Değirmeni Kanadı (Z ekseni etrafında dönen `userData.kanat` grubu)
  const milY = seviye === 1 ? 4.75 : 5.65;
  const milZ = seviye === 1 ? 1.72 : 1.85;
  const kanatBoyu = seviye === 1 ? 2.6 : 3.1;

  for (let i = 0; i < 4; i++) {
    const aci = (i * Math.PI) / 2;
    const cos = Math.cos(aci);
    const sin = Math.sin(aci);
    const kx = cos * (kanatBoyu * 0.5 + 0.25);
    const ky = sin * (kanatBoyu * 0.5 + 0.25);

    // Ahşap Kol
    kanatParcalari.push(kutu(kanatBoyu, 0.12, 0.08, AHSAP_KOYU, kx, ky, 0, 0, 0, aci));

    // Bez Yelken
    const bezX = cos * (kanatBoyu * 0.5 + 0.35) - sin * 0.28;
    const bezY = sin * (kanatBoyu * 0.5 + 0.35) + cos * 0.28;
    kanatParcalari.push(kutu(kanatBoyu * 0.85, 0.5, 0.03, KANAT_BEZ, bezX, bezY, 0.02, 0, 0, aci));
  }
  // Göbek Kapağı
  kanatParcalari.push(silindir(0.32, 0.32, 0.16, 8, DEMIR, 0, 0, 0.06, Math.PI / 2, 0, 0));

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

  const GOVDE_RENK = 0x654321;

  if (tur === 0) {
    // Geniş Taçlı Meşe / Dut Ağacı (Icosahedron yaprak kümeleri)
    const h = 3.8 + rnd() * 0.6;
    parcalar.push(silindir(0.25, 0.45, h * 0.6, 8, GOVDE_RENK, 0, h * 0.3, 0));

    const yaprakRenkleri = [0x6fa843, 0x5a9432, 0x4a8025];
    const kumeSayisi = 5;
    for (let i = 0; i < kumeSayisi; i++) {
      const yr = yaprakRenkleri[i % yaprakRenkleri.length];
      const aci = (i / kumeSayisi) * Math.PI * 2 + rnd() * 0.4;
      const r = 0.8 + rnd() * 0.4;
      const kx = Math.cos(aci) * r;
      const kz = Math.sin(aci) * r;
      const ky = h * 0.6 + rnd() * 0.8;
      const cap = 0.9 + rnd() * 0.4;
      parcalar.push(ikosa(cap, 1, yr, kx, ky, kz));
    }
    // Tepe Yaprak Kümesi
    parcalar.push(ikosa(1.1, 1, yaprakRenkleri[0], 0, h + 0.3, 0));
  } else if (tur === 1) {
    // Köy Kavağı / Servi (İnce Uzun)
    const h = 5.0 + rnd() * 0.8;
    parcalar.push(silindir(0.2, 0.35, h * 0.35, 8, GOVDE_RENK, 0, h * 0.175, 0));

    const kavakRenkleri = [0x5b9331, 0x4d8028, 0x6fa843];
    const katSayisi = 4;
    for (let k = 0; k < katSayisi; k++) {
      const ky = h * 0.3 + k * 0.9;
      const yr = kavakRenkleri[k % kavakRenkleri.length];
      const r = 0.95 - k * 0.18;
      parcalar.push(ikosa(r, 1, yr, (rnd() - 0.5) * 0.1, ky, (rnd() - 0.5) * 0.1));
    }
  } else {
    // Meyve Ağacı (Elma / Armut - kırmızı meyveler ile)
    const h = 3.4 + rnd() * 0.5;
    parcalar.push(silindir(0.22, 0.38, h * 0.5, 7, GOVDE_RENK, 0, h * 0.25, 0));

    const MEYVE_RENK = 0xdc3224;
    const YAPRAK = 0x5a9432;

    // Ana yaprak kümeleri
    parcalar.push(ikosa(1.2, 1, YAPRAK, 0, h * 0.7, 0));
    parcalar.push(ikosa(0.9, 1, YAPRAK, 0.5, h * 0.8, -0.3));
    parcalar.push(ikosa(0.9, 1, YAPRAK, -0.5, h * 0.85, 0.3));

    // Kırmızı Meyve Küreleri
    for (let m = 0; m < 9; m++) {
      const ma = (m / 9) * Math.PI * 2 + rnd() * 0.3;
      const mr = 1.1 + (rnd() - 0.5) * 0.3;
      const mx = Math.cos(ma) * mr;
      const mz = Math.sin(ma) * mr;
      const my = h * 0.55 + rnd() * 0.8;
      parcalar.push(ikosa(0.09, 0, MEYVE_RENK, mx, my, mz));
    }
  }

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

export function kayaModeli(tohum = 202) {
  const grup = new THREE.Group();
  const parcalar = [];
  const rnd = prng(tohum);

  const KAYA_RENK1 = 0x8c867c;
  const KAYA_RENK2 = 0x6e685f;

  const r1 = 0.75 + rnd() * 0.35;
  parcalar.push(ikosa(r1, 1, KAYA_RENK1, 0, r1 * 0.5, 0, (rnd() - 0.5) * 0.4, rnd() * 3, (rnd() - 0.5) * 0.4));

  const r2 = r1 * 0.6;
  const aci = rnd() * Math.PI * 2;
  parcalar.push(ikosa(r2, 1, KAYA_RENK2, Math.cos(aci) * 0.45, r2 * 0.4, Math.sin(aci) * 0.45, 0.3, rnd() * 3, -0.2));

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

export function caliModeli(tohum = 303) {
  const grup = new THREE.Group();
  const parcalar = [];
  const rnd = prng(tohum);

  const CALI_YESIL1 = 0x6fa843;
  const CALI_YESIL2 = 0x5a9432;

  const kumeSayisi = 3 + Math.floor(rnd() * 2);
  for (let i = 0; i < kumeSayisi; i++) {
    const r = 0.35 + rnd() * 0.2;
    const ox = (rnd() - 0.5) * 0.6;
    const oz = (rnd() - 0.5) * 0.6;
    const col = i % 2 === 0 ? CALI_YESIL1 : CALI_YESIL2;
    parcalar.push(ikosa(r, 1, col, ox, r * 0.8, oz));
  }

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

export function citModeli(uzunluk = 2.0) {
  const grup = new THREE.Group();
  const parcalar = [];

  const AHSAP = 0x8a5a32;
  const AHSAP_KOYU = 0x684120;

  const direkAdet = Math.max(2, Math.round(uzunluk / 1.0) + 1);
  const adim = uzunluk / (direkAdet - 1);
  const baslangicX = -uzunluk * 0.5;

  // Dikey Sivri Kazıklar
  for (let i = 0; i < direkAdet; i++) {
    const px = baslangicX + i * adim;
    parcalar.push(silindir(0.07, 0.08, 0.95, 6, AHSAP_KOYU, px, 0.47, 0));
    parcalar.push(koni(0.07, 0.14, 6, AHSAP_KOYU, px, 1.0, 0));
  }

  // Yatay Ahşap Çıtalar
  parcalar.push(kutu(uzunluk + 0.1, 0.08, 0.05, AHSAP, 0, 0.68, 0.03));
  parcalar.push(kutu(uzunluk + 0.1, 0.08, 0.05, AHSAP, 0, 0.35, 0.03));

  grup.add(birlestirVeMesh(parcalar));
  return grup;
}

// -------------------------------------------------------------
// EKİN GEOMETRİSİ (InstancedMesh için Tek BufferGeometry)
// (1.4 x 1.4 kare alanı tamamen doldurur)
// -------------------------------------------------------------
export function ekinGeometrisi(urun = 'bugday', evre = 3) {
  const parcalar = [];

  // Renk Paleti
  const YESIL_FILIZ = 0x6eb83b;
  const YESIL_ORTA = 0x529e2e;
  const YESIL_KOYU = 0x3d7821;
  const BUGDAY_SARI = 0xf3c43f;
  const BUGDAY_ALTIN = 0xdfa527;
  const DOMATES_KIRMIZI = 0xdc3224;
  const DOMATES_CICECI = 0xf5d027;
  const MISIR_SARI = 0xf5c227;
  const MISIR_PUSKUL = 0x6e431f;
  const AYCICEK_SARI = 0xffbe00;
  const AYCICEK_GOBEK = 0x42260e;

  if (evre === 0) {
    // Evre 0: Küçük Filizler (16 Noktalı Grid, 1.4 x 1.4 kareyi doldurur)
    const adimlar = [-0.48, -0.16, 0.16, 0.48];
    for (let x of adimlar) {
      for (let z of adimlar) {
        parcalar.push(kutu(0.04, 0.22, 0.04, YESIL_FILIZ, x, 0.11, z));
        parcalar.push(kutu(0.14, 0.03, 0.05, YESIL_FILIZ, x, 0.2, z, 0, 0.5, 0.3));
      }
    }
  } else if (evre === 1) {
    // Evre 1: Büyüyen Fide & Yapraklı Saplar (1.4 x 1.4)
    const adimlar = [-0.45, -0.15, 0.15, 0.45];
    for (let i = 0; i < adimlar.length; i++) {
      for (let j = 0; j < adimlar.length; j++) {
        const x = adimlar[i];
        const z = adimlar[j];
        parcalar.push(silindir(0.03, 0.045, 0.45, 5, YESIL_ORTA, x, 0.225, z));
        parcalar.push(kutu(0.28, 0.04, 0.08, YESIL_FILIZ, x, 0.32, z, 0.2, (i + j) * 0.7, -0.35));
      }
    }
  } else if (evre === 2) {
    // Evre 2: Çiçeklenme ve Erken Ürün Belirmesi (Ürün türüne göre belirgin fark!)
    if (urun === 'bugday') {
      // Yeşil-Sarı Başak Başlangıcı (16 Sap)
      const adimlar = [-0.45, -0.15, 0.15, 0.45];
      for (let x of adimlar) {
        for (let z of adimlar) {
          parcalar.push(silindir(0.025, 0.035, 0.65, 4, 0x8da832, x, 0.325, z));
          parcalar.push(silindir(0.045, 0.045, 0.24, 5, 0xb5b038, x, 0.7, z, 0.1, 0, 0));
        }
      }
    } else if (urun === 'domates') {
      // Çalımsı Gövde ve Sarı Çiçekler
      const adimlar = [-0.35, 0.35];
      for (let x of adimlar) {
        for (let z of adimlar) {
          parcalar.push(ikosa(0.32, 1, YESIL_ORTA, x, 0.32, z));
          parcalar.push(ikosa(0.07, 0, DOMATES_CICECI, x + 0.15, 0.45, z + 0.1));
          parcalar.push(ikosa(0.07, 0, DOMATES_CICECI, x - 0.12, 0.4, z - 0.15));
        }
      }
    } else if (urun === 'misir') {
      // Geniş Yapraklı Yüksek Yeşil Saplar ve Genç Koçan
      const adimlar = [-0.4, 0.4];
      for (let x of adimlar) {
        for (let z of adimlar) {
          parcalar.push(silindir(0.05, 0.07, 0.95, 5, YESIL_KOYU, x, 0.475, z));
          parcalar.push(kutu(0.48, 0.04, 0.1, YESIL_ORTA, x, 0.6, z, 0.35, 0.8, -0.2));
          parcalar.push(silindir(0.05, 0.05, 0.2, 5, 0x8cb838, x + 0.08, 0.65, z, 0.2, 0, 0.2));
        }
      }
    } else {
      // Ayçiçeği: Tomurcuk ve Sarı Taç Başlangıcı
      const adimlar = [-0.38, 0.38];
      for (let x of adimlar) {
        for (let z of adimlar) {
          parcalar.push(silindir(0.05, 0.075, 0.9, 5, YESIL_KOYU, x, 0.45, z));
          parcalar.push(ikosa(0.18, 1, 0xd6b828, x, 0.92, z + 0.05));
        }
      }
    }
  } else {
    // Evre 3: TAM HASAT OLGUNLUĞU (Zengin, Yoğun ve Belirgin Görünüm)
    if (urun === 'bugday') {
      // En az 14 (burada tam 16 adet) Altın Sarı Başak! Kareyi tam doldurur.
      const adimlar = [-0.48, -0.16, 0.16, 0.48];
      let idx = 0;
      for (let x of adimlar) {
        for (let z of adimlar) {
          idx++;
          const egimX = (idx % 2 === 0 ? 0.15 : -0.15);
          const egimZ = (idx % 3 === 0 ? 0.2 : -0.1);
          // İnce Sap
          parcalar.push(silindir(0.02, 0.035, 0.75, 4, BUGDAY_SARI, x, 0.375, z));
          // Eğik Dolgun Altın Başak
          parcalar.push(silindir(0.055, 0.04, 0.32, 5, BUGDAY_ALTIN, x + egimX, 0.85, z + egimZ, egimX, 0, egimZ));
          // Başak kılçıkları / ucu
          parcalar.push(koni(0.05, 0.12, 4, BUGDAY_ALTIN, x + egimX * 1.3, 1.02, z + egimZ * 1.3, egimX, 0, egimZ));
        }
      }
    } else if (urun === 'domates') {
      // Bol Kırmızı Meyveli Yeşil Çalı Kümeleri
      const noktalar = [
        [-0.38, -0.38], [0.38, -0.38],
        [-0.38, 0.38], [0.38, 0.38]
      ];
      for (let i = 0; i < 4; i++) {
        const [nx, nz] = noktalar[i];
        parcalar.push(ikosa(0.38, 1, YESIL_ORTA, nx, 0.36, nz));
        // Kırmızı İri Domatesler (Her kümede 3-4 domates)
        parcalar.push(ikosa(0.11, 1, DOMATES_KIRMIZI, nx + 0.2, 0.38, nz + 0.15));
        parcalar.push(ikosa(0.12, 1, DOMATES_KIRMIZI, nx - 0.18, 0.32, nz - 0.12));
        parcalar.push(ikosa(0.1, 1, DOMATES_KIRMIZI, nx + 0.08, 0.48, nz - 0.2));
        parcalar.push(ikosa(0.11, 1, DOMATES_KIRMIZI, nx - 0.1, 0.46, nz + 0.18));
      }
    } else if (urun === 'misir') {
      // Yüksek Gövdeler, Sarı Mısır Koçanları ve Kahverengi Püsküller (6 Sap)
      const misirNoktalari = [
        [-0.42, -0.35], [0, -0.35], [0.42, -0.35],
        [-0.42, 0.35], [0, 0.35], [0.42, 0.35]
      ];
      for (let i = 0; i < misirNoktalari.length; i++) {
        const [nx, nz] = misirNoktalari[i];
        parcalar.push(silindir(0.05, 0.08, 1.35, 5, YESIL_KOYU, nx, 0.675, nz));
        // Geniş yapraklar
        parcalar.push(kutu(0.55, 0.04, 0.12, YESIL_ORTA, nx, 0.7, nz, 0.3, i * 1.1, -0.25));
        parcalar.push(kutu(0.55, 0.04, 0.12, YESIL_ORTA, nx, 0.95, nz, -0.3, i * 1.1 + 1.5, 0.25));
        // Mısır Koçanı & Püskül
        parcalar.push(silindir(0.08, 0.09, 0.32, 6, MISIR_SARI, nx + 0.12, 0.78, nz + 0.08, 0.3, 0, 0.2));
        parcalar.push(koni(0.07, 0.15, 5, MISIR_PUSKUL, nx + 0.17, 0.96, nz + 0.11, 0.3, 0, 0.2));
      }
    } else {
      // Ayçiçeği: İri Sarı Çiçek Taçları ve Kahverengi Tohum Göbeği (5 Ayçiçeği)
      const ayNoktalari = [
        [-0.4, -0.4], [0.4, -0.4], [0, 0],
        [-0.4, 0.4], [0.4, 0.4]
      ];
      for (let i = 0; i < ayNoktalari.length; i++) {
        const [nx, nz] = ayNoktalari[i];
        parcalar.push(silindir(0.06, 0.09, 1.3, 6, YESIL_KOYU, nx, 0.65, nz));
        parcalar.push(kutu(0.45, 0.04, 0.16, YESIL_ORTA, nx, 0.65, nz, 0.2, i * 1.2, -0.3));
        // Sarı Taç Çiçek
        parcalar.push(silindir(0.32, 0.32, 0.06, 10, AYCICEK_SARI, nx, 1.32, nz + 0.08, 0.45, 0, 0));
        // Kahverengi Çekirdek Tablası
        parcalar.push(silindir(0.2, 0.2, 0.08, 8, AYCICEK_GOBEK, nx, 1.33, nz + 0.1, 0.45, 0, 0));
      }
    }
  }

  const temiz = parcalar.filter(Boolean);
  const geo = mergeGeometries(temiz, false);
  geo.computeVertexNormals();
  return geo;
}
