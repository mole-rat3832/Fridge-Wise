import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { prefersReducedMotion } from './useTypewriter';

// Small effects for the Fridge Light pages, in plain React and CSS. Each one has a still final state
// for reduced motion, and none of them hides content from keyboard, touch or screen-reader users.

/** Spotlight cards: the glow follows the pointer. Spread the result onto the card. */
export function spotlight() {
  return {
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const r = e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
      e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
    },
  };
}

/**
 * Scroll-lit text: returns how many of `total` words are lit. Words light up as the paragraph moves
 * up the screen. With reduced motion (or no scrolling) every word is lit.
 */
export function useScrollLit<T extends HTMLElement>(total: number) {
  const ref = useRef<T | null>(null);
  const [lit, setLit] = useState(total);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) {
      setLit(total);
      return;
    }
    let frame = 0;
    const measure = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // 0 when the top of the text reaches 85% of the screen, 1 when its bottom passes 45%.
      const p = (vh * 0.85 - r.top) / (r.height + vh * 0.4);
      const n = Math.round(Math.min(1, Math.max(0, p)) * total);
      setLit((prev) => (prev === n ? prev : n));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [total]);
  return [ref, lit] as const;
}
