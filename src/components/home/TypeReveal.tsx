"use client";

import { useLayoutEffect, useRef } from "react";
import { Gem } from "lucide-react";

/**
 * "Type Reveal" — a photo opens up inside a word of the headline as the
 * section scrolls through the viewport, so the image reads as part of the
 * word rather than a figure beside it. Built with GSAP + ScrollTrigger
 * (free for commercial use since 2025), no paid template needed.
 */
export default function TypeReveal() {
  const sectionRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    let ctx: { revert: () => void } | undefined;

    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        if (!slotRef.current || !sectionRef.current) return;

        gsap.set(slotRef.current, {
          clipPath: "inset(0% 100% 0% 0%)",
          skewX: -14,
          scale: 0.85,
        });

        gsap.to(slotRef.current, {
          clipPath: "inset(0% 0% 0% 0%)",
          skewX: 0,
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            end: "top 20%",
            scrub: 0.6,
          },
        });
      }, sectionRef);
    })();

    return () => ctx?.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 sm:py-28"
    >
      <h2 className="font-display text-[9vw] leading-[1.05] text-ink sm:text-6xl md:text-7xl">
        Hecha para{" "}
        <span
          ref={slotRef}
          className="relative -mb-2 inline-flex h-[0.85em] w-[2.1em] translate-y-[0.12em] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-blush to-gold-light align-middle"
        >
          <Gem size={28} strokeWidth={1.2} className="text-white/90 sm:size-9" />
        </span>{" "}
        brillar
        <br />
        en tu día a día
      </h2>
    </section>
  );
}
