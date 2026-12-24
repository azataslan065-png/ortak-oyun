import { URUNLER, YERLER, YUKSELTMELER, SU_KAP, cantaKap, ambarKap, toplam, uzak, fiyat } from './dunya.js';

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

  // Dengeli değer oranı arayışı: (verilen / istenen) 0.8 ile 1.5 arasında olmalı
  let secilen = null;
  const karisikAdaylar = [...iAdaylar].sort(() => rnd() - 0.5);

  for (const iUrun of karisikAdaylar) {
    const vFiyat = fiyat(S, vUrun);
    const iFiyat = fiyat(S, iUrun);
    const maxVAdet = k.canta[vUrun];

    for (let vAdet = 1; vAdet <= Math.min(maxVAdet, 3); vAdet++) {
      for (let iAdet = 1; iAdet <= 3; iAdet++) {
        const vDeger = vAdet * vFiyat;
        const iDeger = iAdet * iFiyat;
        const oran = vDeger / iDeger;
        if (oran >= 0.8 && oran <= 1.5) {
          secilen = { iUrun, vAdet, iAdet };
          break;
        }
      }
      if (secilen) break;
    }
    if (secilen) break;
  }

  if (!secilen) return null;

  const { iUrun, vAdet, iAdet } = secilen;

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
  const sec = liste => liste[Math.floor(rnd() * liste.length)];
  let mesaj = null;

  switch (olay.tur) {
    case 'bic':
      if (olay.kim === kim) {
        mesaj = c ? sec([
          'Hasat tamamlandı, verim gayet iyi.',
          'Ürünü topladım, ambara aktarmaya hazır.',
          'Planlı çalışmanın meyvelerini alıyoruz.'
        ]) : sec([
          'Nefis ekin topladım, çuvallar doluyor!',
          'Harika görünüyor bunlarrr! Hasat bitti!',
          'İşte bu! Mis gibi mahsül topladım.'
        ]);
      } else if (olay.kim === 'azat') {
        mesaj = c ? sec([
          'Emeğine sağlık Azat, bereketli olsun.',
          'İyi iş çıkardın Azat, tempo yükseliyor.',
          'Güzel zamanlama Azat, hasat harika.'
        ]) : sec([
          'Harika hasat Azat, hızına yetişilmiyor!',
          'Ooo Azat coştu yine! Ellerin dert görmesin.',
          'Kral hasat yaptın Azat, devam!'
        ]);
      }
      break;
    case 'sur':
      if (olay.kim === kim && rnd() < 0.4) {
        mesaj = c ? sec([
          'Toprak ekime hazır, düzen şart.',
          'Tarla sürülmedi, sıradaki adımı bekliyor.',
          'Toprak kıvamına geldi, plan işliyor.'
        ]) : sec([
          'Toprak havalandı, mis gibi taze toprak koktu!',
          'Belleriz toprağı, coştururuz vadiyi!',
          'İşte böyle! Toprak pamuk gibi oldu.'
        ]);
      }
      break;
    case 'sula':
      if (olay.kim === kim && rnd() < 0.4) {
        mesaj = c ? sec([
          'Can suyu verildi, büyüme hızlanacak.',
          'Toprak nemlendirildi, verim artacak.',
          'Düzenli sulama ürün kalitesini artırır.'
        ]) : sec([
          'Kana kana için fidelerim!',
          'Serinleyin bakalım minik ekinler!',
          'Su gibi aziz ol toprağım, ferahlayın!'
        ]);
      }
      break;
    case 'sat':
      mesaj = c ? sec([
        'Satış başarılı, kasamız güçleniyor.',
        'Bütçemize katkı sağladık, dengeli büyünüyoruz.',
        'Gelir beklentilerimize uygun gerçekleşti.'
      ]) : sec([
        'Paralar geldi! Yeni yatırımlara hazır mıyız?',
        'Kasa doluyor, şıkır şıkır altın sesi!',
        'Sat sat sat! Zengin oluyoruz ortaklar!'
      ]);
      break;
    case 'siparis':
      mesaj = c ? sec([
        'Siparişi yetiştirdik, ortaklık iyi işliyor.',
        'Müşteri memnuniyeti ve iyi gelir sağladık.',
        'Teslimat başarılı, sistemli çalışıyoruz.'
      ]) : sec([
        'Teslimat tamam! Muhteşem iş çıkardık ortaklar!',
        'Sipariş kapandı, cebimiz şenlendi!',
        'Hızlı teslimat bizim işimiz! Bravo biz!'
      ]);
      break;
    case 'yukselt': {
      const ad = YUKSELTMELER[olay.id]?.ad || olay.id;
      mesaj = c ? sec([
        `${ad} yatırımı tarlamızı ileri taşıyacak.`,
        `${ad} gelişimi verimliliği doğrudan artırır.`,
        `Stratejik bir adım: ${ad} yükseltildi.`
      ]) : sec([
        `${ad} şaha kalkıyor! Seviye atladık!`,
        `İşte vizyon bu! ${ad} muhteşem oldu!`,
        `Vadi coşuyor! ${ad} çağ atladı!`
      ]);
      break;
    }
    case 'gun':
      mesaj = c ? sec([
        `Yeni gün (${olay.gun}) başladı, programı aksatmayalım.`,
        `Gün ${olay.gun}: Hedeflerimizi gözden geçirelim.`,
        `Gün ${olay.gun} başladı. Verimli bir gün dilerim.`
      ]) : sec([
        `Gün ${olay.gun}! Bugün rekor kıracağız eminim!`,
        `Günaydın vadi! Gün ${olay.gun} çalışmak harika!`,
        `Yeni gün (${olay.gun}), yeni fırsatlar! Haydi iş başına!`
      ]);
      break;
    case 'takasOldu':
      mesaj = c ? sec([
        'Anlaşma için teşekkürler, adil bir takas oldu.',
        'Karşılıklı fayda sağlayan dengeli bir takastı.',
        'Güzel bir iş birliği, stoklarımız dengelendi.'
      ]) : sec([
        'Süper takas! İki taraf da kazandı Azat!',
        'İşte ticaret budur! Eyvallah Azat!',
        'Harika anlaşma! İkimizin de işi görüldü.'
      ]);
      break;
    case 'takasRed':
      mesaj = c ? sec([
        'Pekala, başka sefere bakarız.',
        'Kararına saygı duyuyorum, stokları koruruz.',
        'Teklif uygun gelmedi demek, sorun değil.'
      ]) : sec([
        'Kaçırdın güzelim teklifi Azat, canın sağ olsun!',
        'Hadi ya, tüh! Başka sefere artık.',
        'Kendi bilirsin Azat, teklif ayağına gelmişti!'
      ]);
      break;
  }

  return mesaj ? mesaj.slice(0, 60) : null;
}
