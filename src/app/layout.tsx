import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import AnimatedBackground from "@/components/AnimatedBackground";
import CustomCursor from "@/components/CustomCursor";
import AiAssistant from "@/components/AiAssistant";

export const metadata: Metadata = {
  title: "Student Study Planner",
  description: "Plan your subjects, schedule study sessions and track progress.",
};

const themeInit = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInit}
        </Script>
        <AnimatedBackground />
        <CustomCursor />
        <AiAssistant />
        <Sidebar />
        <div className="relative z-10 md:pl-64">
          <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 md:px-8 md:py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
