/*
  Site-wide motion, loaded once by BaseLayout. Vanilla TS, no libraries.

  Reveal on scroll
    data-reveal            fade + 16px rise when the element enters the viewport
    data-reveal="clip"     clip-path wipe upwards, for big headlines
    data-reveal-stagger    reveals its direct children one after another (--stagger apart)
    Elements become visible once and stay. CSS lives in global.css; without JS (no .js class)
    and under prefers-reduced-motion everything is simply visible.

  In view
    data-inview            gets .is-inview when on screen; infographics hang their own animations off it

  Magnetic buttons
    data-magnetic          drifts a few pixels toward the pointer (fine pointers with hover only)
*/

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setupReveal(): void {
  document.querySelectorAll<HTMLElement>('[data-reveal-stagger]').forEach((group) => {
    Array.from(group.children).forEach((child, i) => (child as HTMLElement).style.setProperty('--i', String(i)));
  });

  const targets = document.querySelectorAll<HTMLElement>('[data-reveal], [data-reveal-stagger], [data-inview]');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible', 'is-inview'));
    return;
  }

  // A fully clipped element (data-reveal="clip" starts at inset 100%) never counts as intersecting,
  // because the observer honours the target's own clip-path. Watch its parent instead.
  const watched = new Map<Element, HTMLElement[]>();
  targets.forEach((el) => {
    const sentinel = el.dataset['reveal'] === 'clip' && el.parentElement ? el.parentElement : el;
    watched.set(sentinel, [...(watched.get(sentinel) ?? []), el]);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        watched.get(entry.target)?.forEach((el) => el.classList.add('is-visible', 'is-inview'));
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0 },
  );
  watched.forEach((_, sentinel) => observer.observe(sentinel));
}

function setupMagnetic(): void {
  if (reduceMotion.matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const strength = 6; // px at the button's edge

  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    let frame = 0;
    el.addEventListener('pointermove', (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 2 * strength;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 2 * strength;
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
    });
    el.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame);
      el.style.transform = '';
    });
  });
}

setupReveal();
setupMagnetic();
