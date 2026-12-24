import { URUNLER, YERLER, SU_KAP, cantaKap, ambarKap, toplam, uzak } from './dunya.js';

function gitKare(k, t) {
  const dx = k.x - t.x, dz = k.z - t.z;
  const d = Math.hypot(dx, dz);
  if (d < 1e-4) return { x: t.x + 0.6, z: t.z };
  const r = Math.min(0.8, d);
  return { x: t.x + (dx / d) * r, z: t.z + (dz / d) * r };
}

function gitYer(k, yerAd) {
  const y = YERLER[yerAd];
  const dx = k.x - y.x, dz = k.z - y.z;
  const d = Math.hypot(dx, dz);
  const dirX = d < 1e-4 ? 1 : dx / d;
  const dirZ = d < 1e-4 ? 0 : dz / d;
  const dist = y.r + 0.8;
  return { x: y.x + dirX * dist, z: y.z + dirZ * dist };
}

function secUrun(S, kim, plan, rnd) {
  const butce = Math.max(0, S.kasa - 15);
  const sirali = ['aycicegi', 'misir', 'domates', 'bugday'];
  if (kim === 'gemini') {
    if (rnd() < 0.65) {
      for (const u of sirali) {
        if (URUNLER[u].tohum <= butce) return u;
      }
    }
  }
  const ekim = plan?.ekim;
  if (ekim) {
    const havuz = Object.keys(ekim).filter(u => URUNLER[u] && (URUNLER[u].tohum <= butce || u === 'bugday'));
    const tAgirlik = havuz.reduce((acc, u) => acc + (ekim[u] || 0), 0);
    if (tAgirlik > 0) {
      let r = rnd() * tAgirlik;
      for (const u of havuz) {
        r -= ekim[u] || 0;
        if (r <= 0) return u;
      }
    }
  }
  for (const u of ['domates', 'misir', 'bugday']) {
    if (URUNLER[u].tohum <= butce) return u;
  }
  return 'bugday';
}

export function ortakKarar(S, kim, plan, rnd) {
  const k = S.kisiler[kim];
  const digerKim = kim === 'claude' ? 'gemini' : 'claude';
  const digerIs = S.kisiler[digerKim]?.is;
  const doluCanta = toplam(k.canta);
  const maxCanta = cantaKap(S);
  const ambarDolu = toplam(S.ambar) >= ambarKap(S);

  const ayniKare = (sahip, i) => digerIs && digerIs.sahip === sahip && digerIs.i === i;

  // 1. Çanta doluysa ambara bırak
  if (doluCanta >= maxCanta && !ambarDolu) {
    return { git: gitYer(k, 'ambar'), is: { tur: 'birak' } };
  }

  const kendiKareler = S.tarlalar[kim]
    .map((t, i) => ({ t, i }))
    .filter(o => o.t.acik);

  // 2. Olgun ekinleri biç
  if (doluCanta < maxCanta) {
    const olgunlar = kendiKareler
      .filter(o => o.t.durum === 'olgun' && !ayniKare(kim, o.i))
      .sort((a, b) => uzak(k, a.t) - uzak(k, b.t));
    if (olgunlar.length > 0) {
      const secim = olgunlar[0];
      return { git: gitKare(k, secim.t), is: { tur: 'bic', sahip: kim, i: secim.i } };
    }
  }

  // 3. Susuzları sula
  const susuzlar = kendiKareler
    .filter(o => o.t.durum === 'ekili' && o.t.islak <= 8 && !ayniKare(kim, o.i))
    .sort((a, b) => uzak(k, a.t) - uzak(k, b.t));
  if (susuzlar.length > 0) {
    if (k.su <= 0) {
      return { git: gitYer(k, 'kuyu'), is: { tur: 'doldur' } };
    }
    const secim = susuzlar[0];
    return { git: gitKare(k, secim.t), is: { tur: 'sula', sahip: kim, i: secim.i } };
  }

  // 4. Boş sürülmüşe ek
  const surulmusler = kendiKareler
    .filter(o => o.t.durum === 'surulmus' && !ayniKare(kim, o.i))
    .sort((a, b) => uzak(k, a.t) - uzak(k, b.t));
  if (surulmusler.length > 0) {
    const urun = secUrun(S, kim, plan, rnd);
    const secim = surulmusler[0];
    return { git: gitKare(k, secim.t), is: { tur: 'ek', sahip: kim, i: secim.i, urun } };
  }

  // 5. Çorağı sür
  const coraklar = kendiKareler
    .filter(o => o.t.durum === 'corak' && !ayniKare(kim, o.i))
    .sort((a, b) => uzak(k, a.t) - uzak(k, b.t));
  if (coraklar.length > 0) {
    const secim = coraklar[0];
    return { git: gitKare(k, secim.t), is: { tur: 'sur', sahip: kim, i: secim.i } };
  }

  // 6. Azat'a yardım (yalnızca sulama)
  const yardimciOl = rnd() < (plan?.yardim ?? (kim === 'claude' ? 0.35 : 0.25));
  if (yardimciOl) {
    const azatSusuz = S.tarlalar.azat
      .map((t, i) => ({ t, i }))
      .filter(o => o.t.acik && o.t.durum === 'ekili' && o.t.islak <= 8 && !ayniKare('azat', o.i))
      .sort((a, b) => uzak(k, a.t) - uzak(k, b.t));
    if (azatSusuz.length > 0) {
      if (k.su <= 0) {
        return { git: gitYer(k, 'kuyu'), is: { tur: 'doldur' } };
      }
      const secim = azatSusuz[0];
      return { git: gitKare(k, secim.t), is: { tur: 'sula', sahip: 'azat', i: secim.i } };
    }
  }

  // 7. İşler bitince kova boşsa kuyuya git
  if (k.su < SU_KAP) {
    return { git: gitYer(k, 'kuyu'), is: { tur: 'doldur' } };
  }

  // 8. Kalan iş az ve çantada ürün varsa ambara bırak
  if (doluCanta > 0 && !ambarDolu) {
    return { git: gitYer(k, 'ambar'), is: { tur: 'birak' } };
  }

  // 9. Küçük dolaşma veya bekleme
  if (rnd() < 0.45) {
    const tarlaMerkezX = kim === 'claude' ? -14 : 14;
    const gx = tarlaMerkezX + (rnd() - 0.5) * 5;
    const gz = -4 + (rnd() - 0.5) * 4;
    return { git: { x: gx, z: gz } };
  }

  return { bekle: 1.5 + rnd() * 2 };
}

