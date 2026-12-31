/* ==========================================================================
   Nuage de points de l'accueil (WebGL sans bibliothèque).
   Chaque point possède trois positions : empreinte, données, cadenas.
   Le GPU calcule le mélange, le balayage lumineux et la réaction au pointeur.
   ========================================================================== */
{
  const canvas = document.getElementById('empreinte');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = innerWidth < 700 ? 13000 : 26000;

  // Générateur pseudo-aléatoire à graine fixe : le dessin est identique à chaque visite
  let graine = 7;
  const alea = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647 };
  const gauss = () => Math.sqrt(-2 * Math.log(alea() + 1e-9)) * Math.cos(6.2832 * alea());
  const lisse = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) };

  /* Empreinte : des crêtes en volute au centre, qui s'aplatissent en arches vers la base. */
  function crete(x, y) {
    const cx = x + .04 * Math.sin(y * 5), cy = y - .12;
    const r = Math.hypot(cx * 1.28, cy * (cy > 0 ? 1 : .86));
    const volute = r * 15 + Math.atan2(cy, cx) / 6.2832;
    const arche = (-cy * 1.05 + .5 * Math.exp(-cx * cx * 5)) * 15 - 3;
    const bas = lisse(.3, .85, -cy + Math.abs(cx) * .12);
    return volute * (1 - bas) + arche * bas + .16 * Math.sin(x * 9 + y * 4) + .1 * Math.sin(y * 17 - x * 6);
  }
  function pointEmpreinte() {
    for (;;) {
      const x = alea() * 1.6 - .8, y = alea() * 2.2 - 1.1;
      if ((x / .74) ** 2 + (y / 1.04) ** 2 > 1 - .06 * alea()) continue;
      const p = crete(x, y);
      if (Math.cos(p * 6.2832) < .5) continue;
      // Interruptions naturelles des crêtes
      if (Math.sin(x * 23 + Math.floor(p + .5) * 2.4) * Math.sin(y * 19 + Math.floor(p + .5) * 1.7) > .8) continue;
      return [x, y, .3 * (1 - x * x - y * y * .7) + gauss() * .008];
    }
  }
  /* Données : quatre groupes gaussiens et quelques valeurs aberrantes. */
  const centres = [[-.5, .4, .2, .19], [.5, .5, -.3, .15], [.25, -.45, .35, .23], [-.5, -.5, -.35, .13]];
  function pointDonnees(i) {
    if (i % 60 === 0) return [alea() * 2 - 1, alea() * 2 - 1, alea() * 2 - 1];
    const c = centres[i % 4];
    return [c[0] + gauss() * c[3], c[1] + gauss() * c[3], c[2] + gauss() * c[3]];
  }
  /* Cadenas : anse en tube, corps arrondi percé d'une serrure. */
  function pointCadenas(i) {
    if (i % 4 === 0) {
      const t = alea() * 6.2832, e = .085, u = alea() * 2.05;
      const [x, y, nx, ny] = u < .5 ? [-.38, .05 + u * .7, 1, 0] : u < 1 ? [.38, .05 + (u - .5) * .7, 1, 0]
        : [Math.cos((u - 1) * 2.992) * .38, .4 + Math.sin((u - 1) * 2.992) * .38, Math.cos((u - 1) * 2.992), Math.sin((u - 1) * 2.992)];
      return [x + nx * Math.cos(t) * e, y + ny * Math.cos(t) * e, Math.sin(t) * e];
    }
    for (;;) {
      const bord = alea() < .34, a = alea();
      let x = alea() * 1.24 - .62, y = alea() * .98 - .93, z = (alea() < .5 ? -1 : 1) * .2;
      if (bord) { z = alea() * .4 - .2; if (a < .28) x = -.62; else if (a < .56) x = .62; else y = a < .78 ? -.93 : .05 }
      const dx = Math.max(0, Math.abs(x) - .5), dy = Math.max(0, Math.abs(y + .44) - .37);
      if (Math.hypot(dx, dy) > .125) continue;
      if (Math.hypot(x, y + .36) < .115 || (Math.abs(x) < .045 && y < -.36 && y > -.66)) continue;
      return [x, y, z];
    }
  }
  const tampons = [pointEmpreinte, pointDonnees, pointCadenas].map(f => {
    const t = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) t.set(f(i), i * 3);
    return t;
  });
  const graines = Float32Array.from({ length: N }, alea);

  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
  if (gl) demarrer(); else secours();

  /* Sans WebGL : l'empreinte seule, dessinée une fois en 2D. */
  function secours() {
    const c = canvas.getContext('2d'); if (!c) return;
    const w = canvas.width = canvas.clientWidth, h = canvas.height = canvas.clientHeight, e = Math.min(w, h) * .4;
    c.fillStyle = getComputedStyle(document.body).color;
    for (let i = 0; i < N; i++) c.fillRect(w * (w > 900 ? .7 : .5) + tampons[0][i * 3] * e, h * (w > 900 ? .5 : .32) - tampons[0][i * 3 + 1] * e, 1, 1);
  }

  function demarrer() {
    const VS = `
      attribute vec3 a0, a1, a2; attribute float g;
      uniform vec3 poids; uniform vec2 taille, centre, souris; uniform float temps, eclat, echelle, dpr, sortie, force;
      varying float vA, vS;
      mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
      void main(){
        vec3 p1 = a1; p1.xz *= rot(temps*.22);
        vec3 p2 = a2; p2.xz *= rot(sin(temps*.5)*.55);
        vec3 p = a0*poids.x + p1*poids.y + p2*poids.z;
        // Dispersion : à l'ouverture, entre deux formes et quand la page défile
        float an = g*6.2832*37.; float d = eclat*(.35+g) + sortie*sortie*(.3+g*1.6);
        p += vec3(cos(an+p.y*3.), sin(an*1.7+p.x*3.), sin(an*.6)) * d;
        p += .006*vec3(sin(temps*1.3+g*60.), cos(temps*1.1+g*90.), 0.);
        p.xz *= rot(souris.x*.0006*force);
        float persp = 2.9/(2.9 - p.z);
        vec2 px = centre + p.xy*vec2(1.,-1.)*echelle*persp;
        // Le pointeur écarte les points
        vec2 v = px - (centre + souris); float r = length(v);
        px += normalize(v+.01) * force * 46.*dpr * exp(-r*r/(2.*pow(70.*dpr,2.)));
        // Trait de balayage
        float y = sin(temps*.7+2.4)*1.15;
        vS = exp(-abs(p.y-y)*16.) * (1.-eclat);
        vA = (.6+.4*fract(g*13.)) * clamp(.55+persp*.45-.35,.25,1.) * (1.-sortie*.85);
        gl_Position = vec4(px/taille*2.-1., 0., 1.); gl_Position.y *= -1.;
        gl_PointSize = dpr*(1.45 + fract(g*7.)*.9 + vS*1.7)*persp;
      }`;
    const FS = `
      precision mediump float; uniform vec3 encre, accent; varying float vA, vS;
      void main(){
        float d = length(gl_PointCoord-.5); if(d>.5) discard;
        gl_FragColor = vec4(mix(encre, accent, clamp(vS*1.5,0.,1.)), min(1., vA+vS));
      }`;
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog); gl.useProgram(prog);
    const attribut = (nom, data, n) => {
      const l = gl.getAttribLocation(prog, nom);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0);
    };
    tampons.forEach((t, i) => attribut('a' + i, t, 3)); attribut('g', graines, 1);
    const U = n => gl.getUniformLocation(prog, n);
    const u = Object.fromEntries(['poids', 'taille', 'centre', 'souris', 'temps', 'eclat', 'echelle', 'dpr', 'sortie', 'force', 'encre', 'accent'].map(n => [n, U(n)]));
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let dpr = 1, cx = 0, cy = 0, ech = 1, visible = true, cible = 0, image = 0;
    let poids = [1, 0, 0], eclat = calme ? 0 : 1.6;
    const s = { x: 0, y: 0, tx: 0, ty: 0, f: 0, tf: 0 };

    function mesurer() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; gl.viewport(0, 0, canvas.width, canvas.height);
      const grand = w > 900;
      cx = (grand ? w * .71 : w * .5) * dpr; cy = (grand ? h * .515 : 78 + (h - 78) * .215) * dpr;
      ech = (grand ? Math.min(h * .37, w * .29) : Math.min((h - 78) * .185, w * .5)) * dpr;
      if (calme) dessiner(0);
    }
    function couleurs() {
      const clair = document.documentElement.dataset.mode === 'clair';
      gl.uniform3fv(u.encre, clair ? [.04, .04, .05] : [1, 1, 1]);
      gl.uniform3fv(u.accent, clair ? [.91, .25, .12] : [1, .3, .18]);
      if (calme) dessiner(0);
    }
    function dessiner(t) {
      const but = [0, 1, 2].map(i => +(i === cible));
      poids = calme ? but : poids.map((p, i) => p + (but[i] - p) * .055);
      eclat += ((1 - Math.max(...poids)) * .5 - eclat) * (calme ? 1 : .05);
      s.x += (s.tx - s.x) * .14; s.y += (s.ty - s.y) * .14; s.f += (s.tf - s.f) * .08;
      gl.uniform3fv(u.poids, poids); gl.uniform2f(u.taille, canvas.width, canvas.height);
      gl.uniform2f(u.centre, cx, cy); gl.uniform2f(u.souris, s.x * dpr - cx, s.y * dpr - cy);
      gl.uniform1f(u.temps, calme ? .5 : t / 1000); gl.uniform1f(u.eclat, eclat); gl.uniform1f(u.echelle, ech);
      gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.force, s.f);
      gl.uniform1f(u.sortie, calme ? 0 : Math.min(1, scrollY / canvas.clientHeight));
      gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
    }
    function boucle(t) { dessiner(t); image = visible ? requestAnimationFrame(boucle) : 0 }

    const tailleObs = new ResizeObserver(mesurer); tailleObs.observe(canvas);
    // Rien n'est calculé quand l'accueil est hors de l'écran
    const vueObs = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !image && !calme) image = requestAnimationFrame(boucle);
    });
    vueObs.observe(canvas);
    const hero = canvas.parentElement;
    hero.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect(); s.tx = e.clientX - r.left; s.ty = e.clientY - r.top;
      if (s.tf === 0) { s.x = s.tx; s.y = s.ty } s.tf = 1;
    });
    hero.addEventListener('pointerleave', () => s.tf = 0);
    document.querySelectorAll('[data-forme]').forEach((b, _, tous) => b.addEventListener('click', () => {
      cible = +b.dataset.forme;
      tous.forEach(x => x.setAttribute('aria-pressed', x === b));
      if (calme) dessiner(0);
    }));
    addEventListener('changement-mode', couleurs);
    mesurer(); couleurs();
  }
}
