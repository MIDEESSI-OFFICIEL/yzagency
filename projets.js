/* Les maquettes de projets se jouent quand elles arrivent à l'écran,
   et se remettent au début quand on les quitte. */
{
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  const projets = [...document.querySelectorAll('.projet')];

  // Le grand nom prend toute la largeur, comme sur le premier écran
  const ajuster = p => {
    const nom = p.querySelector('.nom');
    if (!nom) return;
    const H = p.clientHeight, L = p.clientWidth;
    const barre = document.getElementById('nav').offsetHeight;
    const marge = parseFloat(getComputedStyle(p.querySelector('.recit')).getPropertyValue('--marge')) || 0;
    const m = document.querySelector('.bas') ? parseFloat(getComputedStyle(document.querySelector('.bas')).paddingLeft) : marge;
    const accent = /[ÉÈ]/i.test(nom.textContent) ? 0.2 : 0;
    const h = window.remplirLigne(nom, L - m * 2, H * (L < 780 ? 0.2 : H < 640 ? 0.27 : 0.34));
    nom.style.left = m + 'px';
    nom.style.top = barre + H * 0.035 + h * accent + 'px';
  };
  const taille = new ResizeObserver(l => l.forEach(e => ajuster(e.target)));
  projets.forEach(p => taille.observe(p));
  document.fonts?.ready.then(() => projets.forEach(ajuster));

  // En place ? On joue. Recouvert ou loin ? On remet au début.
  const etat = () => {
    if (calme.matches) { projets.forEach(p => p.classList.remove('pret', 'joue')); return; }
    projets.forEach(p => {
      p.classList.add('pret');
      const suivant = p.nextElementSibling;
      const haut = p.getBoundingClientRect().top, H = innerHeight;
      const cache = suivant && suivant.getBoundingClientRect().top < H * 0.12;
      if (haut < H * 0.35 && !cache) p.classList.add('joue');
      else if (haut > H * 0.98 || (suivant && suivant.getBoundingClientRect().top <= 1)) p.classList.remove('joue', 'pret'), p.offsetWidth, p.classList.add('pret');
    });
  };
  let demande = 0;
  const suivre = () => { demande ||= requestAnimationFrame(() => { demande = 0; etat(); }); };
  addEventListener('scroll', suivre, { passive: true });
  addEventListener('resize', suivre);
  calme.addEventListener('change', etat);
  etat();
}
