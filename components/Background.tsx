import Water from "./Water";

export default function Background() {
  return (
    // The slow water drift is the page's identity, so it keeps moving under reduced-motion settings too.
    // Blend modes, CSS filters and large blurs are left out on purpose: they made the page very slow.
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#04121a]">
      <div className="ocean-layer absolute inset-0" />
      <Water />
      <div className="absolute inset-x-[-10%] top-[-5%] h-[46%] bg-[radial-gradient(ellipse_at_center,rgba(200,218,216,.42),transparent_66%)] opacity-20" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(110,141,148,.2)_0%,rgba(10,32,42,.35)_48%,rgba(0,8,14,.65)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,8,14,.55)_100%)]" />
      <div className="absolute inset-0 bg-[#0a2733]/15" />
      <div className="grain absolute inset-0 opacity-[.07] hidden md:block" />
    </div>
  );
}
