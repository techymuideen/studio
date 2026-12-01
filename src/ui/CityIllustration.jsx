import { useId, useMemo } from "react";

/**
 * An animated isometric city, drawn in code (no image files).
 * Colours come from CSS variables in index.css (.city), so it follows
 * light/dark mode and the accent colour. Motion stops for visitors who
 * prefer reduced motion.
 *
 * Layers, back to front: far skyline, back row, elevated lane with parcels,
 * front row, street with parcels. The drone is a separate layer (FlyingDrone).
 */

const UNIT = 30;
const FLOOR = 15;
const C = Math.cos(Math.PI / 6) * UNIT;
const S = 0.5 * UNIT;

const iso = (x, y, z = 0) => [(x - y) * C, (x + y) * S - z];
const pts = (list) => list.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");

/** Seeded random numbers, so the city is the same on every render. */
function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const prism = (x, y, w, d, z0, h) => {
  const z1 = z0 + h;
  return {
    left: [iso(x, y + d, z1), iso(x + w, y + d, z1), iso(x + w, y + d, z0), iso(x, y + d, z0)],
    right: [iso(x + w, y, z1), iso(x + w, y + d, z1), iso(x + w, y + d, z0), iso(x + w, y, z0)],
    top: [iso(x, y, z1), iso(x + w, y, z1), iso(x + w, y + d, z1), iso(x, y + d, z1)],
  };
};

/* ---------- scene building ---------- */

function windowsFor(rnd, style, x, y, w, d, z0, z1, out) {
  const faces = [
    { along: w, at: (t, z) => iso(x + t, y + d, z) }, // left (front-left) face
    { along: d, at: (t, z) => iso(x + w, y + t, z) }, // right (front-right) face
  ];
  const pick = () => 1 + Math.floor(rnd() * 3);
  const twinkle = () => (rnd() < 0.22 ? (rnd() * 5).toFixed(2) : null);

  for (const face of faces) {
    if (style === "stripes") {
      const n = Math.max(2, Math.round(face.along / 0.3));
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5) * face.along) / n;
        const lit = rnd() < 0.55;
        out.push({ kind: "line", a: face.at(t, z0 + 7), b: face.at(t, z1 - 7), color: lit ? pick() : 0, width: 2.2, twinkle: lit && twinkle() });
      }
    } else if (style === "bands") {
      for (let z = z0 + FLOOR; z < z1 - 6; z += FLOOR * 1.5) {
        const lit = rnd() < 0.7;
        out.push({ kind: "line", a: face.at(0.1, z), b: face.at(face.along - 0.1, z), color: lit ? pick() : 0, width: 2.4, twinkle: lit && twinkle() });
      }
    } else {
      const cols = Math.max(2, Math.round(face.along / 0.42));
      for (let z = z0 + 5; z < z1 - FLOOR + 4; z += FLOOR) {
        for (let i = 0; i < cols; i++) {
          const t1 = ((i + 0.22) * face.along) / cols;
          const t2 = ((i + 0.78) * face.along) / cols;
          const lit = rnd() < 0.4;
          out.push({
            kind: "poly",
            points: [face.at(t1, z), face.at(t2, z), face.at(t2, z + FLOOR - 7), face.at(t1, z + FLOOR - 7)],
            fill: lit ? `var(--city-win${pick()})` : "var(--city-win-off)",
            twinkle: lit && twinkle(),
          });
        }
      }
    }
  }
}

function boxBuilding(rnd, b, out) {
  const { x, y, w, d, floors, palette } = b;
  const h = floors * FLOOR;
  const style = ["stripes", "grid", "bands"][Math.floor(rnd() * 3)];
  const addPrism = (px, py, pw, pd, z0, ph) => {
    const f = prism(px, py, pw, pd, z0, ph);
    out.push({ kind: "face", points: f.left, fill: `var(--city-left${palette})` });
    out.push({ kind: "face", points: f.right, fill: `var(--city-right${palette})` });
    out.push({ kind: "poly", points: f.top, fill: `var(--city-top${palette})` });
    out.push({ kind: "edge", points: [f.left[0], f.left[1], f.right[0]] });
    out.push({ kind: "line", a: iso(px + pw, py + pd, z0), b: iso(px + pw, py + pd, z0 + ph), color: "edge", width: 1.2 });
    windowsFor(rnd, style, px, py, pw, pd, z0, z0 + ph, out);
  };

  if (b.shape === "stepped") {
    const lower = Math.round(h * 0.62);
    addPrism(x, y, w, d, 0, lower);
    const inset = Math.min(w, d) * 0.18;
    addPrism(x + inset, y + inset, w - 2 * inset, d - 2 * inset, lower, h - lower);
  } else {
    addPrism(x, y, w, d, 0, h);
  }
  return { roof: iso(x + w / 2, y + d / 2, h), height: h };
}

