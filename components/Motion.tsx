"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// One small script that brings the page to life:
//  - headings, and anything marked data-reveal, animate in as they scroll into view
//  - children of data-stagger come in one after another
//  - data-count numbers count up
//  - the bar at the top fills as you read, a light follows the mouse, moving bands react to scrolling
export default function Motion() {
  const path = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ----- reveal on scroll -----
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          seen.unobserve(e.target);
          if (e.target instanceof HTMLElement && e.target.dataset.count) countUp(e.target);
        }),
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" },
    );
    const mark = (el: Element, variant: string, i = 0) => {
      if (el.closest(".hero-head")) return;
      if (!el.classList.contains("rv")) {
        (el as HTMLElement).style.setProperty("--i", String(i));
        el.classList.add("rv", `rv-${variant || "up"}`);
      }
      // watch it again if an earlier run marked it but never saw it arrive
      if (!el.classList.contains("in")) seen.observe(el);
    };
    if (!reduce) {
      document.querySelectorAll("[data-stagger]").forEach((group) => {
        const variant = (group as HTMLElement).dataset.stagger || "up";
        Array.from(group.children).forEach((child, i) => mark(child, variant, i));
      });
      document.querySelectorAll("[data-reveal]").forEach((el) => mark(el, (el as HTMLElement).dataset.reveal || "up"));
      document.querySelectorAll("main h2, footer h2").forEach((el) => mark(el, "up"));
      document.querySelectorAll(".cf-slot").forEach((el, i) => mark(el, "up", i));
      document.querySelectorAll("#inside ol > li").forEach((el, i) => mark(el, "left", i));
      document.querySelectorAll("#quote form").forEach((el) => mark(el, "flip"));
    }
    document.querySelectorAll("[data-count]").forEach((el) => {
      if (reduce) return;
      seen.observe(el);
    });

    function countUp(el: HTMLElement) {
      const target = Number(el.dataset.count);
      const from = Number(el.dataset.from ?? 0);
      const suffix = el.dataset.suffix ?? "";
      const plain = el.dataset.plain !== undefined; // years: no thousands separator
      const start = performance.now();
      const run = (t: number) => {
        const p = Math.min(1, (t - start) / 1600);
        const eased = 1 - Math.pow(1 - p, 4);
        const v = Math.round(from + (target - from) * eased);
        el.textContent = (plain ? String(v) : v.toLocaleString("en-IN")) + suffix;
        if (p < 1) requestAnimationFrame(run);
      };
      requestAnimationFrame(run);
    }

    // ----- reading bar and scroll-pushed bands -----
    // The two numbers are written straight onto the few elements that use them (the bar, the logo mark, the bands).
    // Written on <html> instead, every scroll frame made the browser restyle the whole page, which is what made phones stutter.
    const readers = document.getElementsByClassName("progress");
    const marks = document.getElementsByClassName("logo-mark");
    const bands = document.getElementsByClassName("band-push");
    let pageHeight = root.scrollHeight;
    const measure = () => (pageHeight = root.scrollHeight);
    const sized = new ResizeObserver(measure);
    sized.observe(document.body);
    let ticking = false;
    let lastRead = "";
    let lastPush = "";
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const max = pageHeight - window.innerHeight;
        const read = String(max > 0 ? Math.min(1, window.scrollY / max) : 0);
        const push = String(Math.round(window.scrollY * 0.12));
        if (read !== lastRead) {
          lastRead = read;
          for (let i = 0; i < readers.length; i++) (readers[i] as HTMLElement).style.setProperty("--read", read);
          for (let i = 0; i < marks.length; i++) (marks[i] as HTMLElement).style.setProperty("--read", read);
        }
        if (push !== lastPush) {
          lastPush = push;
          for (let i = 0; i < bands.length; i++) (bands[i] as HTMLElement).style.setProperty("--push", push);
        }
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // ----- light that follows the mouse -----
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      root.style.setProperty("--cx", `${e.clientX}px`);
      root.style.setProperty("--cy", `${e.clientY}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      seen.disconnect();
      sized.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, [path]);

  return <div className="progress" aria-hidden="true" />;
}