export function takasUret(S, kim, plan, rnd) {
  if (S.takas) return null;
  const k = S.kisiler[kim];
  const azatCanta = S.kisiler.azat.canta;

  const verilebilir = Object.keys(k.canta).filter(u => k.canta[u] > 0);
  if (verilebilir.length === 0) return null;

  const sans = kim === 'gemini' ? 0.65 : 0.35;
  if (rnd() > sans) return null;

  const alinabilir = Object.keys(azatCanta).filter(u => azatCanta[u] > 0);
  const hedefUrunler = alinabilir.length > 0 ? alinabilir : Object.keys(URUNLER);

  const vUrun = verilebilir[Math.floor(rnd() * verilebilir.length)];
  const iAdaylar = hedefUrunler.filter(u => u !== vUrun);
  if (iAdaylar.length === 0) return null;
  const iUrun = iAdaylar[Math.floor(rnd() * iAdaylar.length)];

  const vAdet = Math.min(k.canta[vUrun], 1 + Math.floor(rnd() * 2));
  const iAdet = 1 + Math.floor(rnd() * 2);

  const sozlerClaude = [
    `Elimde fazla ${URUNLER[vUrun].ad} var, ${URUNLER[iUrun].ad} ile takas edelim mi?`,
    `Stokları dengeleyelim: ${vAdet} ${URUNLER[vUrun].ad} verip ${iAdet} ${URUNLER[iUrun].ad} alsam?`,
    `Planıma göre ${URUNLER[iUrun].ad} lazım, ${URUNLER[vUrun].ad} teklif ediyorum.`
  ];
  const sozlerGemini = [
    `Bende taze ${URUNLER[vUrun].ad} var! Biraz ${URUNLER[iUrun].ad} ateşler misin?`,
    `Harika takas fırsatı! ${vAdet} ${URUNLER[vUrun].ad} veririm, ${iAdet} ${URUNLER[iUrun].ad} alırım.`,
    `Kazan-kazan yapalım Azat, şu ${URUNLER[vUrun].ad} tam sana göre!`
  ];
  const sozler = kim === 'gemini' ? sozlerGemini : sozlerClaude;
  const soz = sozler[Math.floor(rnd() * sozler.length)];

  return {
    kimden: kim,
    verir: { urun: vUrun, adet: vAdet },
    ister: { urun: iUrun, adet: iAdet },
    soz: soz.slice(0, 60)
  };
}

export function tepki(S, kim, olay, rnd) {
  if (!olay || rnd() < 0.25) return null;

  const c = kim === 'claude';
  let mesaj = null;

  switch (olay.tur) {
    case 'bic':
      if (olay.kim === kim) {
        mesaj = c ? 'Hasat tamamlandı, verim gayet iyi.' : 'Nefis ekin topladım, çuvallar doluyor!';
      } else if (olay.kim === 'azat') {
        mesaj = c ? 'Emeğine sağlık Azat, bereketli olsun.' : 'Harika hasat Azat, hızına yetişilmiyor!';
      }
      break;
    case 'sur':
      if (olay.kim === kim && rnd() < 0.4) {
        mesaj = c ? 'Toprak ekime hazır, düzen şart.' : 'Toprak havalandı, mis gibi çilek koktu!';
      }
      break;
    case 'sula':
      if (olay.kim === kim && rnd() < 0.4) {
        mesaj = c ? 'Can suyu verildi, büyüme hızlanacak.' : 'Kana kana için fidelerim!';
      }
      break;
    case 'sat':
      mesaj = c ? 'Satış başarılı, kasamız güçleniyor.' : 'Paralar geldi! Yeni yatırımlara hazır mıyız?';
      break;
    case 'siparis':
      mesaj = c ? 'Siparişi yetiştirdik, ortaklık iyi işliyor.' : 'Teslimat tamam! Muhteşem iş çıkardık ortaklar!';
      break;
    case 'yukselt':
      mesaj = c ? `${olay.id} yatırımı tarlamızı ileri taşıyacak.` : `Vadi şaha kalkıyor! Seviye atladık!`;
      break;
    case 'gun':
      mesaj = c ? `Yeni gün (${olay.gun}) başladı, programı aksatmayalım.` : `Gün ${olay.gun}! Bugün rekor kıracağız eminim!`;
      break;
    case 'takasOldu':
      mesaj = c ? 'Anlaşma için teşekkürler, adil bir takas oldu.' : 'Süper takas! İki taraf da kazandı Azat!';
      break;
    case 'takasRed':
      mesaj = c ? 'Pekala, başka sefere bakarız.' : 'Kaçırdın güzelim teklifi Azat, canın sağ olsun!';
      break;
  }

  return mesaj ? mesaj.slice(0, 60) : null;
}