function towerBuilding(rnd, b, out) {
  const { x, y, w, d, floors, palette } = b;
  const h = floors * FLOOR;
  const r = Math.min(w, d) / 2;
  const [cx, cyBottom] = iso(x + w / 2, y + d / 2, 0);
  const cyTop = cyBottom - h;
  const rx = r * C * Math.SQRT2;
  const ry = r * S * Math.SQRT2;
  out.push({
    kind: "path",
    d: `M${cx - rx},${cyTop} L${cx - rx},${cyBottom} A${rx} ${ry} 0 0 0 ${cx + rx},${cyBottom} L${cx + rx},${cyTop} Z`,
    fill: `url(#ID-cyl${palette})`,
    shade: true,
  });
  for (let z = FLOOR; z < h - 6; z += FLOOR) {
    const lit = rnd() < 0.75;
    out.push({
      kind: "path",
      d: `M${cx - rx},${cyBottom - z} A${rx} ${ry} 0 0 0 ${cx + rx},${cyBottom - z}`,
      stroke: lit ? `var(--city-win${1 + Math.floor(rnd() * 3)})` : "var(--city-win-off)",
      width: 2.2,
      twinkle: lit && rnd() < 0.2 ? (rnd() * 5).toFixed(2) : null,
    });
  }
  out.push({ kind: "ellipse", cx, cy: cyTop, rx, ry, fill: `var(--city-top${palette})` });
  out.push({ kind: "ellipse", cx, cy: cyTop, rx: rx * 0.6, ry: ry * 0.6, fill: "rgb(var(--accent) / 0.35)" });
  return { roof: [cx, cyTop], height: h };
}

function row(rnd, { y, d, xs, minFloors, maxFloors, beamChance, shapes = true }) {
  const out = [];
  const beams = [];
  for (const x of xs) {
    const w = 1.5 + rnd() * 0.45;
    const floors = Math.round(minFloors + rnd() * (maxFloors - minFloors));
    const roll = rnd();
    const b = {
      x,
      y,
      w,
      d,
      floors,
      palette: rnd() < 0.12 ? 3 : Math.floor(rnd() * 3),
      shape: !shapes ? "box" : roll < 0.2 ? "tower" : roll < 0.48 ? "stepped" : "box",
    };
    const { roof, height } = b.shape === "tower" ? towerBuilding(rnd, b, out) : boxBuilding(rnd, b, out);
    if (rnd() < beamChance) beams.push({ x: roof[0], y: roof[1], length: 110 + height * 0.5 + rnd() * 50, delay: (rnd() * 4).toFixed(2) });
  }
  return { shapes: out, beams };
}

function lane({ y, d, z, from, to }) {
  const top = [iso(from, y, z), iso(to, y, z), iso(to, y + d, z), iso(from, y + d, z)];
  const side = [iso(from, y + d, z), iso(to, y + d, z), iso(to, y + d, z - 6), iso(from, y + d, z - 6)];
  return {
    top,
    side: z > 0 ? side : null,
    glow: [iso(from, y + d, z), iso(to, y + d, z)],
    mid: [iso(from, y + d / 2, z), iso(to, y + d / 2, z)],
  };
}

/** Parcels travelling along a lane in a loop. */
function parcels(rnd, { y, d, z, from, to, count, duration }) {
  const s = Math.min(0.5, d * 0.65);
  const py = y + (d - s) / 2;
  const [dx, dy] = (() => {
    const a = iso(from, 0);
    const b = iso(to, 0);
    return [b[0] - a[0], b[1] - a[1]];
  })();
  return Array.from({ length: count }, (_, i) => {
    const f = prism(from, py, s, s, z, s * UNIT * 0.8);
    return {
      faces: f,
      tint: Math.floor(rnd() * 2),
      style: {
        "--dx": `${dx.toFixed(1)}px`,
        "--dy": `${dy.toFixed(1)}px`,
        animationDuration: `${duration}s`,
        animationDelay: `${(-(duration / count) * i - rnd() * 1.5).toFixed(2)}s`,
      },
    };
  });
}

