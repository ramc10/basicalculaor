export function GrainOverlay() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.05] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='128'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none fixed -inset-1/2 z-0 h-[200vh] w-[200vw] animate-drift rounded-full opacity-60 motion-reduce:animate-none"
        style={{
          background:
            "radial-gradient(circle at center, rgba(225,29,72,0.06), transparent 60%)",
        }}
      />
    </>
  );
}
