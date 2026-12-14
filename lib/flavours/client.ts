"use client";

import { useEffect } from "react";

export function useReveal(threshold: number) {
  useEffect(() => {
    const nodes = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) entry.target.classList.add("is-revealed");
        }
      },
      { threshold },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [threshold]);
}
