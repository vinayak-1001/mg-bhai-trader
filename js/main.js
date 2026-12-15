/* MG Bhai Trader — animations (Lenis smooth scroll + GSAP ScrollTrigger) */

// ====== APNA NUMBER / EMAIL YAHAN BADLO (sirf yahi 2 lines) ======
const CONFIG = {
  whatsapp: '919916953599',            // country code + number, no + or spaces
  email: 'pandulevinayak19@gmail.com',
};
// ==================================================================

const waText = encodeURIComponent('Hey, I want to enroll in the course');
document.querySelectorAll('[data-wa]').forEach(a => { a.href = `https://wa.me/${CONFIG.whatsapp}?text=${waText}`; a.target = '_blank'; a.rel = 'noopener'; });
document.querySelectorAll('[data-wa-text]').forEach(el => el.textContent = '+' + CONFIG.whatsapp.replace(/^(\d{2})(\d{5})(\d{5})$/, '$1 $2 $3'));
document.querySelectorAll('[data-mail]').forEach(a => a.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('MG Course enquiry')}`);
document.querySelectorAll('[data-mail-text]').forEach(el => el.textContent = CONFIG.email);

gsap.registerPlugin(ScrollTrigger);

// ---- Smooth scroll (same library Spyker uses) ----
const lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

// ---- Wrap .split text lines for reveal ----
document.querySelectorAll('.split').forEach(el => {
  el.innerHTML = el.innerHTML.split('<br>').map(l => `<span class="line"><span>${l.trim()}</span></span>`).join('');
});

const ease = 'expo.out';

// ---- Intro loader: logo fades in, black panel rises, loader leaves ----
function intro() {
  const loader = document.querySelector('.loader');
  const tl = gsap.timeline();
  if (!loader || sessionStorage.getItem('mg-intro')) {
    if (loader) loader.remove();
    return tl.add(heroIn());
  }
  sessionStorage.setItem('mg-intro', '1');
  lenis.stop();
  tl.to('.loader__logo', { opacity: 1, duration: 1, ease: 'power2.out' })
    .to('.loader__panel', { height: '100%', duration: 1.1, ease: 'expo.inOut' }, '+=0.3')
    .to('.loader__logo', { color: '#fff', y: '-38vh', scale: .4, duration: 1.1, ease: 'expo.inOut' }, '<')
    .to('.loader', { opacity: 0, duration: .5, onComplete: () => { loader.remove(); lenis.start(); } })
    .add(heroIn(), '-=0.4');
  return tl;
}

function heroIn() {
  const tl = gsap.timeline();
  tl.to('.hero .line > span, .page-hero .line > span', { y: 0, duration: 1.4, stagger: .12, ease })
    .from('.hero [data-in], .page-hero [data-in]', { opacity: 0, y: 30, duration: 1, stagger: .1, ease }, '-=1.1')
    .from('.card3d', { opacity: 0, y: 40, scale: .92, duration: 1.6, ease }, 0)
    .from('.card3d__floor', { opacity: 0, scale: .6, duration: 1.6, ease }, 0.2);
  return tl;
}

// ---- 3D character: the turning lives in js/character.js ----
const card = document.querySelector('.card3d');
if (card) {
  gsap.to('.hero__text', { yPercent: -20, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}

// ---- Generic scroll reveals ----
gsap.utils.toArray('[data-reveal]').forEach(el => {
  gsap.to(el, { opacity: 1, y: 0, duration: 1.2, ease, scrollTrigger: { trigger: el, start: 'top 88%' } });
});
gsap.utils.toArray('.section .split, .motto .split, .reviews .split, .footer .split').forEach(el => {
  gsap.to(el.querySelectorAll('.line > span'), { y: 0, duration: 1.3, stagger: .1, ease, scrollTrigger: { trigger: el, start: 'top 85%' } });
});

// ---- Clip-path expand (Spyker "NULLA TENACI" block) ----
const motto = document.querySelector('.motto');
if (motto) {
  gsap.to(motto, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: motto, start: 'top 90%', end: 'top 10%', scrub: true } });
  gsap.from('.motto__chart path', { strokeDashoffset: 3000, ease: 'none', scrollTrigger: { trigger: motto, start: 'top 80%', end: 'bottom 60%', scrub: true } });
}

// ---- Marquee ----
document.querySelectorAll('.marquee__track').forEach(t => {
  t.innerHTML += t.innerHTML;
  gsap.to(t, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
});

// ---- Reviews: glass cards slide sideways; they slow to a stop on hover, while a video plays and while a review is open ----
const rTrack = document.querySelector('.reviews__track');
if (rTrack) {
  const rail = rTrack.parentElement, one = rTrack.innerHTML, dlg = document.querySelector('.rdialog');
  for (let i = 0; i < 8 && rTrack.scrollWidth < innerWidth * 1.5; i++) rTrack.innerHTML += one;   // enough cards to fill the screen
  rTrack.innerHTML += rTrack.innerHTML;                                                             // two equal halves -> seamless loop
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const roll = still ? null : gsap.to(rTrack, { xPercent: -50, duration: rTrack.children.length * 5, ease: 'none', repeat: -1 });
  let hovering = false;
  const sync = () => {
    const stop = hovering || rTrack.querySelector('.is-playing') || (dlg && dlg.open);
    if (roll) gsap.to(roll, { timeScale: stop ? 0 : 1, duration: .6, overwrite: true });
  };
  rail.addEventListener('pointerenter', () => { hovering = true; sync(); });
  rail.addEventListener('pointerleave', () => { hovering = false; sync(); });
  // long Discord reviews: fade the end and show "Read full review"
  const markCut = () => rTrack.querySelectorAll('.review--text').forEach(c => {
    c.classList.remove('is-cut'); const t = c.querySelector('.review__text');
    c.classList.toggle('is-cut', t.scrollHeight > t.clientHeight + 2);
  });
  markCut(); document.fonts.ready.then(markCut); addEventListener('resize', markCut);
  rTrack.addEventListener('click', e => {
    const more = e.target.closest('.review__more');
    if (more && dlg) {
      dlg.querySelector('.rdialog__body').innerHTML = more.closest('.review').innerHTML;
      dlg.showModal(); lenis.stop(); sync(); return;
    }
    const btn = e.target.closest('.review__play'); if (!btn) return;
    const v = btn.closest('.review').querySelector('video');
    rTrack.querySelectorAll('video').forEach(o => { if (o !== v) o.pause(); });
    v.controls = true; v.play();
  });
  if (dlg) {
    dlg.querySelector('.rdialog__close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });   // click outside the box
    dlg.addEventListener('close', () => { lenis.start(); sync(); });
  }
  rTrack.addEventListener('play', e => { e.target.closest('.review').classList.add('is-playing'); sync(); }, true);
  const stopped = e => { e.target.closest('.review').classList.remove('is-playing'); sync(); };
  rTrack.addEventListener('pause', stopped, true);
  rTrack.addEventListener('ended', stopped, true);
}

// ---- One page: menu links glide to their section; the underline follows the section on screen ----
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const id = a.getAttribute('href'); if (id.length < 2) return;
  const target = document.querySelector(id); if (!target) return;
  e.preventDefault();
  lenis.scrollTo(target, { duration: 1.4 });
  history.replaceState(null, '', id);
});
const spyIds = ['home', 'course', 'reviews', 'contact'].filter(id => document.getElementById(id));
const navLinks = [...document.querySelectorAll('.nav__links a')];
const spy = () => {
  let current = spyIds[0];
  spyIds.forEach(id => { if (document.getElementById(id).getBoundingClientRect().top <= innerHeight * .45) current = id; });
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
};
if (spyIds.length) { lenis.on('scroll', spy); ['scroll', 'resize', 'load', 'hashchange'].forEach(ev => addEventListener(ev, spy, { passive: true })); spy(); }

// ---- Topic rows stagger ----
gsap.utils.toArray('.topic').forEach((row, i) => {
  gsap.from(row, { opacity: 0, x: -60, duration: 1.1, ease, scrollTrigger: { trigger: row, start: 'top 90%' } });
});

// ---- Counter ----
document.querySelectorAll('[data-count]').forEach(el => {
  const obj = { v: 0 };
  gsap.to(obj, { v: +el.dataset.count, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 85%' }, onUpdate: () => el.textContent = Math.round(obj.v).toLocaleString('en-IN') });
});

// ---- Page leave transition (black panel) ----
document.querySelectorAll('a[href$=".html"]').forEach(a => {
  a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    const cover = document.createElement('div');
    cover.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:0;background:#101010;z-index:200';
    document.body.appendChild(cover);
    gsap.to(cover, { height: '100%', duration: .7, ease: 'expo.inOut', onComplete: () => location.href = a.href });
  });
});
window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });

intro();
