{
const $ = s => document.querySelector(s), T = window.TENUES, TEL = '22667643896';
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, props = {}, ...enfants) => { const e = Object.assign(document.createElement(tag), props); e.append(...enfants); return e; };
const photo = (f, petit) => `img/${f}${petit ? '-p' : ''}.webp`;
const garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

/* ---------- Carte d'une tenue ---------- */
function carte(t, grand) {
  const im = el('span', { className: 'im' });
  t.photos.slice(0, 2).forEach(([f], i) => {
    const g = el('img', { src: photo(f, !grand), alt: i ? '' : t.nom, loading: 'lazy', decoding: 'async', width: 420, height: 630 });
    if (!i || matchMedia('(hover:hover)').matches) im.append(g);
  });
  const b = el('button', { className: 'carte' + (grand ? ' grand' : ''), type: 'button' }, im, el('b', { textContent: t.nom }));
  b.onclick = () => ouvrir(t);
  return b;
}

/* ---------- Ouverture : la femme aux ailes ---------- */
const LOOKS = [
  ['0S7A1122', 'fuchsia', 'EP01', '#9c2460'], ['0S7A1134', 'turquoise', 'EP04', '#14707c'], ['0S7A1079', 'violet', 'EP06', '#5b2f9c'],
  ['0D0A0060', 'vert', 'EP07', '#6b7a12'], ['0S7A1448', 'beige', 'EP05', '#a8702c']];
const DIM = { '0S7A1122': [567, 1150], '0S7A1134': [444, 1150], '0S7A1079': [807, 1150], '0D0A0060': [515, 1150], '0S7A1448': [554, 1150] };
let ici = 0, occupe = false;
const femmes = $('#femmes'), tissus = [...document.querySelectorAll('.tissus')];
LOOKS.forEach(([f, tissu], i) => {
  const im = el('img', { alt: i ? '' : 'Modèle en robe de dentelle fuchsia, avec des ailes de papillon dans le même tissu', width: DIM[f][0], height: DIM[f][1] });
  if (!i) im.src = `img/cut-${f}.webp`; else im.dataset.src = `img/cut-${f}.webp`;
  femmes.append(im);
  tissus.forEach(g => { const n = document.createElementNS('http://www.w3.org/2000/svg', 'image'); n.setAttribute('width', 506); n.setAttribute('height', 620); n.setAttribute('preserveAspectRatio', 'xMidYMid slice'); n[i ? 'dataset' : 'style'] && (i ? n.dataset.src = `tissu/${tissu}.webp` : n.setAttribute('href', `tissu/${tissu}.webp`)); g.append(n); });
});
const tout = () => document.querySelectorAll('#scene [data-src]').forEach(n => { n.tagName === 'IMG' ? n.src = n.dataset.src : n.setAttribute('href', n.dataset.src); n.removeAttribute('data-src'); });
function montrer(i) {
  ici = i; [...femmes.children].forEach((x, k) => x.classList.toggle('on', k === i)); tissus.forEach(g => [...g.children].forEach((x, k) => x.classList.toggle('on', k === i)));
  $('.halo').style.setProperty('--lueur', LOOKS[i][3]); $('#etiquette').textContent = T.find(t => t.id === LOOKS[i][2]).nom;
}
montrer(0);
$('#etiquette').onclick = () => ouvrir(T.find(t => t.id === LOOKS[ici][2]));
addEventListener('load', () => setTimeout(tout, 600));

let repos;
function battre() {
  const i = (ici + 1) % LOOKS.length;
  if (calme || !window.gsap) { tout(); return montrer(i); }
  if (occupe) return; occupe = true; tout(); repos && repos.pause();
  const im = femmes.children[i];
  Promise.race([im.decode().catch(() => {}), new Promise(r => setTimeout(r, 1500))]).then(() => {
    gsap.timeline({ onComplete() { occupe = false; repos && repos.invalidate().restart(); } })
      .to('.droite', { rotateY: -88, duration: .5, ease: 'power2.in' }).to('.gauche', { rotateY: 88, duration: .5, ease: 'power2.in' }, '<')
      .to(femmes, { opacity: 0, y: 14, duration: .28, ease: 'power1.in' }, '-=.28')
      .add(() => montrer(i))
      .fromTo(femmes, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .55, ease: 'power2.out' })
      .to('.droite', { rotateY: -6, duration: 1, ease: 'back.out(1.6)' }, '<').to('.gauche', { rotateY: 6, duration: 1, ease: 'back.out(1.6)' }, '<');
  });
}
let tours = 0; $('#battre').onclick = () => { tours = 99; battre(); };

