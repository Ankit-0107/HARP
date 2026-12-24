"use client";
import { useEffect } from "react";
import Lenis from "lenis";

let activeLenis: Lenis | null = null;

/** Programmatically scrolls the window cleanly through Lenis when active so smooth UI jumps never stall. */
export function smoothScrollTo(top: number, instant = false) {
  if (typeof window === "undefined") return;
  if (activeLenis) {
    activeLenis.scrollTo(top, instant ? { immediate: true } : { duration: 0.65 });
    return;
  }
  window.scrollTo({ top, behavior: instant ? "auto" : "smooth" });
}

/** A11 — Lenis smooth scrolling (original: <html class="lenis">). Disabled for reduced-motion users. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.1, smoothWheel: true });
    activeLenis = lenis;
    return () => {
      if (activeLenis === lenis) activeLenis = null;
      lenis.destroy();
    };
  }, []);
  return null;
}
