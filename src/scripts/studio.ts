/*
  Connects the page to the 3D stage and owns every scene entrance.
  - The page is complete HTML first. The stage (React, three.js, models) is only downloaded near the first 3D view.
  - GSAP ScrollTrigger decides when things enter. DOM entrances animate the DOM; 3D entrances send a cue to the view.
  - No WebGL, or reduced motion: the composed resting frames stay as they are.
*/
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LIGHT, PLAY } from '@/stage/types';

gsap.registerPlugin(ScrollTrigger);

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const cue = (canvas: Element | null | undefined, name: string, detail: object = {}) => canvas?.dispatchEvent(new CustomEvent(name, { detail }));

/* ---------- 3D on demand ---------- */

function hasWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

const canvases = [...document.querySelectorAll<HTMLCanvasElement>('canvas[data-scene]')];
if (canvases.length > 0 && hasWebGL()) {
  const near = new IntersectionObserver((entries) => {
    const seen = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLCanvasElement);
    if (seen.length === 0) return;
    // The Reel row hides its neighbours from the observer on phones, so the whole row loads together.
    const ready = canvases.filter((c) => seen.includes(c) || seen.some((s) => s.closest('[data-phones]')?.contains(c)));
    ready.forEach((c) => near.unobserve(c));
    import('@/stage/mount').then(({ show }) => show(ready)).catch(() => undefined); // offline: the stills remain
  }, { rootMargin: '700px 0px' });

  // The opening has no 3D, so nothing is fetched until the visitor moves, unless a view is already on screen.
  const signals = ['scroll', 'pointerdown', 'pointermove', 'keydown'] as const;
  const start = () => {
    signals.forEach((s) => removeEventListener(s, start));
    canvases.forEach((c) => near.observe(c));
  };
  const loaded = () => {
    if (scrollY > 0 || canvases.some((c) => c.getBoundingClientRect().top < innerHeight)) start();
    else signals.forEach((s) => addEventListener(s, start, { passive: true }));
  };
  if (document.readyState === 'complete') loaded();
  else addEventListener('load', loaded, { once: true });
}

/* ---------- focus, hover and touch ---------- */

for (const item of document.querySelectorAll<HTMLElement>('[data-cue]')) {
  const canvas = item.querySelector('canvas');
  const kind = item.dataset['cue'];
  const on = () => !calm.matches && cue(canvas, PLAY, { on: true });
  const off = () => !calm.matches && kind === 'hold' && cue(canvas, PLAY, { on: false });
  if (kind === 'press') {
    item.addEventListener('click', on);
    continue;
  }
  item.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && on());
  item.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && off());
  item.addEventListener('pointerdown', (e) => e.pointerType !== 'mouse' && on());
  item.addEventListener('focusin', (e) => (e.target as Element).matches(':focus-visible') && on());
  item.addEventListener('focusout', off);
}

/* ---------- entrances ---------- */

/** Runs once when `target` enters. Skipped if it is already on screen, so nothing visible is ever hidden again. */
function onEnter(target: Element | null, start: string, prepare: () => () => void): void {
  if (!target || target.getBoundingClientRect().top < innerHeight) return;
  const run = prepare();
  ScrollTrigger.create({ trigger: target, start, once: true, onEnter: run });
}

function entrances(): void {
  const objects = document.querySelector('[data-objects]');
  onEnter(objects, 'top 62%', () => () => {
    objects!.querySelectorAll('canvas').forEach((c, i) => {
      const play = () => gsap.delayedCall(i * 0.18, () => cue(c, PLAY, { on: true }));
      if (c.dataset['live']) play();
      else c.addEventListener('stage:ready', play, { once: true });
    });
  });

  const phones = document.querySelector('[data-phones]');
  if (matchMedia('(min-width: 44rem)').matches) {
    onEnter(phones, 'top 72%', () => {
      const centre = phones!.querySelector('[data-phone="centre"]');
      const sides = phones!.querySelectorAll('[data-phone="left"], [data-phone="right"]');
      gsap.set([centre, ...sides], { y: 28, opacity: 0 });
      return () => {
        const move = { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity' };
        gsap.timeline().to(centre, move, 0).to(sides, move, 0.09);
      };
    });
  }

  // One light crosses the three screens, left to right, in 550ms.
  const devices = document.querySelector('[data-devices]');
  onEnter(devices, 'top 65%', () => {
    const screens = [...devices!.querySelectorAll('canvas')];
    let entered = false;
    screens.forEach((c) => c.addEventListener('stage:ready', () => !entered && cue(c, LIGHT, { hold: true }), { once: true }));
    return () => {
      entered = true;
      screens.forEach((c, i) => c.dataset['live'] && cue(c, LIGHT, { duration: 0.31, delay: i * 0.12 }));
    };
  });

  document.querySelectorAll('[data-chart]').forEach((chart) =>
    onEnter(chart, 'top 82%', () => {
      gsap.set(chart, { clipPath: 'inset(0 100% 0 0)' });
      return () => gsap.to(chart, { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'power1.inOut', clearProps: 'clipPath' });
    }),
  );

  document.querySelectorAll('[data-steps] > li').forEach((step) =>
    onEnter(step, 'top 86%', () => {
      gsap.set(step, { y: 16, opacity: 0 });
      return () => gsap.to(step, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out', clearProps: 'transform,opacity' });
    }),
  );
}

if (!calm.matches) entrances();

/* ---------- the Reel carousel on narrow screens ---------- */

const row = document.querySelector<HTMLElement>('[data-phones]');
if (row) {
  const slides = [...row.children] as HTMLElement[];
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-reel]')];
  const label = document.querySelector('[data-reel-status]');
  let at = 0;
  const update = (n: number) => {
    if (n !== at && label) label.textContent = `Reel ${n + 1} of ${slides.length}`;
    at = n;
    buttons.forEach((b) => (b.disabled = b.dataset['reel'] === '-1' ? n === 0 : n === slides.length - 1));
  };
  update(0);
  row.addEventListener('scroll', () => {
    const middle = row.scrollLeft + row.clientWidth / 2;
    const distance = slides.map((s) => Math.abs(s.offsetLeft + s.offsetWidth / 2 - row.offsetLeft - middle));
    update(distance.indexOf(Math.min(...distance)));
  }, { passive: true });
  buttons.forEach((b) => b.addEventListener('click', () => {
    const next = slides[at + Number(b.dataset['reel'])];
    next?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  }));
}
