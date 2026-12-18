"use client";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/utils";

const INTERACTIVE = "a, button, input, select, textarea, label, [role='tab'], [role='button']";

/**
 * Custom cursor: a precise indigo dot with a smoothly trailing ring.
 * The ring expands over clickable elements. Only runs on fine pointers
 * (mouse/trackpad) and when the user hasn't requested reduced motion.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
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
    if (!dot || !ring) return;

    let mx = -100, my = -100, rx = -100, ry = -100, raf = 0;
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
    function onDown() { setPressed(true); }
    function onUp() { setPressed(false); }
    function onLeave() { setVisible(false); }

    function loop() {
      // dot follows instantly-ish, ring trails with lerp for a smooth feel
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      dot!.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      ring!.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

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

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={cx(
          "pointer-events-none fixed left-0 top-0 z-[9998] rounded-full border-2 border-indigo-500/70 transition-[width,height,background-color,opacity,border-color] duration-150",
          hovering ? "h-12 w-12 bg-indigo-500/10" : "h-9 w-9",
          pressed && "scale-90",
          visible ? "opacity-100" : "opacity-0"
        )}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className={cx(
          "pointer-events-none fixed left-0 top-0 z-[9999] h-2 w-2 rounded-full bg-indigo-600 transition-[opacity,background-color] duration-150 dark:bg-indigo-400",
          visible ? "opacity-100" : "opacity-0"
        )}
      />
    </>
  );
}
