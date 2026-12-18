export default function AnimatedBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* soft gradient wash */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-slate-50 to-indigo-100/50 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950/50" />

      {/* drifting colour blobs */}
      <div className="absolute -left-32 -top-32 h-96 w-96 animate-drift-a rounded-full bg-indigo-300/35 blur-3xl dark:bg-indigo-600/20" />
      <div className="absolute -bottom-40 -right-32 h-[28rem] w-[28rem] animate-drift-b rounded-full bg-violet-300/30 blur-3xl dark:bg-violet-600/15" />
      <div className="absolute left-1/3 top-1/3 h-72 w-72 animate-drift-c rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-500/10" />

      {/* subtle dot grid, faded towards the edges */}
      <div
        className="absolute inset-0 opacity-60 dark:opacity-30"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(99,102,241,0.16) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage: "radial-gradient(ellipse 90% 70% at 50% 0%, black 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 90% 70% at 50% 0%, black 30%, transparent 75%)",
        }}
      />
    </div>
  );
}
