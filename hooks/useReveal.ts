"use client";
import { useRef, useState, useEffect } from "react";
import type { CSSProperties, RefObject } from "react";

export function useReveal(threshold = 0.15): [RefObject<HTMLElement>, boolean] {
  const ref = useRef<HTMLElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, vis];
}

const ease = "cubic-bezier(0.16,1,0.3,1)";
const spring = "cubic-bezier(0.34,1.56,0.64,1)";

export const revealUp = (vis: boolean, delay = 0): CSSProperties => ({
  opacity: vis ? 1 : 0,
  transform: vis ? "translateY(0)" : "translateY(32px)",
  transition: `opacity 0.7s ${ease} ${delay}s, transform 0.7s ${ease} ${delay}s`,
});

export const revealLeft = (vis: boolean, delay = 0): CSSProperties => ({
  opacity: vis ? 1 : 0,
  transform: vis ? "translateX(0)" : "translateX(-40px)",
  transition: `opacity 0.7s ${ease} ${delay}s, transform 0.7s ${ease} ${delay}s`,
});

export const revealRight = (vis: boolean, delay = 0): CSSProperties => ({
  opacity: vis ? 1 : 0,
  transform: vis ? "translateX(0)" : "translateX(40px)",
  transition: `opacity 0.7s ${ease} ${delay}s, transform 0.7s ${ease} ${delay}s`,
});

export const revealScale = (vis: boolean, delay = 0): CSSProperties => ({
  opacity: vis ? 1 : 0,
  transform: vis ? "scale(1)" : "scale(0.92)",
  filter: vis ? "blur(0px)" : "blur(6px)",
  transition: `opacity 0.7s ${ease} ${delay}s, transform 0.7s ${ease} ${delay}s, filter 0.7s ${ease} ${delay}s`,
});

export const revealPop = (vis: boolean, delay = 0): CSSProperties => ({
  opacity: vis ? 1 : 0,
  transform: vis ? "scale(1) translateY(0)" : "scale(0.85) translateY(16px)",
  transition: `opacity 0.5s ${spring} ${delay}s, transform 0.5s ${spring} ${delay}s`,
});
