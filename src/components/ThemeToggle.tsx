"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cx } from "@/lib/utils";

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [dark, setDark] = useState(false);

  // Stay in sync with the <html class="dark"> set by the init script / other toggles.
  useEffect(() => {
    const el = document.documentElement;
    const sync = () => setDark(el.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(el, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch { /* private mode */ }
  }

  return (
    <button
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className={cx(
        "inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-600 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
        compact ? "p-2" : "w-full px-3 py-2"
      )}
    >
      {dark ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5 text-indigo-500" />}
      {!compact && <span className="flex-1 text-left">{dark ? "Light mode" : "Dark mode"}</span>}
      {!compact && (
        <span aria-hidden="true" className={cx("relative h-5 w-9 shrink-0 rounded-full transition-colors", dark ? "bg-indigo-600" : "bg-slate-300")}>
          <span className={cx("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all", dark ? "left-[18px]" : "left-0.5")} />
        </span>
      )}
    </button>
  );
}