/* ---------- Univers ---------- */
const UNIVERS = [
  { id: 'abaya', nom: 'Abayas', texte: 'Un tombé fluide qui accompagne chacun de vos pas.', f: '0S7A1365', fond: '#bfd3f2', encre: '#1d2b4d' },
  { id: 'dentelle', nom: 'Dentelle', texte: 'Pour ces moments que l’on n’oublie pas.', f: '0S7A1122', fond: '#f4b3cf', encre: '#5c0a33' },
  { id: 'ceremonie', nom: 'Cérémonie', texte: 'Briller, sans jamais renoncer à sa pudeur.', f: '0D0A0155', fond: '#9d0d22', encre: '#fff0dc' },
  { id: 'quotidien', nom: 'Quotidien', texte: 'Des ensembles assortis, pour être belle chaque jour.', f: '0S7A1239', fond: '#f2b75c', encre: '#3a1d08' }];
UNIVERS.forEach(u => {
  const s = el('article', { className: 'volet' }); s.style.cssText = `background:${u.fond};color:${u.encre};--b:${u.encre};--bt:${u.fond}`;
  const b = el('button', { className: 'btn', type: 'button', textContent: 'Voir les ' + T.filter(t => t.univers === u.id).length + ' tenues' });
  b.onclick = () => { filtre.univers = u.id; filtre.couleur = ''; dessiner(true); $('#collection').scrollIntoView(); };
  s.append(el('div', { className: 'photo' }, el('div', {}, el('img', { src: `img/univers-${u.f}.webp`, alt: 'Modèle ' + u.nom, loading: 'lazy', width: 1000, height: 1230 }))), el('div', {}, el('h2', { textContent: u.nom }), el('p', { textContent: u.texte }), b));
  $('#univers').append(s);
});

