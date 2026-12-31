/* ==========================================================================
   Contenu, navigation, thème, chiffrement de la page, formulaire.
   ========================================================================== */
{
  const $ = id => document.getElementById(id), tous = s => [...document.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = window.CONTENU;
  /** Crée un élément ; le texte passe toujours par textContent, jamais par du HTML. */
  const el = (balise, props = {}, ...enfants) => { const e = Object.assign(document.createElement(balise), props); e.append(...enfants); return e };

  /* --- Contenu issu de contenu.js ------------------------------------------ */
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (balise, attrs, ...enfants) => { const e = document.createElementNS(NS, balise); for (const k in attrs) e.setAttribute(k, attrs[k]); e.append(...enfants); return e };
  const icone = cle => svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: window.ICONES[cle] ? 'marque-svg' : '' },
    svg('path', { d: window.ICONES[cle] || window.PICTOS[cle] || '' }));
  $('pile').append(...Object.entries(D.competences).map(([nom, outils]) => el('div', { className: 'famille monte' },
    el('h3', { textContent: nom }),
    el('ul', {}, ...outils.map(([n, cle, detail]) => el('li', { className: 'outil' }, icone(cle),
      el('span', {}, n, ...(detail ? [el('small', { textContent: detail })] : []))))))));

  /* Illustrations des réalisations, sur une grille 400 × 240 */
  const point = (x, y, r, classe = '') => svg('circle', { cx: x, cy: y, r, class: classe });
  const DESSINS = {
    // Un nœud central et 28 centres
    reseau: () => Array.from({ length: 28 }, (_, i) => {
      const a = i / 28 * 6.2832 + .1, d = i % 2 ? 1 : .62, x = 200 + Math.cos(a) * 165 * d, y = 122 + Math.sin(a) * 92 * d;
      return [svg('line', { x1: 200, y1: 122, x2: x, y2: y, style: `--i:${i}` }), point(x, y, 5)];
    }).flat().concat(point(200, 122, 13, 'vif')),
    // Une activité continue, une panne, une reprise
    reprise: () => Array.from({ length: 25 }, (_, i) => {
      const panne = i === 14 || i === 15, h = panne ? 8 : 70 + 34 * Math.sin(i * 1.1) + 24 * Math.sin(i * .47);
      return svg('rect', { x: 26 + i * 14, y: 200 - h, width: 8, height: h, rx: 4, class: panne ? 'vif' : '', style: `--i:${i}` });
    }),
    // Une salle, une personne qui forme
    formation: () => [point(200, 46, 13, 'vif'), ...Array.from({ length: 27 }, (_, i) => {
      const rang = Math.floor(i / 9), a = Math.PI * (.14 + .72 * (i % 9) / 8), d = 78 + rang * 42;
      return point(200 + Math.cos(a) * d * 1.25, 40 + Math.sin(a) * d, 7);
    })],
  };
  const apercu = p => p.image ? el('img', { src: p.image, alt: '', loading: 'lazy' })
    : svg('svg', { viewBox: '0 0 400 240', class: 'dessin ' + p.dessin, 'aria-hidden': 'true' }, ...(DESSINS[p.dessin]?.() ?? []));
  $('mes-projets').append(...D.projets.map(p => el('article', { className: 'carte monte' },
    el('div', { className: 'apercu' }, apercu(p)),
    el('div', { className: 'legende' }, el('small', { textContent: p.dates || '' }), el('h3', { textContent: p.titre }), el('p', { textContent: p.texte }),
      ...(p.lien ? [el('div', { className: 'commande' }, el('a', { className: 'bouton creux', href: p.lien, textContent: 'Voir le projet' }))] : [])))));

  $('frise').append(...Object.entries(D.parcours).flatMap(([nom, etapes]) => [
    el('h3', { className: 'volet monte', textContent: nom }),
    el('ol', { className: 'frise' }, ...etapes.map(p => el('li', { className: 'monte' },
      el('span', { className: 'dates', textContent: p.dates }),
      el('h4', { textContent: p.titre }),
      el('div', {}, ...(p.lieu ? [el('strong', { textContent: p.lieu })] : []), el('p', { textContent: p.texte })))))]),
    el('h3', { className: 'volet monte', textContent: 'Perfectionnement' }),
    el('ul', { className: 'certifs monte' }, ...D.perfectionnement.map(([n, an]) => el('li', {}, n, el('span', { textContent: an })))));

  $('reseaux').append(...[[D.email, D.email && 'mailto:' + D.email], ...Object.entries(D.liens)].filter(([, url]) => url)
    .map(([nom, url]) => el('li', {}, el('a', { href: url, textContent: nom }))));
  $('annee').textContent = new Date().getFullYear();

  /* --- Thème ---------------------------------------------------------------- */
  const racine = document.documentElement;
  const libelleMode = () => $('mode').setAttribute('aria-label', racine.dataset.mode === 'clair' ? 'Passer au thème sombre' : 'Passer au thème clair');
  $('mode').addEventListener('click', () => {
    racine.dataset.mode = racine.dataset.mode === 'clair' ? 'sombre' : 'clair';
    try { localStorage.setItem('mode', racine.dataset.mode) } catch {}
    libelleMode(); dispatchEvent(new Event('changement-mode'));
  });
  libelleMode();

  /* --- Navigation ----------------------------------------------------------- */
  const ouvrir = (bouton, panneau, oui) => {
    bouton.setAttribute('aria-expanded', oui);
    if (panneau.id === 'menu') panneau.classList.toggle('ouvert', oui); else panneau.hidden = !oui;
  };
  const paires = [[$('burger'), $('menu')], [$('ouvrir-chiffre'), $('panneau-chiffre')]];
  paires.forEach(([b, p], i) => b.addEventListener('click', () => {
    ouvrir(...paires[1 - i], false); ouvrir(b, p, b.getAttribute('aria-expanded') !== 'true');
  }));
  $('menu').addEventListener('click', e => e.target.closest('a') && ouvrir(...paires[0], false));
  addEventListener('keydown', e => { if (e.key === 'Escape') paires.forEach(p => ouvrir(...p, false)) });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.nav')) paires.forEach(p => ouvrir(...p, false)) });

  const liens = tous('#menu a');
  const sectionObs = new IntersectionObserver(es => es.forEach(e => {
    const l = liens.find(a => a.hash === '#' + e.target.id); if (!l) return;
    e.isIntersecting ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current');
  }), { rootMargin: '-45% 0px -50%' });
  tous('main section').forEach(s => sectionObs.observe(s));

  /* --- Défilement : progression, parallaxe, apparitions ---------------------- */
  let prevu = false; const texteHero = document.querySelector('.hero-texte');
  addEventListener('scroll', () => {
    if (prevu) return; prevu = true;
    requestAnimationFrame(() => {
      prevu = false;
      racine.style.setProperty('--p', scrollY / Math.max(1, racine.scrollHeight - innerHeight));
      if (!calme && scrollY < innerHeight) texteHero.style.translate = `0 ${scrollY * .22}px`;
    });
  }, { passive: true });

  if (!calme) {
    const apparition = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.remove('attend'); apparition.unobserve(e.target) }
    }), { rootMargin: '0px 0px -8%' });
    tous('.monte').forEach(e => {
      if (e.getBoundingClientRect().top < innerHeight) return;
      e.style.setProperty('--d', [...e.parentElement.children].filter(x => x.matches('.monte')).indexOf(e) % 3 * .09 + 's');
      e.classList.add('attend'); apparition.observe(e);
    });
  }

  /* --- Survol : halo, inclinaison des cartes, boutons aimantés ---------------- */
  if (matchMedia('(hover: hover)').matches) {
    tous('.outil, .carte').forEach(e => {
      e.addEventListener('pointermove', ev => {
        const r = e.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        e.style.setProperty('--x', x * 100 + '%'); e.style.setProperty('--y', y * 100 + '%');
        if (!calme) { e.style.setProperty('--ry', (x - .5) * 3.5 + 'deg'); e.style.setProperty('--rx', (.5 - y) * 3.5 + 'deg') }
      });
      e.addEventListener('pointerleave', () => { e.style.removeProperty('--rx'); e.style.removeProperty('--ry') });
    });
    if (!calme) tous('.aimant').forEach(b => {
      b.addEventListener('pointermove', ev => { const r = b.getBoundingClientRect(); b.style.translate = `${(ev.clientX - r.left - r.width / 2) * .25}px ${(ev.clientY - r.top - r.height / 2) * .35}px` });
      b.addEventListener('pointerleave', () => b.style.translate = '');
    });
  }

  /* --- Chiffre de Vigenère --------------------------------------------------- */
  const A = 65, brut = c => c.normalize('NFD')[0];           // « é » devient « e »
  const lettres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function vigenere(texte, cle, etat) {
    return [...texte].map(c => {
      const b = brut(c), maj = b.toUpperCase();
      if (!/^[A-Z]$/.test(maj)) return c;
      const r = lettres[(maj.charCodeAt(0) - A + cle.charCodeAt(etat.i++ % cle.length) - A) % 26];
      return b === maj ? r : r.toLowerCase();
    }).join('');
  }
  /** Fait passer des nœuds de texte vers une cible, lettre par lettre, dans un ordre aléatoire. */
  let tour = 0;
  function transformer(paires, duree = 900, fini) {
    const moi = ++tour;
    if (calme) { paires.forEach(([n, but]) => n.data = but); fini?.(); return }
    const plan = paires.map(([n, but]) => ({ n, but: [...but], de: [...n.data], s: [...but].map(() => Math.random() * .75) }));
    const debut = performance.now();
    requestAnimationFrame(function pas(t) {
      if (moi !== tour) return;
      const k = Math.min(1, Math.max(0, (t - debut) / duree));
      for (const p of plan) p.n.data = p.but.map((c, i) => k >= p.s[i] + .25 || k === 1 ? c : k < p.s[i] ? p.de[i] ?? c
        : /\p{L}/u.test(c) ? lettres[Math.random() * 26 | 0].toLowerCase() : c).join('');
      k < 1 ? requestAnimationFrame(pas) : fini?.();
    });
  }
  const originaux = new Map();
  {
    const marche = document.createTreeWalker($('contenu'), NodeFilter.SHOW_TEXT);
    while (marche.nextNode()) {
      const n = marche.currentNode;
      if (n.data.trim() && !n.parentElement.closest('[data-vif],[role=status],textarea')) originaux.set(n, n.data);
    }
  }
  let chiffre = false;
  function appliquer(duree) {
    const cle = [...$('cle').value].map(c => brut(c).toUpperCase()).filter(c => /^[A-Z]$/.test(c)).join('');
    if (chiffre && !cle) { $('etat-chiffre').textContent = 'La clé doit contenir au moins une lettre.'; return }
    const etat = { i: 0 };
    transformer([...originaux].map(([n, o]) => [n, chiffre ? vigenere(o, cle, etat) : o]), duree);
    $('chiffrer').textContent = chiffre ? 'Déchiffrer' : 'Chiffrer';
    document.querySelector('#ouvrir-chiffre span').textContent = chiffre ? 'Page chiffrée' : 'Chiffrer la page';
    $('etat-chiffre').textContent = chiffre ? `Page chiffrée avec la clé ${cle}. Sans elle, ce texte est illisible.` : 'Page déchiffrée. Changez la clé et recommencez.';
  }
  $('chiffrer').addEventListener('click', () => {
    chiffre = !chiffre;
    if (chiffre && !/\p{L}/u.test($('cle').value)) $('cle').value = 'GHISLAIN';
    appliquer(1200);
  });
  $('cle').addEventListener('input', () => chiffre && appliquer(450));
  $('cle').addEventListener('keydown', e => { if (e.key === 'Enter') $('chiffrer').click() });

  /* Ouverture : le nom part de sa version chiffrée */
  if (!calme) {
    const n = $('ouverture-nom').firstChild, clair = n.data;
    n.data = vigenere(clair, 'DONNEES', { i: 0 });
    transformer([[n, clair]], 950);
  }

  /* --- Formulaire ------------------------------------------------------------ */
  const f = $('formulaire'), champs = [$('f-nom'), $('f-email'), $('f-message')]; let courrier = '';
  f.addEventListener('submit', e => {
    e.preventDefault();
    champs.forEach(c => c.setAttribute('aria-invalid', !c.checkValidity() || !c.value.trim()));
    const faux = champs.find(c => c.getAttribute('aria-invalid') === 'true');
    if (faux) {
      $('f-suite').hidden = true;
      $('f-etat').textContent = faux.type === 'email' && faux.value ? 'Cette adresse courriel semble incomplète.' : 'Ce champ est nécessaire pour vous répondre.';
      faux.focus(); return;
    }
    const [nom, email, message] = champs.map(c => c.value.trim());
    courrier = `${message}\n\n${nom}\n${email}`;
    $('f-suite').hidden = false; $('f-ouvrir').hidden = !D.email;
    if (D.email) $('f-ouvrir').href = `mailto:${D.email}?subject=${encodeURIComponent('Message de ' + nom)}&body=${encodeURIComponent(courrier)}`;
    $('f-etat').textContent = D.email ? `Votre message est prêt. Envoyez-le à ${D.email}.` : D.liens.LinkedIn ? 'Votre message est prêt. Copiez-le, puis envoyez-le-moi sur LinkedIn.' : 'Votre message est prêt à être copié.';
  });
  champs.forEach(c => c.addEventListener('input', () => { c.removeAttribute('aria-invalid'); $('f-suite').hidden = true; $('f-etat').textContent = '' }));
  $('f-copier').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(courrier); $('f-etat').textContent = 'Message copié.' }
    catch { $('f-etat').textContent = 'La copie a été refusée par le navigateur.' }
  });
}
