/* ==========================================================================
   Trois démonstrations réelles : détection d'anomalies, k-moyennes, SHA-256.
   ========================================================================== */
{
  const $ = id => document.getElementById(id);
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const teinte = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  let C = {};
  const lireCouleurs = () => C = { encre: teinte('--encre'), doux: teinte('--doux'), trait: teinte('--trait'), accent: teinte('--accent'), surface: teinte('--surface') };
  lireCouleurs();

  /* Prépare un canvas net sur tous les écrans, ne l'anime que lorsqu'il est visible. */
  function scene(canvas, dessiner, periode = 0) {
    const c = canvas.getContext('2d'), etat = { w: 0, h: 0, vu: false };
    let image = 0, dernier = 0;
    const peindre = avance => { if (etat.w) { c.clearRect(0, 0, etat.w, etat.h); dessiner(c, etat.w, etat.h, avance) } };
    const boucle = t => {
      if (t - dernier >= periode) { dernier = t; peindre(true) }
      image = etat.vu && periode ? requestAnimationFrame(boucle) : 0;
    };
    const taille = new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio || 1, 2);
      etat.w = canvas.clientWidth; etat.h = canvas.clientHeight;
      canvas.width = etat.w * d; canvas.height = etat.h * d; c.setTransform(d, 0, 0, d, 0, 0); peindre(false);
    });
    taille.observe(canvas);
    const vue = new IntersectionObserver(([e]) => { etat.vu = e.isIntersecting; if (etat.vu && !image && periode) image = requestAnimationFrame(boucle) });
    vue.observe(canvas);
    addEventListener('changement-mode', () => { lireCouleurs(); peindre(false) });
    etat.peindre = peindre;
    return etat;
  }
  const disque = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill() };

  /* --- 1. Anomalies : cote z sur fenêtre glissante ------------------------ */
  {
    const FENETRE = 50, SEUIL = 3.5, TOTAL = 260;
    const serie = []; let t = 0, attaque = 0, calmeDepuis = 999;
    function mesurer() {
      t++;
      let v = 40 + 5 * Math.sin(t / 34) + 2 * Math.sin(t / 9) + (Math.random() - .5) * 7;
      if (attaque > 0) { v += 34 + Math.random() * 20; attaque-- }
      // Les anomalies sont exclues de la référence pour ne pas la fausser
      const ref = serie.filter(p => !p.alerte).slice(-FENETRE).map(p => p.v);
      const m = ref.reduce((a, b) => a + b, 0) / (ref.length || 1);
      const e = Math.sqrt(ref.reduce((a, b) => a + (b - m) ** 2, 0) / (ref.length || 1)) || 1;
      const alerte = ref.length >= FENETRE && Math.abs(v - m) / e > SEUIL;
      serie.push({ v, m, e, alerte }); if (serie.length > TOTAL) serie.shift();
      calmeDepuis = alerte ? 0 : calmeDepuis + 1;
    }
    for (let i = 0; i < TOTAL; i++) { if (i === 150) attaque = 9; mesurer() }

    const sceneTrafic = scene($('demo-trafic'), (c, w, h, avance) => {
      if (avance) mesurer();
      const X = i => i / (TOTAL - 1) * w, Y = v => h - 16 - (v - 12) / 95 * (h - 40);
      c.fillStyle = C.trait; c.beginPath();
      serie.forEach((p, i) => c.lineTo(X(i), Y(p.m + SEUIL * p.e)));
      for (let i = serie.length - 1; i >= 0; i--) c.lineTo(X(i), Y(serie[i].m - SEUIL * serie[i].e));
      c.fill();
      c.lineWidth = 2; c.lineJoin = 'round'; c.strokeStyle = C.encre; c.beginPath();
      serie.forEach((p, i) => c.lineTo(X(i), Y(p.v))); c.stroke();
      c.fillStyle = C.accent; let n = 0;
      serie.forEach((p, i) => { if (p.alerte) { n++; disque(c, X(i), Y(p.v), 4.5) } });
      const s = $('trafic-etat'), alerte = calmeDepuis < 25;
      const texte = alerte ? 'Intrusion détectée' : `Trafic normal, ${n} alerte${n > 1 ? 's' : ''} à l'écran`;
      if (s.textContent !== texte) s.textContent = texte;
      s.classList.toggle('alerte', alerte);
    }, calme ? 0 : 45);
    $('attaque').addEventListener('click', () => {
      attaque = 14;
      if (calme) { for (let i = 0; i < 20; i++) mesurer(); sceneTrafic.peindre(false) }
    });
  }

  /* --- 2. K-moyennes ------------------------------------------------------- */
  {
    const K = 3; let points, centres, etape, stable;
    const canvas = $('demo-groupes');
    const g = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    const affecter = () => points.forEach(p => p.k = centres.map(c => (c.x - p.x) ** 2 + (c.y - p.y) ** 2).reduce((m, d, i, a) => d < a[m] ? i : m, 0));
    function nouveau() {
      const foyers = [[.2, .3], [.75, .28], [.5, .72]].map(([x, y]) => [x + g() * .1, y + g() * .08]);
      points = Array.from({ length: 165 }, (_, i) => ({ x: foyers[i % 3][0] + g() * .19, y: foyers[i % 3][1] + g() * .24 }));
      centres = Array.from({ length: K }, () => { const p = points[Math.random() * points.length | 0]; return { x: p.x, y: p.y } });
      etape = 0; stable = false; affecter();
    }
    function iterer() {
      if (stable) return;
      let bouge = 0;
      centres.forEach((c, k) => {
        const m = points.filter(p => p.k === k); if (!m.length) return;
        const x = m.reduce((a, p) => a + p.x, 0) / m.length, y = m.reduce((a, p) => a + p.y, 0) / m.length;
        bouge += Math.hypot(x - c.x, y - c.y); c.x = x; c.y = y;
      });
      affecter(); etape++; stable = bouge < .0005;
    }
    nouveau(); if (calme) while (!stable) iterer();
    const sceneGroupes = scene(canvas, (c, w, h, avance) => {
      if (avance) iterer();
      const X = x => 20 + x * (w - 40), Y = y => 20 + y * (h - 40), teintes = [C.encre, C.accent, C.doux];
      points.forEach(p => {
        const m = centres[p.k];
        c.strokeStyle = teintes[p.k]; c.globalAlpha = .2; c.lineWidth = 1;
        c.beginPath(); c.moveTo(X(p.x), Y(p.y)); c.lineTo(X(m.x), Y(m.y)); c.stroke();
        c.globalAlpha = 1; c.fillStyle = teintes[p.k]; disque(c, X(p.x), Y(p.y), 3);
      });
      centres.forEach((m, k) => { c.fillStyle = C.surface; disque(c, X(m.x), Y(m.y), 12); c.fillStyle = teintes[k]; disque(c, X(m.x), Y(m.y), 8) });
      const texte = stable ? `Stable après ${etape} étapes` : `Étape ${etape}`;
      if ($('groupes-etat').textContent !== texte) $('groupes-etat').textContent = texte;
    }, calme ? 0 : 520);
    const relancer = () => { stable = false; if (calme) while (!stable) iterer(); sceneGroupes.peindre(false) };
    $('relancer').addEventListener('click', () => { nouveau(); relancer() });
    canvas.addEventListener('click', e => {
      const r = canvas.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width * sceneGroupes.w - 20) / (sceneGroupes.w - 40), y = ((e.clientY - r.top) / r.height * sceneGroupes.h - 20) / (sceneGroupes.h - 40);
      for (let i = 0; i < 6; i++) points.push({ x: x + g() * .05, y: y + g() * .07 });
      affecter(); etape = 0; relancer();
    });
  }

  /* --- 3. SHA-256, calculé par le navigateur ------------------------------- */
  {
    let bits = [], change = [];
    const champ = $('message-test');
    const s = scene($('demo-hachage'), (c, w, h) => {
      const COL = 32, LIG = 8, pas = Math.min((w - 40) / COL, (h - 40) / LIG), x0 = (w - pas * COL) / 2, y0 = (h - pas * LIG) / 2;
      bits.forEach((b, i) => {
        c.fillStyle = change[i] ? C.accent : b ? C.encre : C.trait;
        c.globalAlpha = change[i] && !b ? .35 : 1;
        disque(c, x0 + (i % COL + .5) * pas, y0 + (Math.floor(i / COL) + .5) * pas, pas * .36);
      });
      c.globalAlpha = 1;
    });
    async function hacher() {
      if (!self.crypto?.subtle) { $('hachage-etat').textContent = 'Ouvrez la page en localhost ou en HTTPS'; return }
      const texte = champ.value, o = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte)));
      if (texte !== champ.value) return; // une frappe plus récente est en cours
      const nouveaux = [...o].flatMap(n => [...n.toString(2).padStart(8, '0')].map(Number));
      change = bits.length ? nouveaux.map((b, i) => b !== bits[i]) : [];
      bits = nouveaux; s.peindre(false);
      const n = change.filter(Boolean).length;
      $('hachage-etat').textContent = change.length ? `${n} bits sur 256 ont basculé` : '256 bits';
    }
    champ.addEventListener('input', hacher); hacher();
  }
}
