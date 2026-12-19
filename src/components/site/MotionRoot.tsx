"use client";

import { useEffect } from "react";

/**
 * Switches scroll reveals on. One shared IntersectionObserver watches every
 * [data-reveal] element (including ones that stream in later or arrive with
 * a client-side navigation) and adds `is-in` the first time it is on screen.
 * Anything already scrolled past is shown at once. Renders nothing.
 */
export function MotionRoot() {
  useEffect(() => {
    const show = (el: Element) => el.classList.add("is-in");
    const all = (root: ParentNode) => root.querySelectorAll("[data-reveal]:not(.is-in)");

    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      all(document).forEach(show);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting || e.boundingClientRect.top < 0) {
            show(e.target);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );
    all(document).forEach((el) => io.observe(el));

    const mo = new MutationObserver((records) => {
      for (const r of records) {
        r.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return;
          if (n.matches("[data-reveal]:not(.is-in)")) io.observe(n);
          all(n).forEach((el) => io.observe(el));
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return null;
}
