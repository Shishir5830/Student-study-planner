"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CalendarDays, GraduationCap, LayoutDashboard } from "lucide-react";
import { cx } from "@/lib/utils";
import { isSupabaseConfigured } from "@/lib/supabase";

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/subjects", label: "Subjects", icon: BookOpen },
  { href: "/schedule", label: "Study Schedule", icon: CalendarDays },
];

export default function Sidebar() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex items-center gap-3 px-5 py-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white"><GraduationCap className="h-6 w-6" /></span>
          <div>
            <p className="font-semibold leading-tight text-slate-900">Study Planner</p>
            <p className="text-xs text-slate-500">Stay on track, daily</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3" aria-label="Main">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={cx(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
              isActive(href) ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}>
              <Icon className="h-5 w-5" />{label}
            </Link>
          ))}
        </nav>
        <p className="m-4 rounded-lg bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-500">
          {isSupabaseConfigured ? "Connected to Supabase" : "Demo mode — using browser storage. Add Supabase keys in .env.local to sync to the cloud."}
        </p>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white md:hidden">
        <div className="flex items-center gap-2.5 px-4 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white"><GraduationCap className="h-5 w-5" /></span>
          <p className="font-semibold text-slate-900">Study Planner</p>
        </div>
        <nav className="flex gap-1 px-3 pb-3" aria-label="Main">
          {links.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={cx(
              "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[13px] font-medium",
              isActive(href) ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
            )}>
              <Icon className="h-4 w-4 shrink-0" />{label}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}