function buildCity() {
  const rnd = random(11);
  const far = row(rnd, { y: -2.7, d: 1.6, xs: [-0.6, 1.5, 3.7, 5.8, 8.1, 10.3, 12.4], minFloors: 11, maxFloors: 17, beamChance: 0.45, shapes: false });
  const back = row(rnd, { y: 0, d: 1.7, xs: [0, 2.1, 4.3, 6.5, 8.7, 10.9, 13], minFloors: 7, maxFloors: 13, beamChance: 0.6 });
  const front = row(rnd, { y: 3.4, d: 1.6, xs: [0.9, 3.1, 5.4, 7.6, 9.8, 12], minFloors: 3, maxFloors: 7, beamChance: 0.35 });
  const backLane = { y: 2.05, d: 0.75, z: 36, from: -2.5, to: 15.5 };
  const street = { y: 5.35, d: 0.85, z: 0, from: 15.5, to: -2.5 };

  return {
    far,
    back,
    front,
    backLane: lane({ ...backLane, from: -2.5, to: 15.5 }),
    street: lane({ ...street, from: -2.5, to: 15.5 }),
    backParcels: parcels(rnd, { ...backLane, count: 5, duration: 16 }),
    streetParcels: parcels(rnd, { ...street, count: 4, duration: 13 }),
    ground: [iso(-4, -5), iso(17, -5), iso(17, 8), iso(-4, 8)],
  };
}

/* ---------- rendering ---------- */

const Shape = ({ s, id }) => {
  const twinkle = s.twinkle ? { className: "city-twinkle", style: { animationDelay: `${s.twinkle}s` } } : {};
  switch (s.kind) {
    case "face":
      return (
        <g>
          <polygon points={pts(s.points)} style={{ fill: s.fill }} />
          <polygon points={pts(s.points)} fill={`url(#${id}-shade)`} />
        </g>
      );
    case "poly":
      return <polygon points={pts(s.points)} {...twinkle} style={{ fill: s.fill, ...twinkle.style }} />;
    case "edge":
      return <polyline points={pts(s.points)} style={{ fill: "none", stroke: "var(--city-edge)", strokeWidth: 1.2 }} />;
    case "line":
      return (
        <line
          x1={s.a[0]}
          y1={s.a[1]}
          x2={s.b[0]}
          y2={s.b[1]}
          {...twinkle}
          style={{
            stroke: s.color === "edge" ? "var(--city-edge)" : s.color ? `var(--city-win${s.color})` : "var(--city-win-off)",
            strokeWidth: s.width,
            strokeLinecap: "round",
            ...twinkle.style,
          }}
        />
      );
    case "path":
      return s.fill ? (
        <g>
          <path d={s.d} fill={s.fill.replace("ID", id)} />
          {s.shade && <path d={s.d} fill={`url(#${id}-shade)`} />}
        </g>
      ) : (
        <path d={s.d} {...twinkle} style={{ fill: "none", stroke: s.stroke, strokeWidth: s.width, ...twinkle.style }} />
      );
    case "ellipse":
      return <ellipse cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} style={{ fill: s.fill }} />;
    default:
      return null;
  }
};

const Beams = ({ beams, id }) =>
  beams.map((b, i) => (
    <g key={i} className="city-beam" style={{ animationDelay: `${b.delay}s` }}>
      <rect x={b.x - 15} y={b.y - b.length} width="30" height={b.length} rx="15" fill={`url(#${id}-beam)`} filter={`url(#${id}-soft)`} />
      <rect x={b.x - 5} y={b.y - b.length * 0.9} width="10" height={b.length * 0.9} rx="5" fill={`url(#${id}-core)`} />
      <ellipse cx={b.x} cy={b.y} rx="16" ry="7" style={{ fill: "var(--city-beam)" }} opacity="0.9" filter={`url(#${id}-soft)`} />
    </g>
  ));

