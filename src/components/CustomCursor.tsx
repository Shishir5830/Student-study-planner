"use client";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/utils";

const INTERACTIVE = "a, button, input, select, textarea, label, [role='tab'], [role='button']";

/**
 * Big, colourful animated cursor — cant miss it:
 * - a gradient dot exactly at the pointer
 * - a rotating dashed ring trailing behind it
 * - a soft glowing orb trailing further behind (comet-trail effect when moving)
 * The ring grows over buttons/links/inputs. Mouse/trackpad only.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    root.classList.add("has-custom-cursor");
    setActive(true);

    const dot = dotRef.current;
    const ring = ringRef.current;
    const glow = glowRef.current;
    if (!dot || !ring || !glow) return;

    let mx = -100, my = -100;
    let r1x = -100, r1y = -100; // fast trailing ring
    let r2x = -100, r2y = -100; // slow glowing orb
    let raf = 0;
    const hoveringRef = { current: false };

    function onMove(e: MouseEvent) {
      mx = e.clientX; my = e.clientY;
      setVisible(true);
      const el = e.target as HTMLElement | null;
      const hit = Boolean(el?.closest?.(INTERACTIVE));
      if (hit !== hoveringRef.current) {
        hoveringRef.current = hit;
        setHovering(hit);
      }
    }
    function loop() {
      r1x += (mx - r1x) * 0.28;
      r1y += (my - r1y) * 0.28;
      r2x += (mx - r2x) * 0.1;
      r2y += (my - r2y) * 0.1;
      dot!.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      ring!.style.transform = `translate3d(${r1x}px, ${r1y}px, 0) translate(-50%, -50%)`;
      glow!.style.transform = `translate3d(${r2x}px, ${r2y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    function onDown() { setPressed(true); }
    function onUp() { setPressed(false); }
    function onLeave() { setVisible(false); }

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  if (!active) return null;

  const fade = visible ? "opacity-100" : "opacity-0";

  return (
    <>
      {/* soft glow orb — slowest trail */}
      <div ref={glowRef} aria-hidden="true" className={cx("pointer-events-none fixed left-0 top-0 z-[9997] transition-opacity duration-300", fade)}>
        <div className={cx(
          "animate-breathe rounded-full bg-gradient-to-tr from-indigo-500/35 via-violet-500/25 to-fuchsia-500/35 blur-md transition-all duration-200",
          hovering ? "h-24 w-24" : "h-16 w-16"
        )} />
      </div>

      {/* rotating dashed ring — fast trail */}
      <div ref={ringRef} aria-hidden="true" className={cx("pointer-events-none fixed left-0 top-0 z-[9998] transition-opacity duration-200", fade)}>
        <div className={cx("animate-rotate-slow transition-all duration-200", hovering ? "h-14 w-14" : "h-11 w-11", pressed && "scale-90")}>
          <div className={cx(
            "h-full w-full rounded-full border-[3px] border-dashed transition-colors duration-200",
            hovering ? "border-fuchsia-500 bg-fuchsia-500/15" : "border-indigo-500/80 bg-indigo-500/10"
          )} />
        </div>
      </div>

      {/* gradient dot — exactly at the pointer */}
      <div ref={dotRef} aria-hidden="true" className={cx("pointer-events-none fixed left-0 top-0 z-[9999] transition-opacity duration-150", fade)}>
        <div className={cx(
          "rounded-full bg-gradient-to-tr from-indigo-600 via-violet-500 to-fuchsia-500 shadow-lg shadow-indigo-500/50 ring-[3px] ring-white transition-all duration-200 dark:ring-slate-950",
          hovering ? "h-4 w-4" : "h-3.5 w-3.5",
          pressed && "scale-75"
        )} />
      </div>
    </>
  );
}
