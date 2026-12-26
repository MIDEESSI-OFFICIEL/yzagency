/* La croissance dans BIBAYÉ : un seul passage, de gauche à droite.
   Un premier « j'aime », puis des vues, puis toute une communauté qui remplit les lettres.
   Un clic sur le nom relance le passage. */
{
  // Forme des lettres (police Anybody, graisse 900) aux largeurs 50, 100 et 150
  const FORMES = {"B":["MLQQQQQQQQLZMLLQQQQZMLLQQQQZ",[12,0,498,0,731,0,730,134,730,267,730,409,730,509,730,624,730,738,590,746,732,748,732,853,732,958,732,1026,732,1086,732,1218,731,1350,520,1350,12,1350,360,254,360,618,368,618,386,618,385,572,384,526,384,426,384,326,385,290,386,254,370,254,360,870,360,1100,370,1100,384,1100,385,1076,386,1052,386,994,386,934,386,902,386,870,368,870],[76,0,956,0,1254,0,1318,114,1381,229,1381,389,1381,526,1312,618,1243,711,1110,718,1244,722,1295,815,1346,908,1346,1020,1346,1133,1280,1242,1213,1350,924,1350,76,1350,533,308,533,575,839,575,900,575,912,542,925,510,925,437,925,364,912,336,900,308,840,308,533,848,533,1044,810,1044,859,1044,872,1022,886,1001,886,952,886,902,873,875,860,848,809,848],[140,0,1416,0,1778,0,1905,96,2032,192,2032,370,2032,544,1894,614,1756,684,1632,690,1758,696,1860,778,1962,860,1962,1016,1962,1180,1829,1265,1696,1350,1328,1350,140,1350,706,362,706,533,1310,533,1416,533,1441,514,1466,496,1466,450,1466,404,1441,383,1416,362,1310,362,706,827,706,988,1252,988,1334,988,1361,969,1388,950,1388,912,1388,872,1362,850,1336,827,1250,827]],"I":["MLLLZ",[12,0,362,0,362,1350,12,1350],[118,0,573,0,573,1350,118,1350],[224,0,784,0,784,1350,224,1350]],"A":["MLLLLLLLZMLLLZ",[10,0,360,0,367,314,394,314,400,0,750,0,652,1352,104,1352,366,568,377,1100,383,1100,395,568],[54,0,524,0,593,289,984,289,1052,0,1522,0,1109,1351,466,1351,666,587,787,1086,791,1086,912,587],[99,0,689,0,821,264,1575,264,1705,0,2295,0,1567,1352,829,1352,968,606,1198,1072,1200,1072,1430,606]],"Y":["MLLLLLLLLLZ",[226,0,574,0,574,413,796,1350,444,1350,402,804,400,804,356,1350,4,1350,226,415],[545,0,1001,0,1001,477,1542,1350,1048,1350,775,831,773,831,497,1350,3,1350,545,478],[864,0,1428,0,1428,541,2289,1350,1653,1350,1148,860,1148,860,639,1350,3,1350,864,543]],"É":["MLLLLLLLLLLLZMLLLZ",[12,0,492,0,492,254,360,254,360,556,490,556,490,806,360,806,360,1096,492,1096,492,1350,12,1350,92,1382,250,1382,412,1592,188,1592],[66,0,1134,0,1134,308,523,308,523,532,1083,532,1083,825,523,825,523,1042,1134,1042,1134,1350,66,1350,356,1392,555,1392,828,1637,531,1637],[120,0,1778,0,1778,362,686,362,686,509,1676,509,1676,845,686,845,686,988,1778,988,1778,1350,120,1350,621,1402,861,1402,1245,1682,875,1682]]};

  /* Ce qui passe dans les lettres.
     Les emojis sont ceux de l'appareil du visiteur. On peut aussi mettre un fichier image :
     { image: 'icones/mon-fichier.svg' } */
  const REACTIONS = ['👍', '👀', '❤️', '🥰', '💬', '👀', '👍', '😍', '❤️', '👏🏾', '🔥'];
  const COMMUNAUTE = ['👩🏾', '👨🏿', '👩🏿‍🦱', '👨🏾‍🦱', '🧕🏾', '👩🏽', '👨🏾', '👵🏾'];
  const NAISSANCES = 4.6;   // secondes pendant lesquelles ça arrive, de plus en plus vite
  const TRAVERSEE = 3.2;    // secondes pour traverser le nom

  const mot = document.querySelector('.devant');
  const toile = document.getElementById('vent');
  const c = toile.getContext('2d');
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  let L = 0, H = 0, k = 1, bordure = 2, lettres = null, foule = [], taille = 0, timbres = new Map();

  // Toujours le même « hasard » : la composition reste maîtrisée
  let graine = 7;
  const hasard = () => (graine = (graine * 16807) % 2147483647) / 2147483647;

  function lettre(ch, largeur, corps, x, y) {
    const [ops, a, b, d] = FORMES[ch];
    const [u, v, t] = largeur < 100 ? [a, b, (largeur - 50) / 50] : [b, d, (largeur - 100) / 50];
    const e = corps / 2000, p = new Path2D();
    let i = 0;
    const X = () => { const n = u[i] + (v[i] - u[i]) * t; i++; return x + n * e; };
    const Y = () => { const n = u[i] + (v[i] - u[i]) * t; i++; return y - n * e; };
    for (const o of ops) {
      if (o === 'M') p.moveTo(X(), Y());
      else if (o === 'L') p.lineTo(X(), Y());
      else if (o === 'Q') p.quadraticCurveTo(X(), Y(), X(), Y());
      else p.closePath();
    }
    return p;
  }

  // Chaque icône est dessinée une seule fois, puis recopiée
  function timbre(quoi) {
    if (timbres.has(quoi)) return timbres.get(quoi);
    const t = document.createElement('canvas'), g = t.getContext('2d');
    const n = Math.ceil(taille * 1.5 * k);
    const police = `${n * 0.8}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    if (quoi.image) {
      t.width = t.height = n;
      const i = new Image();
      i.onload = () => g.drawImage(i, n * 0.08, n * 0.08, n * 0.84, n * 0.84);
      i.src = quoi.image;
    } else {
      g.font = police;
      t.width = Math.ceil(Math.max(n, g.measureText(quoi).width + n * 0.1)); t.height = n;
      g.font = police; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#3a0413';
      g.fillText(quoi, t.width / 2, n * 0.54);
    }
    timbres.set(quoi, t);
    return t;
  }

  function preparer() {
    const s = getComputedStyle(mot), corps = parseFloat(s.fontSize), largeur = parseFloat(s.fontStretch);
    const cadre = mot.getBoundingClientRect(), haut = corps * 0.26;   // place pour l'accent du É
    L = cadre.width; H = corps * 0.72 + haut;
    if (!L) return;
    k = Math.min(devicePixelRatio || 1, 2);
    toile.width = Math.round(L * k); toile.height = Math.round(H * k);
    toile.style.cssText = `left:${mot.offsetLeft}px;top:${mot.offsetTop - haut - corps * 0.04}px;width:${L}px;height:${H}px`;
    const base = haut + corps * (0.04 + 0.6475);
    lettres = new Path2D();
    const r = document.createRange(), noeud = mot.firstChild;
    [...'BIBAYÉ'].forEach((ch, i) => {
      r.setStart(noeud, i); r.setEnd(noeud, i + 1);
      lettres.addPath(lettre(ch, largeur, corps, r.getBoundingClientRect().left - cadre.left, base));
    });
    bordure = Math.max(1.5, corps * 0.012);
    taille = Math.max(20, Math.min(corps * 0.24, L * 0.085));
    timbres = new Map();
    graine = 7;
    const nb = Math.round(Math.min(150, Math.max(70, L * corps / (taille * taille) * 1.9)));
    foule = Array.from({ length: nb }, (_, i) => {
      const part = i / nb;                         // 0 : le tout premier, 1 : le dernier
      // d'abord des réactions, puis surtout des personnes
      const gens = hasard() < 0.15 + part * 0.6;
      const liste = gens ? COMMUNAUTE : REACTIONS;
      return {
        quoi: i === 0 ? '👍' : liste[Math.floor(hasard() * liste.length)],
        ne: NAISSANCES * Math.log(1 + part * 24) / Math.log(25),   // de plus en plus serrés
        duree: TRAVERSEE * (0.9 + hasard() * 0.25),
        y: 0.5 + (((i * 0.618) % 1) - 0.5) * (0.35 + 0.75 * Math.sqrt(part)),
        t: taille * (0.85 + hasard() * 0.35),
        phase: hasard() * 6.28,
      };
    });
    foule.forEach(p => timbre(p.quoi));
  }
  const FIN = NAISSANCES + TRAVERSEE * 1.2;

  function dessiner(t) {
    if (!lettres) return;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, L, H);
    if (t <= 0 || t >= FIN) return;                // avant et après : le nom reste plein
    c.save();
    c.clip(lettres);
    const bas = H * 0.26, plage = H * 0.74;
    for (const p of foule) {
      const a = (t - p.ne) / p.duree;
      if (a <= 0 || a >= 1) continue;
      const im = timbre(p.quoi), h = p.t * (0.6 + 0.75 * a), l = h * im.width / im.height;   // tout grandit en avançant
      const marge = Math.max(l, taille * 1.5);
      const x = -marge + (L + marge * 2) * (a * 0.8 + a * a * 0.2);
      const monte = 0.16 * (0.5 - a);              // la courbe monte, comme une croissance
      const y = bas + plage * (p.y + monte) + Math.sin(a * 9 + p.phase) * taille * 0.1;
      c.save();
      c.translate(x, y);
      c.rotate(Math.sin(a * 7 + p.phase) * 0.22);
      c.drawImage(im, -l / 2, -h / 2, l, h);
      c.restore();
    }
    // Un bord clair garde les lettres nettes
    c.strokeStyle = '#fff1ee'; c.lineWidth = bordure * 2;
    c.stroke(lettres);
    c.restore();
  }

  let temps = FIN, avant = 0, boucle = 0;
  const image = n => {
    temps += Math.min((n - avant) / 1000, 0.05);
    avant = n;
    dessiner(temps);
    boucle = temps < FIN ? requestAnimationFrame(image) : 0;
  };
  const passer = attente => {
    if (calme.matches) return;
    cancelAnimationFrame(boucle);
    temps = -attente;
    avant = performance.now();
    boucle = requestAnimationFrame(image);
  };
  const refaire = () => { preparer(); dessiner(temps); };
  new ResizeObserver(refaire).observe(mot);
  mot.addEventListener('click', () => passer(0));
  (document.fonts?.ready || Promise.resolve()).then(() => { refaire(); passer(0.8); });
  window.__vent = t => { cancelAnimationFrame(boucle); temps = t; dessiner(t); };
}
