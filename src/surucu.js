// Ortakların kararını oyunda yürüten sürücü (yazan: Claude). Ekran bilmez.
import * as D from './dunya.js';
import { ortakKarar, takasUret } from './ortaklar.js';
import claude from './kararlar/claude.json';
import gemini from './kararlar/gemini.json';
const PLAN = { claude, gemini };
export const ORTAKLAR = ['claude', 'gemini'];
export const planAl = (S, kim) => PLAN[kim][(S.gun - 1) % PLAN[kim].length];
export const yeniSurucu = () => Object.fromEntries(ORTAKLAR.map((k, i) => [k, { bekle: 1 + i * 0.7, git: null, is: null, sure: 0, takas: 45 + i * 25, hata: 0 }]));
export function ortaklariSur(S, M, dt, rnd = Math.random) {
  for (const kim of ORTAKLAR) {
    const m = M[kim], k = S.kisiler[kim];
    if ((m.takas -= dt) <= 0) {
      m.takas = 35 + rnd() * 15;
      let t = null; try { t = takasUret(S, kim, planAl(S, kim), rnd); } catch (e) { m.hata++; }
      if (t && t.ister && S.kisiler.azat.canta[t.ister.urun] >= t.ister.adet) D.takasOner(S, { ...t, kimden: kim });
    }
    if (k.is) { k.yuruyor = false; continue; }
    if (m.bekle > 0) { m.bekle -= dt; k.yuruyor = false; continue; }
    if (!m.git && !m.is) {
      let c = null; try { c = ortakKarar(S, kim, planAl(S, kim), rnd); } catch (e) { m.hata++; m.sonHata = String(e); }
      if (!c || c.bekle) { m.bekle = Math.max(0.3, c?.bekle || 1); continue; }
      m.git = c.git || null; m.is = c.is || null; m.sure = 0;
    }
    if (m.git) {
      const dx = m.git.x - k.x, dz = m.git.z - k.z, d = Math.hypot(dx, dz);
      m.sure += dt;
      if (d > 0.18 && m.sure < 14) { D.hareket(S, kim, dx / d, dz / d, Math.min(dt, d / D.hizi(S))); continue; }
      m.git = null; k.yuruyor = false;
    }
    if (m.is) { if (!D.baslaIs(S, kim, m.is)) { m.bekle = 0.35; m.red = (m.red || 0) + 1; } m.is = null; }
  }
}
