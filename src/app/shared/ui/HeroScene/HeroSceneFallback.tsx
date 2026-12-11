export default function HeroSceneFallback() {
  return (
    <div
      aria-hidden
      data-testid="hero-scene-fallback"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_40%_35%,rgba(34,211,238,0.22),rgba(99,102,241,0.14)_45%,transparent_70%)] blur-3xl" />
      <div className="absolute left-[62%] top-[38%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.18),transparent_70%)] blur-2xl" />
    </div>
  );
}