const Row = ({ row, id }) => (
  <>
    {row.shapes.map((s, i) => (
      <Shape key={i} s={s} id={id} />
    ))}
    <Beams beams={row.beams} id={id} />
  </>
);

const Lane = ({ lane }) => (
  <g>
    <polygon points={pts(lane.top)} style={{ fill: "var(--city-lane)" }} />
    {lane.side && <polygon points={pts(lane.side)} style={{ fill: "var(--city-lane-side)" }} />}
    <line x1={lane.glow[0][0]} y1={lane.glow[0][1]} x2={lane.glow[1][0]} y2={lane.glow[1][1]} className="city-lane-glow" />
    <line x1={lane.mid[0][0]} y1={lane.mid[0][1]} x2={lane.mid[1][0]} y2={lane.mid[1][1]} className="city-lane-dash" />
  </g>
);

const Parcels = ({ items }) =>
  items.map((p, i) => (
    <g key={i} className="city-mover" style={p.style}>
      <polygon points={pts(p.faces.left)} style={{ fill: "var(--city-parcel-left)" }} />
      <polygon points={pts(p.faces.right)} style={{ fill: "var(--city-parcel-right)" }} />
      <polygon points={pts(p.faces.top)} style={{ fill: "var(--city-parcel-top)" }} />
    </g>
  ));

const STARS = (() => {
  const rnd = random(42);
  return Array.from({ length: 40 }, () => ({ x: -200 + rnd() * 760, y: -330 + rnd() * 180, r: 0.6 + rnd() * 1.3, delay: (rnd() * 4).toFixed(2) }));
})();

/** Shows the bottom-right of the scene, filling whatever box it's given. */
const VIEW = { x: -230, y: -340, w: 760, h: 560 };

const CityIllustration = ({ className = "" }) => {
  const city = useMemo(buildCity, []);
  const id = `city${useId().replace(/:/g, "")}`;

  return (
    <svg
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-label="Animated illustration of an isometric city with glowing towers, and moving parcels"
      className={`city ${className}`}
    >
      <defs>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--city-shade)", stopOpacity: 0 }} />
          <stop offset="1" style={{ stopColor: "var(--city-shade)", stopOpacity: 1 }} />
        </linearGradient>
        <linearGradient id={`${id}-beam`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" style={{ stopColor: "var(--city-beam)", stopOpacity: 0.95 }} />
          <stop offset="0.5" style={{ stopColor: "var(--city-beam)", stopOpacity: 0.35 }} />
          <stop offset="1" style={{ stopColor: "var(--city-beam)", stopOpacity: 0 }} />
        </linearGradient>
        <linearGradient id={`${id}-core`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.6" style={{ stopColor: "var(--city-beam)", stopOpacity: 0.45 }} />
          <stop offset="1" style={{ stopColor: "var(--city-beam)", stopOpacity: 0 }} />
        </linearGradient>
        {[0, 1, 2, 3].map((p) => (
          <linearGradient key={p} id={`${id}-cyl${p}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" style={{ stopColor: `var(--city-top${p})` }} />
            <stop offset="0.45" style={{ stopColor: `var(--city-left${p})` }} />
            <stop offset="1" style={{ stopColor: `var(--city-right${p})` }} />
          </linearGradient>
        ))}
        <radialGradient id={`${id}-halo`} cx="0.5" cy="0.75" r="0.6">
          <stop offset="0" stopColor="rgb(var(--accent))" stopOpacity="0.28" />
          <stop offset="1" stopColor="rgb(var(--accent))" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-soft`} x="-100%" y="-20%" width="300%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill={`url(#${id}-halo)`} className="city-halo" />
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} className="city-star city-twinkle" style={{ animationDelay: `${s.delay}s` }} />
      ))}

      <polygon points={pts(city.ground)} style={{ fill: "var(--city-ground)" }} />

      <g className="city-far">
        <Row row={city.far} id={id} />
      </g>
      <Row row={city.back} id={id} />

      <Lane lane={city.backLane} />
      <Parcels items={city.backParcels} />

      <Row row={city.front} id={id} />

      <Lane lane={city.street} />
      <Parcels items={city.streetParcels} />

    </svg>
  );
};

export default CityIllustration;
