{
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  const accueil = document.getElementById('accueil');
  const photo = document.querySelector('.photo');
  const haut = document.querySelector('.derriere');
  const bas = document.querySelector('.devant');
  const pied = document.querySelector('.bas');
  const doigts = document.querySelector('.doigts');
  // Repères dans la photo, en part de sa largeur (à refaire si la photo change)
  const LIGNE = 0.8604;                // hauteur du bord où se posent les mains
  const MAINS = (491 - 100) / 812;       // milieu entre les deux mains
  const TETE = 20 / 812;                 // haut des cheveux

  /* ---------- Le nom se redessine pour chaque écran ----------
     La police Anybody va de très étroite (50) à très large (150).
     On garde la hauteur voulue et on choisit la largeur de lettre
     qui remplit exactement l'écran. */
  const largeurA = (el, taille, stretch) => {
    el.style.transform = '';
    el.style.fontSize = taille + 'px';
    el.style.fontStretch = stretch + '%';
    return el.getBoundingClientRect().width;
  };
  function remplir(el, dispo, hauteurLettre) {
    let taille = hauteurLettre / 0.72;
    let a = 50, b = 150;
    if (largeurA(el, taille, 50) > dispo) {
      taille *= dispo / largeurA(el, taille, 50);
      a = b = 50;
    } else if (largeurA(el, taille, 150) < dispo) {
      a = b = 150;
      taille *= dispo / largeurA(el, taille, 150);
    } else {
      for (let i = 0; i < 9; i++) {
        const m = (a + b) / 2;
        if (largeurA(el, taille, m) > dispo) b = m; else a = m;
      }
    }
    largeurA(el, taille, a);
    return taille * 0.72;
  }
  window.remplirLigne = remplir;
  function composer() {
    const L = accueil.clientWidth, H = accueil.clientHeight;
    const barre = document.getElementById('nav').offsetHeight;
    const marge = parseFloat(getComputedStyle(pied).paddingLeft);
    const libre = H - barre - pied.offsetHeight;
    const dispo = L - marge * 2;
    const cible = Math.min(libre * 0.34, L * 0.62);
    const h2 = remplir(bas, dispo, cible);
    const y2 = H - pied.offsetHeight - h2 - libre * 0.035;
    const bord = y2 - h2 / 0.72 * 0.033;   // le vrai haut des lettres
    // YOMZAK en contour : d'un bord à l'autre, de la barre jusqu'à BIBAYÉ
    const trait = Math.max(1.5, Math.min(L * 0.0024, 4));
    accueil.style.setProperty('--trait', trait + 'px');
    const y1 = barre + libre * 0.03;
    const h1 = remplir(haut, L - trait * 4, Math.min(bord - y1 - libre * 0.05, L * 0.95));
    haut.style.left = trait * 2 + 'px';
    haut.style.top = y1 + 'px';
    bas.style.left = marge + 'px';
    bas.style.top = y2 + 'px';
    // Ses mains se posent sur le deuxième B, la lettre au bord le plus plat
    const lettre = document.createRange();
    lettre.setStart(bas.firstChild, 2);
    lettre.setEnd(bas.firstChild, 3);
    const b = lettre.getBoundingClientRect();
    const x = b.left - accueil.getBoundingClientRect().left + b.width * 0.47;
    // Sa tête monte dans YOMZAK
    const teteY = y1 + h1 * (L < 780 ? 0.36 : 0.12);
    const larg = Math.min((bord - teteY) / (LIGNE - TETE), L * 1.25);
    photo.style.width = doigts.style.width = larg + 'px';
    photo.style.left = doigts.style.left = x - larg * MAINS + 'px';
    photo.style.top = bord - larg * LIGNE + 'px';
    doigts.style.top = bord - larg * 6 / 1218 + 'px';   // 6 px de recouvrement : pas de couture
  }
  new ResizeObserver(composer).observe(accueil);
  new ResizeObserver(composer).observe(pied);
  document.fonts?.ready.then(composer);

  /* ---------- Sections collées ----------
     Une section plus haute que l'écran défile jusqu'en bas avant de se coller. */
  const pages = [...document.querySelectorAll('#contenu > section')];
  const coller = () => { for (const p of pages) p.style.top = Math.min(0, innerHeight - p.offsetHeight) + 'px'; };
  const veille = new ResizeObserver(coller);
  pages.forEach(p => veille.observe(p));
  addEventListener('resize', coller);
  // Une section collée n'a plus de vraie position : on la calcule pour les liens du menu
  const aller = (id, doux) => {
    const n = pages.findIndex(p => p.id === id);
    if (n < 0) return false;
    const y = pages.slice(0, n).reduce((t, p) => t + p.offsetHeight, 0);
    scrollTo({ top: y, behavior: doux && !calme.matches ? 'smooth' : 'instant' });
    return true;
  };
  document.addEventListener('click', e => {
    const lien = e.target.closest('a[href^="#"]');
    if (!lien || !aller(lien.hash.slice(1), true)) return;
    e.preventDefault();
    history.pushState(null, '', lien.hash);
  });
  addEventListener('popstate', () => aller(location.hash.slice(1) || 'accueil'));
  if (location.hash) addEventListener('load', () => aller(location.hash.slice(1)));

  /* ---------- Navigation ---------- */
  const nav = document.getElementById('nav');
  const menu = document.getElementById('menu');
  const bouton = document.getElementById('ouvrir');
  const large = matchMedia('(min-width: 780px)');
  function basculer(ouvert) {
    menu.hidden = !ouvert;
    bouton.textContent = ouvert ? 'Fermer' : 'Menu';
    bouton.setAttribute('aria-expanded', ouvert);
    document.getElementById('contenu').inert = ouvert;
    document.documentElement.style.overflow = ouvert ? 'hidden' : '';
  }
  bouton.addEventListener('click', () => basculer(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) basculer(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.hidden) { basculer(false); bouton.focus(); }
  });
  large.addEventListener('change', () => basculer(false));   // on déplie le téléphone : le menu se range

  /* ---------- Passage d'une section à l'autre ----------
     La section qui arrive monte comme une vague : une première vague de couleur,
     puis la sienne. La vague s'aplatit quand la section est en place.
     Tout suit le doigt : si on s'arrête de défiler, ça s'arrête, si on remonte, ça repart en arrière. */
  const NS = 'http://www.w3.org/2000/svg';
  const vagues = pages.slice(1).map(section => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'vague');
    svg.setAttribute('aria-hidden', 'true');
    const [devant, propre] = [0, 1].map(() => svg.appendChild(document.createElementNS(NS, 'path')));
    section.prepend(svg);
    return { section, svg, devant, propre };
  });
  // Une crête qui se déplace de gauche à droite pendant que la section monte
  const crete = (L, H, creux, ampleur, phase) => {
    const pas = 14, y = i => {
      const u = i / pas;
      return creux + ampleur * (0.62 * Math.sin(u * 4.4 + phase) + 0.38 * Math.sin(u * 8.3 - phase * 1.4 + 1));
    };
    let d = `M0 ${H}V${y(0)}`;
    for (let i = 0; i < pas; i++) {
      const x = L * i / pas, e = L / pas, m = (y(i + 1) - y(i - 1)) / 6, n = (y(i + 2) - y(i)) / 6;
      d += `C${x + e / 3} ${y(i) + m} ${x + e * 2 / 3} ${y(i + 1) - n} ${x + e} ${y(i + 1)}`;
    }
    return d + `V${H}Z`;
  };
  let demande = 0;
  function passage() {
    demande = 0;
    const E = innerHeight, L = document.documentElement.clientWidth;
    let debut = accueil.offsetHeight, bordNav = Infinity;
    vagues.forEach((v, n) => {
      const reste = (debut - scrollY) / E;                       // 1 : juste sous l'écran, 0 : en place
      const p = Math.max(0, Math.min(1, 1 - reste));
      const actif = p > 0 && p < 1 && !calme.matches;
      let hauteur = 0;
      if (actif) {
        const force = Math.pow(Math.sin(Math.PI * Math.pow(p, 0.8)), 0.8);
        const A = Math.min(E * 0.085, L * 0.13) * force;
        hauteur = Math.ceil(A * 5 + 2);
        v.svg.setAttribute('viewBox', `0 0 ${L} ${hauteur}`);
        v.svg.style.height = hauteur + 'px';
        v.devant.setAttribute('d', crete(L, hauteur, A * 1.3, A, p * 5 + n));
        v.propre.setAttribute('d', crete(L, hauteur, A * 3.4, A * 1.15, p * 6.5 + n + 1.6));
      }
      v.svg.style.display = actif ? 'block' : 'none';
      // Le titre s'élargit en arrivant
      v.section.style.setProperty('--largeur', (calme.matches ? 90 : 50 + 40 * Math.pow(p, 1.6)) + '%');
      if (n === 0) {
        const q = calme.matches ? 0 : p;
        accueil.style.setProperty('--p', q);
        bordNav = debut - scrollY - hauteur * 0.6;
      }
      debut += v.section.offsetHeight;
    });
    nav.classList.toggle('pleine', bordNav < nav.offsetHeight);
  }
  const suivre = () => { demande ||= requestAnimationFrame(passage); };
  addEventListener('scroll', suivre, { passive: true });
  addEventListener('resize', suivre);
  calme.addEventListener('change', suivre);
  passage();

  /* ---------- Le vin : rouge et bordeaux qui coulent derrière le nom ---------- */
  const toile = document.getElementById('vin');
  const gl = toile.getContext('webgl', { antialias: false, alpha: true });
  if (gl) {
    const sommet = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const pixel = `
precision highp float;
uniform vec2 r, m; uniform float t;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float champ(vec2 p){
  vec2 q=vec2(n(p+vec2(0.,t*.10)), n(p+vec2(5.2,-t*.08)));
  return n(p*vec2(.8,1.1)+2.3*q+vec2(t*.05,-t*.07))*.72 + n(p*2.1+q*1.6-vec2(t*.09,0.))*.28;
}
void main(){
  vec2 u=(gl_FragCoord.xy-.5*r)/min(r.x,r.y);
  vec2 d=u-m; u+=d*.22*exp(-dot(d,d)*7.);
  float v=champ(u*1.25+3.), e=1.6/min(r.x,r.y);
  float g=length(vec2(champ((u+vec2(.004,0.))*1.25+3.)-v, champ((u+vec2(0.,.004))*1.25+3.)-v))/.004;
  float w=max(g*e,.0015);
  vec3 lie=vec3(.227,.016,.075), bor=vec3(.427,.039,.141), rou=vec3(.894,0.,.122), ver=vec3(1.,.165,.184);
  vec3 c=lie;
  c=mix(c,bor,smoothstep(.39-w,.39+w,v));
  c=mix(c,vec3(.62,.012,.13),smoothstep(.48-w,.48+w,v));
  c=mix(c,rou,smoothstep(.535-w,.535+w,v));
  c=mix(c,ver,smoothstep(.69-w,.69+w,v));
  gl_FragColor=vec4(c,1.);
}`;
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, sommet], [gl.FRAGMENT_SHADER, pixel]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.bindAttribLocation(prog, 0, 'p');
      gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
      const U = k => gl.getUniformLocation(prog, k);
      const uR = U('r'), uM = U('m'), uT = U('t');
      const souris = { x: 9, y: 9, vx: 9, vy: 9 };
      let temps = 4, avant = 0, visible = true, boucle = 0;
      const dessiner = () => {
        gl.viewport(0, 0, toile.width, toile.height);
        gl.uniform2f(uR, toile.width, toile.height);
        gl.uniform2f(uM, souris.x, souris.y);
        gl.uniform1f(uT, temps);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      const tailler = () => {
        const k = Math.min(devicePixelRatio || 1, 1.5);
        toile.width = Math.round(accueil.clientWidth * k);
        toile.height = Math.round(accueil.clientHeight * k);
        dessiner();
      };
      const image = maintenant => {
        const dt = Math.min((maintenant - avant) / 1000, 0.05);
        avant = maintenant;
        temps += dt;
        souris.x += (souris.vx - souris.x) * 0.06;
        souris.y += (souris.vy - souris.y) * 0.06;
        dessiner();
        boucle = requestAnimationFrame(image);
      };
      const regler = () => {
        cancelAnimationFrame(boucle);
        if (visible && !document.hidden && !calme.matches) {
          avant = performance.now();
          boucle = requestAnimationFrame(image);
        } else dessiner();
      };
      accueil.addEventListener('pointermove', e => {
        const b = accueil.getBoundingClientRect(), k = Math.min(b.width, b.height);
        souris.vx = (e.clientX - b.left - b.width / 2) / k;
        souris.vy = -(e.clientY - b.top - b.height / 2) / k;
        if (souris.x > 5) { souris.x = souris.vx; souris.y = souris.vy; }
      });
      new ResizeObserver(tailler).observe(accueil);
      // recouvert par la section suivante : on arrête le fond pour économiser la batterie
      addEventListener('scroll', () => {
        const v = scrollY < accueil.offsetHeight;
        if (v !== visible) { visible = v; regler(); }
      }, { passive: true });
      document.addEventListener('visibilitychange', regler);
      calme.addEventListener('change', regler);
      window.__vin = t => { cancelAnimationFrame(boucle); temps = t; dessiner(); };
    }
  }
}
