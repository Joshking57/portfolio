"use client";

// Decorative liquid-glass layer. Sits behind all content and never intercepts input.
// A tiny passive pointer effect and one IntersectionObserver keep motion lightweight.
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// x, y, size, delay, duration, colour variant
const PARTICLES = [
  ["8%", "18%", "3px", "0s", "18s", "cyan"],
  ["17%", "72%", "2px", "-4s", "22s", "teal"],
  ["29%", "42%", "3px", "-9s", "20s", "cyan"],
  ["38%", "84%", "2px", "-2s", "24s", "teal"],
  ["47%", "12%", "2px", "-12s", "19s", "cyan"],
  ["56%", "63%", "3px", "-6s", "21s", "teal"],
  ["64%", "30%", "2px", "-15s", "23s", "cyan"],
  ["73%", "78%", "3px", "-3s", "18s", "teal"],
  ["82%", "46%", "2px", "-10s", "25s", "cyan"],
  ["91%", "20%", "3px", "-7s", "20s", "teal"],
  ["12%", "92%", "2px", "-13s", "22s", "cyan"],
  ["87%", "88%", "2px", "-5s", "19s", "teal"],
];

const REVEAL_SELECTOR = [
  ".card",
  ".inq-service-card",
  ".inq-summary section",
  ".about > div",
  ".contact > *",
  ".detail .player",
].join(", ");

const SECTION_IDS = ["portfolio", "about", "pricing", "contact"];

export default function LiquidBackground() {
  const pointerRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const cleanups = [];

    // Soft, throttled light that follows the cursor behind the glass.
    if (fine && !reduce && pointerRef.current) {
      const node = pointerRef.current;
      let frame = 0;
      let x = window.innerWidth / 2;
      let y = window.innerHeight * 0.38;
      const onMove = (event) => {
        x = event.clientX;
        y = event.clientY;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          node.style.setProperty("--px", `${x}px`);
          node.style.setProperty("--py", `${y}px`);
          frame = 0;
        });
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      cleanups.push(() => {
        window.removeEventListener("pointermove", onMove);
        if (frame) cancelAnimationFrame(frame);
      });
    }

    // Reveal content gently as it enters the viewport. If JS is unavailable
    // the content simply stays visible — no hidden-by-default content.
    if (!reduce && "IntersectionObserver" in window) {
      const targets = Array.from(document.querySelectorAll(REVEAL_SELECTOR)).filter(
        (el) => !el.dataset.revealDone
      );
      targets.forEach((el) => el.classList.add("reveal-pending"));

      const revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const el = entry.target;
            el.dataset.revealDone = "1";
            el.classList.add("reveal-in");
            revealObserver.unobserve(el);
            window.setTimeout(() => el.classList.remove("reveal-pending", "reveal-in"), 900);
          }
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      targets.forEach((el) => revealObserver.observe(el));
      cleanups.push(() => revealObserver.disconnect());
    }

    // Premium active indicator on the floating navigation.
    if ("IntersectionObserver" in window) {
      const links = Array.from(document.querySelectorAll(".nav a"));
      if (links.length) {
        const navObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const active = `/#${entry.target.id}`;
              links.forEach((link) =>
                link.classList.toggle("is-current", link.getAttribute("href") === active)
              );
            }
          },
          { threshold: 0.4 }
        );
        SECTION_IDS.map((id) => document.getElementById(id))
          .filter(Boolean)
          .forEach((el) => navObserver.observe(el));
        cleanups.push(() => navObserver.disconnect());
      }
    }

    return () => cleanups.forEach((fn) => fn());
  }, [pathname]);

  return (
    <div className="liquid-bg" aria-hidden="true">
      <span className="ambient-pointer" ref={pointerRef} />

      <span className="liquid-orb orb-1" />
      <span className="liquid-orb orb-2" />
      <span className="liquid-orb orb-3" />

      <span className="liquid-beam beam-1" />
      <span className="liquid-beam beam-2" />

      <span className="liquid-shard shard-1" />
      <span className="liquid-shard shard-2" />
      <span className="liquid-shard shard-3" />

      <span className="liquid-veil" />

      {PARTICLES.map(([x, y, size, delay, duration, variant], i) => (
        <span
          key={i}
          className={`liquid-particle${i >= 7 ? " particle-soft" : ""}`}
          style={{
            "--x": x,
            "--y": y,
            "--size": size,
            "--delay": delay,
            "--dur": duration,
            "--p-color": variant === "teal" ? "var(--teal)" : "var(--cyan)",
            "--p-glow": variant === "teal" ? "rgba(0,220,200,.65)" : "rgba(0,229,255,.65)",
          }}
        />
      ))}
    </div>
  );
}
