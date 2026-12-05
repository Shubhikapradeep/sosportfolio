"use client";

import { motion } from "framer-motion";
import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import type { Domain } from "./data";

// Satellite positions as fractions of the map. The same layout serves every breakpoint; only
// the container height and node widths change, so the connector maths below never needs a special case.
const SATELLITES: Record<string, { x: number; y: number }> = {
  human: { x: 0.25, y: 0.14 },
  systems: { x: 0.75, y: 0.14 },
  product: { x: 0.25, y: 0.86 },
  research: { x: 0.75, y: 0.86 },
};
const CENTER = { x: 0.5, y: 0.5 };
const GAP = 14; // clear space between a connector end and a node's box

type Edge = { id: string; d: string };
type Box = { cx: number; cy: number; hw: number; hh: number };

// Point where the line from a box's centre towards (tx, ty) leaves the box, pushed out by GAP.
function boundaryPoint(box: Box, tx: number, ty: number) {
  const dx = tx - box.cx;
  const dy = ty - box.cy;
  const len = Math.hypot(dx, dy) || 1;
  const t = Math.min(dx ? (box.hw + GAP) / Math.abs(dx) : Infinity, dy ? (box.hh + GAP) / Math.abs(dy) : Infinity);
  return { x: box.cx + dx * t, y: box.cy + dy * t, ux: dx / len, uy: dy / len };
}

function curve(from: Box, to: Box) {
  const a = boundaryPoint(from, to.cx, to.cy);
  const b = boundaryPoint(to, from.cx, from.cy);
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  // Bow each edge gently away from the map's horizontal midline (upper edges arc up, lower edges arc down),
  // so mirrored edges look symmetric and none drifts towards the centre label.
  const nx = -(b.y - a.y) / (len || 1);
  const ny = (b.x - a.x) / (len || 1);
  const towardsTop = to.cy < from.cy;
  const sign = (towardsTop ? ny < 0 : ny > 0) ? 1 : -1;
  const bow = len * 0.1 * sign;
  return `M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${(mx + nx * bow).toFixed(1)},${(my + ny * bow).toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`;
}

type MindmapProps = {
  domains: Domain[];
  activeId: string | null;
  hoveredId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (domain: Domain, opener: HTMLElement) => void;
};

export default function Mindmap({ domains, activeId, hoveredId, onHover, onSelect }: MindmapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [edges, setEdges] = useState<Edge[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  // Node boxes come from layout sizes (offsetWidth/Height), which ignore the floating animation's
  // transform, and from the same fractions used to position the nodes. Edges therefore share the
  // nodes' coordinate system exactly and are recomputed whenever the map or any node changes size.
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const compute = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      const boxOf = (id: string, p: { x: number; y: number }): Box | null => {
        const el = wrapRefs.current[id];
        return el ? { cx: p.x * w, cy: p.y * h, hw: el.offsetWidth / 2, hh: el.offsetHeight / 2 } : null;
      };
      const center = boxOf(domains[0].id, CENTER);
      if (!center) return;
      setSize({ w, h });
      setEdges(
        domains.slice(1).flatMap((d) => {
          const sat = SATELLITES[d.id] && boxOf(d.id, SATELLITES[d.id]);
          return sat ? [{ id: d.id, d: curve(center, sat) }] : [];
        }),
      );
    };

    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(container);
    Object.values(wrapRefs.current).forEach((el) => el && observer.observe(el));
    // Web fonts change label widths after first paint.
    document.fonts?.ready.then(compute);
    return () => observer.disconnect();
  }, [domains]);

  const highlighted = hoveredId ?? activeId;

  return (
    <div ref={containerRef} role="group" aria-label="Map of research and design interests" className="relative mx-auto mt-16 h-[640px] w-full max-w-5xl md:mt-24 md:h-[620px] lg:h-[660px]">
      <svg width={size.w} height={size.h} viewBox={`0 0 ${size.w || 1} ${size.h || 1}`} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
        {edges.map((e) => {
          const on = highlighted === e.id || highlighted === domains[0].id;
          return (
            <path
              key={e.id}
              d={e.d}
              fill="none"
              strokeLinecap="round"
              className={`transition-[stroke,stroke-width,opacity] duration-700 motion-reduce:transition-none ${on ? "stroke-[#dce7e5]/70" : "stroke-white/20"}`}
              strokeWidth={highlighted === e.id ? 1.75 : 1.25}
            />
          );
        })}
      </svg>

      {domains.map((domain, i) => {
        const pos = i === 0 ? CENTER : SATELLITES[domain.id];
        if (!pos) return null;
        const anchor = i === 0;
        const selected = activeId === domain.id;
        const faded = hoveredId !== null && hoveredId !== domain.id && hoveredId !== domains[0].id && !anchor;
        return (
          <div
            key={domain.id}
            ref={(el) => { wrapRefs.current[domain.id] = el; }}
            style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
            className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 ${anchor ? "w-[min(86%,300px)] md:w-[min(70%,520px)]" : "w-[44%] max-w-[170px] md:max-w-[250px]"}`}
          >
            <motion.button
              type="button"
              aria-haspopup="dialog"
              aria-label={domain.title}
              onClick={(e: MouseEvent<HTMLButtonElement>) => onSelect(domain, e.currentTarget)}
              onMouseEnter={() => onHover(domain.id)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => onHover(domain.id)}
              onBlur={() => onHover(null)}
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 6 + ((i * 1.5) % 3), repeat: Infinity, ease: "easeInOut", delay: i * 0.7 }}
              className={`group flex min-h-[44px] w-full flex-col items-center rounded-2xl border px-3 py-3 text-center transition-[opacity,border-color,background-color] duration-500 motion-reduce:transition-none md:px-4 ${
                selected ? "border-white/30 bg-white/[.07]" : "border-transparent hover:border-white/20 hover:bg-white/[.04]"
              } ${faded ? "opacity-40" : "opacity-100"}`}
            >
              <span aria-hidden="true" className={`mb-3 h-2 w-2 rounded-full border transition-colors duration-500 ${selected ? "border-white bg-white" : "border-[#b8ccca]/60 bg-transparent group-hover:bg-[#dce7e5]"}`} />
              <span className={`font-serif transition-colors duration-500 group-hover:text-white ${anchor ? "text-[30px] leading-[1.08] text-[#f4f7f6] md:text-[44px] lg:text-5xl" : "text-[19px] leading-[1.2] text-[#ccd9d7]/90 md:text-[24px]"}`}>
                {domain.title}
              </span>
              {domain.subtitle && (
                <span className="mt-2 text-[9px] font-light uppercase leading-[1.5] tracking-[.16em] text-[#b8ccca]/65 md:text-[10px]">{domain.subtitle}</span>
              )}
              <span aria-hidden="true" className="mt-3 text-[9px] uppercase tracking-[.25em] text-[#b8ccca]/0 transition-colors duration-500 group-hover:text-[#b8ccca]/80 group-focus-visible:text-[#b8ccca]/80 max-md:text-[#b8ccca]/45">
                open →
              </span>
            </motion.button>
          </div>
        );
      })}
    </div>
  );
}
