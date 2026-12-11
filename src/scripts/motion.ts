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

  Cursor dot
    The terracotta dot from the logo trails the pointer and opens into a ring over anything you can
    click. Fine pointers only, never under reduced motion; the system cursor stays as it is.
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

function setupCursorDot(): void {
  if (reduceMotion.matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.append(dot);

  const interactive = 'a, button, label, summary, input, select, textarea, [data-planet], [data-word]';
  let x = -100;
  let y = -100;
  let tx = x;
  let ty = y;
  let frame = 0;

  const loop = () => {
    x += (tx - x) * 0.22;
    y += (ty - y) * 0.22;
    dot.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(loop) : 0;
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      dot.classList.add('is-on');
      dot.classList.toggle('is-active', !!(e.target as Element | null)?.closest?.(interactive));
      if (!frame) frame = requestAnimationFrame(loop);
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => dot.classList.remove('is-on'));
}

setupReveal();
setupMagnetic();
setupCursorDot();
