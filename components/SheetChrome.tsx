// Fixed, viewport-anchored ambient backdrop + tactile paper grain and micro-dot texture.
export function SheetChrome() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Soft ambient studio wash */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(60% 45% at 18% 0%, rgba(2, 132, 199, 0.07) 0%, transparent 70%), radial-gradient(50% 40% at 85% 8%, rgba(217, 119, 6, 0.055) 0%, transparent 70%)",
        }}
      />
      {/* Subtle 24px micro-dot matrix */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(rgba(15, 23, 42, 0.19) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage: "radial-gradient(ellipse 85% 75% at 50% 25%, #000 35%, transparent 100%)",
        }}
      />
      {/* Fine tactile paper grain */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