/* ---------- Collection et filtres ---------- */
const COULEURS = { rose: '#d8417f', rouge: '#9b1526', violet: '#7446b8', bleu: '#3d76c9', vert: '#7f9a3a', jaune: '#f0cf58', beige: '#dfae6c', marron: '#5d3424', gris: '#98919a', blanc: '#ffffff', noir: '#1b1718' };
const filtre = { univers: '', couleur: '' }; let complet = false;
[['', 'Toutes'], ...UNIVERS.map(u => [u.id, u.nom])].forEach(([id, n]) => { const b = el('button', { type: 'button', textContent: n }); b.dataset.v = id; b.onclick = () => { filtre.univers = id; dessiner(true); }; $('#filtres').append(b); });
Object.entries(COULEURS).forEach(([n, c]) => { const i = el('i'); i.style.setProperty('--c', c); const b = el('button', { type: 'button', title: n }, i); b.setAttribute('aria-label', 'Couleur ' + n); b.dataset.v = n; b.onclick = () => { filtre.couleur = filtre.couleur === n ? '' : n; dessiner(true); }; $('#teintes').append(b); });
function dessiner(change) {
  const l = T.filter(t => (!filtre.univers || t.univers === filtre.univers) && (!filtre.couleur || t.couleur === filtre.couleur));
  const filtree = filtre.univers || filtre.couleur, n = complet || filtree ? l.length : 13;
  document.querySelectorAll('#filtres button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === filtre.univers));
  document.querySelectorAll('#teintes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === filtre.couleur));
  $('#compte').textContent = l.length ? l.length + (l.length > 1 ? ' tenues' : ' tenue') : '';
  const g = $('#grille'); g.replaceChildren(...l.slice(0, n).map((t, i) => carte(t, !filtree && i % 13 === 0)));
  if (!l.length) g.append(el('p', { textContent: 'Aucune tenue dans cette couleur pour cet univers. Touchez la couleur à nouveau pour l’enlever.' }));
  $('#plus').parentNode.hidden = n >= l.length; $('#plus').textContent = `Voir les ${l.length} tenues`;
  if (change && window.gsap && !calme) gsap.from(g.children, { opacity: 0, y: 26, duration: .5, stagger: .035, ease: 'power2.out', clearProps: 'all' });
  window.ScrollTrigger && ScrollTrigger.refresh();
}
$('#plus').onclick = () => { complet = true; dessiner(); };
dessiner();

/* ---------- Fiche ---------- */
const fiche = $('#fiche'), defile = $('#fPhotos'); let courante;
function ouvrir(t) {
  courante = t; $('#fNom').textContent = t.nom; $('#fRef').textContent = 'Référence ' + t.id; $('#fTexte').textContent = t.texte; $('#fTaille').selectedIndex = 0; $('#fAjout').textContent = 'Ajouter à ma sélection';
  defile.replaceChildren(...t.photos.map(([f], i) => el('img', { src: photo(f), alt: `${t.nom}, vue ${i + 1}`, loading: i ? 'lazy' : 'eager', width: 880, height: 1320 })));
  const v = T.filter(x => x.univers === t.univers && x !== t), d = T.indexOf(t); $('#fVoisines').replaceChildren(...[0, 1, 2].map(i => carte(v[(d + i) % v.length])));
  if (!fiche.open) fiche.showModal(); defile.scrollLeft = 0; fiche.scrollTop = 0; $('.infos').scrollTop = 0; place();
}
const rang = () => Math.round(defile.scrollLeft / defile.clientWidth) || 0;
const place = () => { $('#fPos').textContent = `${rang() + 1} sur ${courante.photos.length}`; $('.nav').hidden = courante.photos.length < 2; };
const aller = d => { const n = courante.photos.length; defile.scrollTo({ left: ((rang() + d + n) % n) * defile.clientWidth, behavior: calme ? 'auto' : 'smooth' }); };
defile.addEventListener('scroll', place, { passive: true }); $('#fPrec').onclick = () => aller(-1); $('#fSuiv').onclick = () => aller(1);
fiche.addEventListener('keydown', e => { if (e.target.tagName === 'SELECT') return; if (e.key === 'ArrowRight') aller(1); if (e.key === 'ArrowLeft') aller(-1); });
document.querySelectorAll('dialog').forEach(d => { d.querySelector('.fermer').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); });

/* ---------- Sélection et commande ---------- */
let sel = lire('ep-selection', []).filter(x => T.some(t => t.id === x.id)); const panier = $('#panier');
function majSac() {
  garder('ep-selection', sel); $('#nb').textContent = sel.length;
  $('#pListe').replaceChildren(...sel.map((x, i) => { const t = T.find(y => y.id === x.id), b = el('button', { type: 'button', textContent: '×' }); b.setAttribute('aria-label', 'Retirer ' + t.nom); b.onclick = () => { sel.splice(i, 1); majSac(); }; return el('div', { className: 'ligne' }, el('img', { src: photo(t.photos[0][0], 1), alt: '', width: 76, height: 104 }), el('div', {}, el('b', { textContent: t.nom }), 'Taille : ' + x.taille), b); }));
  if (!sel.length) $('#pListe').append(el('p', { textContent: 'Votre sélection est vide. Ouvrez une tenue pour l’ajouter.' }));
  $('#pEnvoi').hidden = !sel.length; $('#pEnvoi').style.display = sel.length ? '' : 'none';
  const m = 'Bonjour Effet Papillon, voici ma sélection :\n' + sel.map(x => `→ ${T.find(t => t.id === x.id).nom} (réf. ${x.id}), taille : ${x.taille}`).join('\n') + '\nPouvez-vous me confirmer la disponibilité et le tarif ?';
  $('#pEnvoi').href = `https://wa.me/${TEL}?text=${encodeURIComponent(m)}`;
}
majSac(); const voir = () => panier.showModal(); $('#ouvrirSac').onclick = voir; $('#voirSac').onclick = voir;
$('#fAjout').onclick = e => {
  sel.push({ id: courante.id, taille: $('#fTaille').value }); majSac(); const r = e.target.getBoundingClientRect(); e.target.textContent = 'Ajoutée à votre sélection';
  if (calme || !window.gsap) return; fiche.close(); $('.tete').classList.remove('cache');
  const c = $('#nb').getBoundingClientRect(), v = el('div', { className: 'vol', innerHTML: '<svg viewBox="-50 -34 100 68"><path d="M0 2C4-14 16-32 34-31C48-30 48-14 40-5C34 2 14 4 0 2ZM0 4C12 6 28 10 30 20C31 30 18 32 11 25C5 19 2 10 0 4Z" fill="currentColor"/><path d="M0 2C-4-14-16-32-34-31C-48-30-48-14-40-5C-34 2-14 4 0 2ZM0 4C-12 6-28 10-30 20C-31 30-18 32-11 25C-5 19-2 10 0 4Z" fill="currentColor"/></svg>' });
  document.body.append(v); const x = r.left + r.width / 2, y = Math.min(r.top, innerHeight - 80);
  gsap.timeline({ onComplete: () => v.remove() }).set(v, { x, y, scale: 1.3 }).to(v, { keyframes: [{ x: x - 90, y: y - 130, rotate: -24 }, { x: x + 60, y: y * .45, rotate: 20 }, { x: c.left - 20, y: c.top - 8, rotate: 0, scale: .45 }], duration: 1.7, ease: 'sine.inOut' }).fromTo('#nb', { scale: 1.9 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.4)' });
};

/* ---------- Trouver ma tenue ---------- */
const OCC = [['Un mariage', ['ceremonie', 'dentelle']], ['Une fête en famille', ['dentelle', 'ceremonie']], ['La mosquée', ['abaya']], ['Le travail', ['quotidien', 'abaya']], ['Tous les jours', ['quotidien']]];
const TON = [['Douces', ['beige', 'bleu', 'blanc', 'gris', 'jaune', 'violet']], ['Vives', ['rose', 'rouge', 'vert', 'jaune', 'bleu', 'violet']], ['Profondes', ['noir', 'marron', 'rouge', 'gris', 'bleu', 'vert']]];
const rep = { o: 0, t: 0 };
[['#occasion', OCC, 'o'], ['#ton', TON, 't']].forEach(([s, l, k]) => l.forEach(([n], i) => { const b = el('button', { type: 'button', textContent: n }); b.onclick = () => { rep[k] = i; proposer(true); }; $(s).append(b); }));
function proposer(anime) {
  [['#occasion', 'o'], ['#ton', 't']].forEach(([s, k]) => [...$(s).children].forEach((b, i) => b.setAttribute('aria-pressed', i === rep[k])));
  const u = OCC[rep.o][1], c = TON[rep.t][1]; const l = T.filter(t => u.includes(t.univers)).map(t => [t, (c.includes(t.couleur) ? 10 - c.indexOf(t.couleur) : -10) - u.indexOf(t.univers) * 3]).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
  $('#resultat').replaceChildren(...l.map(t => carte(t))); if (anime && window.gsap && !calme) gsap.from('#resultat .carte', { opacity: 0, y: 20, duration: .45, stagger: .06, clearProps: 'all' });
}
proposer();

/* ---------- Film ---------- */
const video = $('#video'); $('#jouer').onclick = () => { video.controls = true; video.play().then(() => $('.cadre').classList.add('joue')).catch(() => {}); };

/* ---------- En-tête ---------- */
let avant = 0; addEventListener('scroll', () => { const y = scrollY; $('.tete').classList.toggle('pleine', y > innerHeight * .3); $('.tete').classList.toggle('cache', y > avant + 4 && y > innerHeight); if (Math.abs(y - avant) > 4) avant = y; }, { passive: true });

/* ---------- Mouvement ---------- */
const mots = $('#manifeste'); mots.replaceChildren(...mots.textContent.split(' ').flatMap(m => [el('span', { textContent: m }), ' ']));
if (!window.gsap || calme) document.documentElement.classList.add('sansjs');
else {
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.set('.droite', { rotateY: -80 }); gsap.set('.gauche', { rotateY: 80 });
  gsap.timeline({ onComplete() { repos = gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 2.1, ease: 'sine.inOut' } }).to('.droite', { rotateY: -30 }).to('.gauche', { rotateY: 30 }, '<'); } })
    .from(femmes, { y: 50, opacity: 0, duration: .9, ease: 'power2.out' }).to('.droite', { rotateY: -4, duration: 1.5, ease: 'elastic.out(1,.6)' }, .25).to('.gauche', { rotateY: 4, duration: 1.5, ease: 'elastic.out(1,.6)' }, .25);
  let vu = true; new IntersectionObserver(([e]) => { vu = e.isIntersecting; repos && (vu ? repos.resume() : repos.pause()); }).observe($('.hero'));
  setInterval(() => { if (vu && !document.hidden && scrollY < 40 && !document.querySelector('dialog[open]') && tours < LOOKS.length) { tours++; battre(); } }, 5200);
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=75%', pin: true, scrub: .4 } })
    .to('.dire,.etiquette', { opacity: 0, y: -40, duration: .35 }).to('#ailes', { scale: 2.5, duration: 1, ease: 'power1.in' }, 0).to('#femmes img', { scale: 1.12, duration: 1 }, 0).to('#voile', { opacity: 1, duration: .4 }, .6);
  gsap.to('.manifeste span', { opacity: 1, stagger: .1, scrollTrigger: { trigger: '.manifeste', start: 'top 72%', end: 'bottom 62%', scrub: .4 } });
  document.querySelectorAll('.volet').forEach(v => gsap.from(v.querySelector('.photo div'), { scale: .72, rotate: -9, scrollTrigger: { trigger: v, start: 'top 90%', end: 'top 5%', scrub: .4 } }));
  gsap.from('.cadre', { scale: .86, scrollTrigger: { trigger: '.film', start: 'top 90%', end: 'top 20%', scrub: .4 } });
}
}
