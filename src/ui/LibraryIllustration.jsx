import { useId } from "react";

/**
 * A neon workspace, drawn in code: a desk on a floating floor, an office
 * chair, a monitor with code typing itself out, a laptop with a page
 * scrolling, a desk lamp, a mug with rising steam, a plant, a stack of books
 * on the desk (the top one lifts off, opens and flips a page, then lands back)
 * and a pile of books on the floor. A "Now reading" card floats above the
 * laptop. Motion is in index.css (lib-* / ws-*). Same colours in light and
 * dark mode, like the city and the phone.
 *
 * Isometric helpers: x runs down-right, y down-left (local units), z is height
 * in px. `plane(z)` lays flat 2D SVG on the floor/desk at height z;
 * `upright(x, y, z)` stands 2D SVG up as a panel facing the viewer (+y),
 * with its top-left corner at (x, y, z).
 */

const UNIT = 26;
const A = (Math.cos(Math.PI / 6) * UNIT) / 20;
const B = (0.5 * UNIT) / 20;
const plane = (z) => `matrix(${A} ${B} ${-A} ${B} 0 ${-z})`;
const P = (x, y, z = 0) => [(x - y) * A, (x + y) * B - z];
const upright = (x, y, z) => {
  const [X, Y] = P(x, y, z);
  return `matrix(${A} ${B} 0 1 ${X} ${Y})`;
};
const pts = (list) =>
  list.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");
const line = (a, b) => ({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] });

/** A box: right (+x) and front (+y) faces and the top. */
const Box = ({ x, y, z, w, d, h, top, front, right, rx = 0 }) => (
  <g>
    <polygon
      points={pts([
        P(x + w, y, z + h),
        P(x + w, y + d, z + h),
        P(x + w, y + d, z),
        P(x + w, y, z),
      ])}
      fill={right}
    />
    <polygon
      points={pts([
        P(x, y + d, z + h),
        P(x + w, y + d, z + h),
        P(x + w, y + d, z),
        P(x, y + d, z),
      ])}
      fill={front}
    />
    <rect
      transform={plane(z + h)}
      x={x}
      y={y}
      width={w}
      height={d}
      rx={rx}
      fill={top}
    />
  </g>
);

/* the floor platform */
const FX = 210;
const FY = 150;
/* the desk */
const DESK = { x: 30, y: 20, w: 140, d: 60, top: 60, slab: 5 };

const BOOKS = [
  { spine: "#4fd8ff", side: "#1d8fb8", top: "#bdefff" },
  { spine: "#f0b45a", side: "#b97a22", top: "#ffe2a8" },
  { spine: "#2fd3b0", side: "#168f75", top: "#b8f5e6" },
  { spine: "#ff6b9d", side: "#b8336a", top: "#ffd0e0" },
  { spine: "#7b5cf0", side: "#4a2aa8", top: "#d9d0ff" },
];

/** A book lying flat: pages show on the front and right, cover on top. */
const FlatBook = ({ x, y, z, w, d, h, c }) => (
  <g>
    <polygon
      points={pts([
        P(x + w, y, z + h),
        P(x + w, y + d, z + h),
        P(x + w, y + d, z),
        P(x + w, y, z),
      ])}
      fill="#f4ead2"
    />
    <polygon
      points={pts([
        P(x, y + d, z + h),
        P(x + w, y + d, z + h),
        P(x + w, y + d, z),
        P(x, y + d, z),
      ])}
      fill={c.spine}
    />
    <rect
      transform={plane(z + h)}
      x={x}
      y={y}
      width={w}
      height={d}
      rx="1.5"
      fill={c.spine}
    />
    <rect
      transform={plane(z + h)}
      x={x + 4}
      y={y + d * 0.4}
      width={w - 8}
      height="3"
      fill={c.top}
      opacity="0.85"
    />
  </g>
);

/** Code on the monitor: [indent, length, colour] per segment, one array per line. */
const CODE = [
  [
    [0, 14, "rgb(var(--accent))"],
    [16, 22, "#4fd8ff"],
  ],
  [
    [6, 10, "#c4b5ff"],
    [18, 26, "#2fd3b0"],
  ],
  [
    [6, 18, "#4fd8ff"],
    [26, 12, "#f0b45a"],
  ],
  [[12, 24, "#c4b5ff"]],
  [
    [6, 8, "rgb(var(--accent))"],
    [16, 30, "#2fd3b0"],
  ],
  [[0, 6, "#c4b5ff"]],
  [
    [0, 12, "rgb(var(--accent))"],
    [14, 20, "#4fd8ff"],
  ],
];

const GLYPHS = ["A", "{ }", "?", "B"];

const LibraryIllustration = ({ className = "" }) => {
  const id = `ws${useId().replace(/:/g, "")}`;
  const T = DESK.top;

  // monitor: screen panel facing the chair
  const mon = { x: 62, y: 36, w: 76, h: 54, z: T + 66 };
  // laptop
  const lap = { x: 126, y: 48, w: 40, d: 26 };
  const lid = { x: lap.x + 1, y: lap.y, w: 38, h: 28, z: T + 3 + 28 };
  // lamp
  const lampBase = P(42, 30, T);
  const lampElbow = P(42, 30, T + 44);
  const shade = P(58, 42, T + 52);
  const pool = P(56, 56, T);
  // book stack on the desk, front-left
  const stack = { x: 36, y: 54, w: 30, d: 22 };
  const topBookZ = T + 17;
  const openAt = {
    x: stack.x + stack.w / 2,
    y: stack.y + stack.d / 2,
    z: topBookZ + 58,
  };
  // mug
  const mug = P(118, 70, T);
  const mugTop = P(118, 70, T + 13);
  // chair
  const chair = { x: 96, y: 112 };
  const chairBase = P(chair.x, chair.y, 4);
  const legs = [0, 72, 144, 216, 288].map((deg) => {
    const r = (deg * Math.PI) / 180;
    return P(chair.x + Math.cos(r) * 20, chair.y + Math.sin(r) * 20, 4);
  });
  // "Now reading" card above the laptop
  const card = { x: lap.x + lap.w / 2 + 6, y: lap.y - 10, z: 142 };
  // plant on the floor, back-left
  const [potCx, potTop] = P(12, 40, 26);
  const [, potBottom] = P(12, 40, 0);

  return (
    <svg
      viewBox="-184 -112 432 360"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Animated illustration of a neon workspace: a desk with a monitor typing code, a laptop, a lamp, books and a chair"
      className={`lib ${className}`}
    >
      <defs>
        <linearGradient id={`${id}-screen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b1452" />
          <stop offset="1" stopColor="#0c0826" />
        </linearGradient>
        <linearGradient id={`${id}-img`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="rgb(var(--accent))" />
          <stop offset="0.55" stopColor="#7b5cf0" />
          <stop offset="1" stopColor="#4fd8ff" />
        </linearGradient>
        <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe2a8" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffe2a8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-pot`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff8fb5" />
          <stop offset="1" stopColor="#b8336a" />
        </linearGradient>
        <radialGradient id={`${id}-halo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="rgb(var(--accent))" stopOpacity="0.5" />
          <stop offset="0.6" stopColor="#7b5cf0" stopOpacity="0.15" />
          <stop offset="1" stopColor="#7b5cf0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-warm`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-lapclip`}>
          <rect x="2" y="2" width={lid.w - 4} height={lid.h - 5} rx="1" />
        </clipPath>
      </defs>

      {/* glow, floating floor and rug */}
      <ellipse
        cx="20"
        cy="110"
        rx="250"
        ry="140"
        fill={`url(#${id}-halo)`}
        className="lib-halo"
      />
      <polygon
        points={pts([P(FX, 0, 0), P(FX, FY, 0), P(FX, FY, -10), P(FX, 0, -10)])}
        className="lib-floor-side"
      />
      <polygon
        points={pts([P(0, FY, 0), P(FX, FY, 0), P(FX, FY, -10), P(0, FY, -10)])}
        className="lib-floor-front"
      />
      <polygon
        points={pts([P(0, 0), P(FX, 0), P(FX, FY), P(0, FY)])}
        className="lib-floor"
      />
      {[42, 84, 126, 168].map((x) => (
        <line
          key={`fx${x}`}
          {...line(P(x, 0), P(x, FY))}
          className="lib-floor-line"
        />
      ))}
      {[50, 100].map((y) => (
        <line
          key={`fy${y}`}
          {...line(P(0, y), P(FX, y))}
          className="lib-floor-line"
        />
      ))}
      <polyline
        points={pts([P(FX, 0), P(FX, FY), P(0, FY)])}
        fill="none"
        className="lib-neon"
      />
      <g transform={plane(0.2)}>
        <ellipse
          cx="100"
          cy="88"
          rx="78"
          ry="52"
          fill="rgb(var(--accent))"
          opacity="0.14"
        />
        <ellipse
          cx="100"
          cy="88"
          rx="78"
          ry="52"
          fill="none"
          stroke="rgb(var(--accent))"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          className="lib-rug"
        />
      </g>

      {/* plant, back-left on the floor */}
      <path
        d={`M${potCx - 14},${potTop} L${potCx - 11},${potBottom} A11 5 0 0 0 ${
          potCx + 11
        },${potBottom} L${potCx + 14},${potTop} Z`}
        fill={`url(#${id}-pot)`}
      />
      <ellipse cx={potCx} cy={potTop} rx="14" ry="6" fill="#6b2a4a" />
      <g
        className="lib-sway"
        style={{ transformOrigin: `${potCx}px ${potTop}px` }}
      >
        <path
          d={`M${potCx},${potTop} C${potCx - 24},${potTop - 20} ${potCx - 28},${
            potTop - 46
          } ${potCx - 10},${potTop - 60} C${potCx - 6},${potTop - 36} ${
            potCx - 2
          },${potTop - 18} ${potCx},${potTop} Z`}
          fill="#2fd3b0"
        />
        <path
          d={`M${potCx},${potTop} C${potCx + 22},${potTop - 16} ${potCx + 32},${
            potTop - 36
          } ${potCx + 20},${potTop - 52} C${potCx + 10},${potTop - 30} ${
            potCx + 4
          },${potTop - 14} ${potCx},${potTop} Z`}
          fill="#22b394"
        />
        <path
          d={`M${potCx},${potTop} C${potCx - 4},${potTop - 30} ${potCx + 2},${
            potTop - 56
          } ${potCx + 4},${potTop - 72} C${potCx + 9},${potTop - 50} ${
            potCx + 6
          },${potTop - 24} ${potCx},${potTop} Z`}
          fill="#5ff0cf"
        />
      </g>

      {/* desk: legs then the top */}
      {[
        [DESK.x + 4, DESK.y + 4],
        [DESK.x + DESK.w - 8, DESK.y + 4],
        [DESK.x + 4, DESK.y + DESK.d - 8],
        [DESK.x + DESK.w - 8, DESK.y + DESK.d - 8],
      ].map(([lx, ly]) => (
        <Box
          key={`${lx},${ly}`}
          x={lx}
          y={ly}
          z={0}
          w={4}
          d={4}
          h={T - DESK.slab}
          top="#5a37d6"
          front="#3b2385"
          right="#2a1870"
        />
      ))}
      <Box
        x={DESK.x}
        y={DESK.y}
        z={T - DESK.slab}
        w={DESK.w}
        d={DESK.d}
        h={DESK.slab}
        top="#7b5cf0"
        front="#4a2aa8"
        right="#3b2385"
      />
      <line
        {...line(
          P(DESK.x, DESK.y + DESK.d, T),
          P(DESK.x + DESK.w, DESK.y + DESK.d, T),
        )}
        className="lib-neon"
      />

      {/* monitor */}
      <rect
        transform={plane(T)}
        x="92"
        y="28"
        width="16"
        height="10"
        rx="3"
        fill="#2e1a72"
      />
      <polygon
        points={pts([
          P(98, 36, T),
          P(102, 36, T),
          P(102, 36, mon.z - mon.h + 2),
          P(98, 36, mon.z - mon.h + 2),
        ])}
        fill="#4a2aa8"
      />
      <polygon
        points={pts([
          P(mon.x + mon.w, mon.y - 4, mon.z),
          P(mon.x + mon.w, mon.y, mon.z),
          P(mon.x + mon.w, mon.y, mon.z - mon.h),
          P(mon.x + mon.w, mon.y - 4, mon.z - mon.h),
        ])}
        fill="#1a0f45"
      />
      <rect
        transform={plane(mon.z)}
        x={mon.x}
        y={mon.y - 4}
        width={mon.w}
        height="4"
        fill="#3b2385"
      />
      <g transform={upright(mon.x, mon.y, mon.z)}>
        <rect
          x="0"
          y="0"
          width={mon.w}
          height={mon.h}
          rx="2"
          fill="#120c36"
          stroke="#c4b5ff"
          strokeOpacity="0.6"
          strokeWidth="0.8"
        />
        <rect
          x="3"
          y="3"
          width={mon.w - 6}
          height={mon.h - 9}
          rx="1"
          fill={`url(#${id}-screen)`}
        />
        <rect
          x="3"
          y="3"
          width={mon.w - 6}
          height="5"
          fill="#fff"
          opacity="0.07"
        />
        <circle cx="6" cy="5.5" r="0.9" fill="#ff6b9d" />
        <circle cx="9" cy="5.5" r="0.9" fill="#f0b45a" />
        <circle cx="12" cy="5.5" r="0.9" fill="#2fd3b0" />
        {CODE.map((segments, row) => (
          <g key={row}>
            <rect
              x="5"
              y={11.3 + row * 5}
              width="2.5"
              height="1.4"
              fill="#c4b5ff"
              opacity="0.35"
            />
            {segments.map(([indent, len, color]) => (
              <line
                key={indent}
                x1={11 + indent}
                y1={12 + row * 5}
                x2={11 + indent + len}
                y2={12 + row * 5}
                pathLength="1"
                stroke={color}
                strokeWidth="2.4"
                className="phone-type"
                style={{ animationDelay: `${row * 0.6 + indent * 0.01}s` }}
              />
            ))}
          </g>
        ))}
        <rect
          x="11"
          y={10.6 + CODE.length * 5}
          width="1.4"
          height="3"
          fill="#fff"
          className="ws-cursor"
        />
        <circle
          cx={mon.w / 2}
          cy={mon.h - 3}
          r="1"
          fill="#c4b5ff"
          opacity="0.7"
        />
      </g>

      {/* lamp light, then the lamp */}
      <ellipse
        cx={pool[0]}
        cy={pool[1]}
        rx="44"
        ry="20"
        fill={`url(#${id}-warm)`}
        className="lib-lamp"
      />
      <polygon
        points={pts([
          [shade[0] - 9, shade[1] + 3],
          [shade[0] + 9, shade[1] + 3],
          [pool[0] + 32, pool[1]],
          [pool[0] - 32, pool[1]],
        ])}
        fill={`url(#${id}-beam)`}
        className="lib-lamp"
      />
      <ellipse
        cx={lampBase[0]}
        cy={lampBase[1]}
        rx="8"
        ry="3.5"
        fill="#2e1a72"
      />
      <line
        {...line(lampBase, lampElbow)}
        stroke="#c4b5ff"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <line
        {...line(lampElbow, shade)}
        stroke="#c4b5ff"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx={lampElbow[0]} cy={lampElbow[1]} r="2.4" fill="#7b5cf0" />
      <path
        d={`M${shade[0] - 10},${shade[1] + 3} L${shade[0] - 5},${
          shade[1] - 8
        } L${shade[0] + 5},${shade[1] - 8} L${shade[0] + 10},${shade[1] + 3} Z`}
        fill="rgb(var(--accent))"
      />
      <ellipse
        cx={shade[0]}
        cy={shade[1] + 3}
        rx="10"
        ry="3"
        fill="#ffe2a8"
        className="lib-lamp"
      />

      {/* laptop: base, keyboard, then the lid with a page scrolling */}
      <Box
        x={lap.x}
        y={lap.y}
        z={T}
        w={lap.w}
        d={lap.d}
        h={3}
        top="#d9d0ff"
        front="#8f84c9"
        right="#a79be0"
        rx={2}
      />
      <g transform={plane(T + 3)}>
        {[0, 1, 2].map((row) => (
          <rect
            key={row}
            x={lap.x + 4}
            y={lap.y + 4 + row * 4}
            width={lap.w - 8}
            height="2.6"
            rx="0.8"
            fill="#8f84c9"
          />
        ))}
        <rect
          x={lap.x + 14}
          y={lap.y + 17}
          width="12"
          height="6"
          rx="1"
          fill="#b8abef"
        />
      </g>
      <polygon
        points={pts([
          P(lid.x + lid.w, lid.y - 2, lid.z),
          P(lid.x + lid.w, lid.y, lid.z),
          P(lid.x + lid.w, lid.y, lid.z - lid.h),
          P(lid.x + lid.w, lid.y - 2, lid.z - lid.h),
        ])}
        fill="#8f84c9"
      />
      <g transform={upright(lid.x, lid.y, lid.z)}>
        <rect x="0" y="0" width={lid.w} height={lid.h} rx="2" fill="#2a1d6e" />
        <g clipPath={`url(#${id}-lapclip)`}>
          <rect
            x="2"
            y="2"
            width={lid.w - 4}
            height={lid.h - 5}
            fill="#fdf6e6"
          />
          <g className="ws-scroll">
            <rect
              x="2"
              y="2"
              width={lid.w - 4}
              height="4"
              fill="rgb(var(--accent))"
            />
            <rect
              x="5"
              y="8"
              width="16"
              height="10"
              rx="1"
              fill={`url(#${id}-img)`}
            />
            <line
              x1="23"
              y1="9.5"
              x2="33"
              y2="9.5"
              stroke="#2a1d6e"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <line
              x1="23"
              y1="12.5"
              x2="31"
              y2="12.5"
              stroke="#8a7ab8"
              strokeWidth="1"
              strokeLinecap="round"
            />
            <line
              x1="23"
              y1="15"
              x2="32"
              y2="15"
              stroke="#8a7ab8"
              strokeWidth="1"
              strokeLinecap="round"
            />
            {[21, 24, 27, 30, 33, 36, 39, 42].map((y, i) => (
              <line
                key={y}
                x1="5"
                y1={y}
                x2={i % 3 === 2 ? 24 : 33}
                y2={y}
                stroke="#8a7ab8"
                strokeWidth="1"
                strokeLinecap="round"
              />
            ))}
            <rect
              x="5"
              y="45"
              width="28"
              height="8"
              rx="1"
              fill={`url(#${id}-img)`}
              opacity="0.7"
            />
          </g>
        </g>
      </g>

      {/* mug with steam */}
      <path
        d={`M${mug[0] - 8},${mugTop[1]} L${mug[0] - 8},${mug[1]} A8 4 0 0 0 ${
          mug[0] + 8
        },${mug[1]} L${mug[0] + 8},${mugTop[1]} Z`}
        fill="#ff6b9d"
      />
      <ellipse cx={mug[0]} cy={mugTop[1]} rx="8" ry="4" fill="#5a1530" />
      <path
        d={`M${mug[0] + 8},${mugTop[1] + 3} q6,1 5,6 q-1,4 -5,4`}
        fill="none"
        stroke="#ff6b9d"
        strokeWidth="2"
      />
      {[-4, 1, 6].map((dx, i) => (
        <path
          key={dx}
          d={`M${mug[0] + dx},${mugTop[1] - 4} q-4,-6 0,-12 q4,-6 0,-12`}
          className="ws-steam"
          style={{ animationDelay: `${i * 0.7}s` }}
        />
      ))}

      {/* book stack on the desk; the top book lifts off and opens */}
      <FlatBook
        x={stack.x}
        y={stack.y}
        z={T}
        w={stack.w}
        d={stack.d}
        h={6}
        c={BOOKS[4]}
      />
      <FlatBook
        x={stack.x + 2}
        y={stack.y + 1}
        z={T + 6}
        w={stack.w - 3}
        d={stack.d - 2}
        h={5}
        c={BOOKS[0]}
      />
      <FlatBook
        x={stack.x - 1}
        y={stack.y}
        z={T + 11}
        w={stack.w + 1}
        d={stack.d}
        h={6}
        c={BOOKS[1]}
      />
      <g className="ws-lift">
        <FlatBook
          x={stack.x + 1}
          y={stack.y + 2}
          z={topBookZ}
          w={stack.w - 2}
          d={stack.d - 3}
          h={5}
          c={BOOKS[3]}
        />
      </g>

      {/* office chair, in front of the desk */}
      <g
        className="ws-chair"
        style={{ transformOrigin: `${chairBase[0]}px ${chairBase[1]}px` }}
      >
        {legs.map((end, i) => (
          <g key={i}>
            <line
              {...line(chairBase, end)}
              stroke="#2e1a72"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <ellipse cx={end[0]} cy={end[1] + 3} rx="3" ry="2" fill="#1a0f45" />
          </g>
        ))}
        <line
          {...line(chairBase, P(chair.x, chair.y, 30))}
          stroke="#a79be0"
          strokeWidth="3.2"
        />
        <rect
          transform={plane(28)}
          x={chair.x - 16}
          y={chair.y - 15}
          width="32"
          height="30"
          rx="7"
          fill="rgb(var(--accent-dark))"
        />
        <rect
          transform={plane(32)}
          x={chair.x - 16}
          y={chair.y - 15}
          width="32"
          height="30"
          rx="7"
          fill="rgb(var(--accent))"
        />
        {/* armrests */}
        {[-17, 15].map((dx) => (
          <g key={dx}>
            <line
              {...line(
                P(chair.x + dx + 1, chair.y + 4, 32),
                P(chair.x + dx + 1, chair.y + 4, 44),
              )}
              stroke="#2e1a72"
              strokeWidth="2.4"
            />
            <rect
              transform={plane(44)}
              x={chair.x + dx}
              y={chair.y - 6}
              width="3"
              height="16"
              rx="1.5"
              fill="#3b2385"
            />
          </g>
        ))}
        {/* backrest, seen from behind */}
        <line
          {...line(P(chair.x, chair.y + 14, 32), P(chair.x, chair.y + 16, 46))}
          stroke="#2e1a72"
          strokeWidth="3"
        />
        <g transform={upright(chair.x - 13, chair.y + 16, 84)}>
          <rect
            x="0"
            y="0"
            width="26"
            height="40"
            rx="7"
            fill="rgb(var(--accent-dark))"
          />
          <rect
            x="3"
            y="4"
            width="20"
            height="32"
            rx="5"
            fill="rgb(var(--accent))"
            opacity="0.85"
          />
        </g>
      </g>

      {/* pile of books on the floor, right of the desk */}
      <FlatBook x={176} y={92} z={0} w={26} d={20} h={7} c={BOOKS[2]} />
      <FlatBook x={178} y={93} z={7} w={22} d={18} h={6} c={BOOKS[3]} />
      <FlatBook x={175} y={91} z={13} w={27} d={21} h={7} c={BOOKS[4]} />
      <FlatBook x={177} y={94} z={20} w={23} d={17} h={6} c={BOOKS[0]} />

      {/* the lifted book, open: pages flip and letters rise */}
      <g className="ws-open">
        <g transform={plane(openAt.z)}>
          <g transform={`translate(${openAt.x} ${openAt.y})`}>
            <rect
              x="-30"
              y="-19"
              width="60"
              height="38"
              rx="3"
              fill={BOOKS[3].spine}
            />
            <rect
              x="-28"
              y="-17"
              width="27"
              height="34"
              rx="2"
              fill="#fdf6e6"
            />
            <rect x="1" y="-17" width="27" height="34" rx="2" fill="#f6ecd4" />
            {[-11, -6, -1, 4, 9].map((ly) => (
              <g key={ly}>
                <line
                  x1="-25"
                  y1={ly}
                  x2="-5"
                  y2={ly}
                  stroke="#8a7ab8"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
                <line
                  x1="5"
                  y1={ly}
                  x2="24"
                  y2={ly}
                  stroke="#8a7ab8"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </g>
            ))}
            <g className="lib-flip">
              <rect
                x="1"
                y="-17"
                width="27"
                height="34"
                rx="2"
                fill="#fffaf0"
                stroke="#e5d8b8"
                strokeWidth="0.6"
              />
            </g>
            <line
              x1="0"
              y1="-18"
              x2="0"
              y2="18"
              stroke="#c9b98f"
              strokeWidth="1"
            />
          </g>
        </g>
        {GLYPHS.map((g, i) => {
          const [gx, gy] = P(openAt.x - 16 + i * 11, openAt.y, openAt.z + 10);
          return (
            <text
              key={g}
              x={gx}
              y={gy}
              className="lib-glyph"
              style={{ animationDelay: `${i * 0.5}s` }}
              fontSize="10"
              fontWeight="900"
              textAnchor="middle"
              fontFamily="Roboto, sans-serif"
            >
              {g}
            </text>
          );
        })}
      </g>

      {/* "Now reading" card above the laptop, with lines down to its screen */}
      <g className="lib-float" style={{ animationDuration: "7s" }}>
        {[
          [P(card.x - 30, card.y - 18, card.z), P(lid.x, lid.y, lid.z)],
          [P(card.x + 30, card.y - 18, card.z), P(lid.x + lid.w, lid.y, lid.z)],
          [
            P(card.x - 30, card.y + 18, card.z),
            P(lid.x, lid.y, lid.z - lid.h + 2),
          ],
          [
            P(card.x + 30, card.y + 18, card.z),
            P(lid.x + lid.w, lid.y, lid.z - lid.h + 2),
          ],
        ].map(([a, b], i) => (
          <line key={i} {...line(a, b)} className="phone-link" />
        ))}
        <g transform={plane(card.z)}>
          <g transform={`translate(${card.x} ${card.y})`}>
            <rect
              x="-34"
              y="-22"
              width="68"
              height="44"
              rx="5"
              fill="#2a1d6e"
              fillOpacity="0.92"
              stroke="#c4b5ff"
              strokeWidth="1"
            />
            <rect
              x="-28"
              y="-16"
              width="16"
              height="22"
              rx="2"
              fill="rgb(var(--accent))"
            />
            <line
              x1="-24"
              y1="-10"
              x2="-16"
              y2="-10"
              stroke="#fff"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <text
              x="-7"
              y="-11"
              fontSize="5.5"
              fontWeight="900"
              fill="#fff"
              fontFamily="Roboto, sans-serif"
              letterSpacing="0.4"
            >
              NOW READING
            </text>
            <line
              x1="-7"
              y1="-3"
              x2="24"
              y2="-3"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="-7"
              y1="3"
              x2="14"
              y2="3"
              stroke="#d9d0ff"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <rect
              x="-28"
              y="11"
              width="56"
              height="4"
              rx="2"
              fill="#fff"
              opacity="0.25"
            />
            <rect
              x="-28"
              y="11"
              width="56"
              height="4"
              rx="2"
              fill="#4fd8ff"
              className="lib-progress"
            />
          </g>
        </g>
      </g>

      {/* code badge near the monitor */}
      <g
        className="lib-float"
        style={{ animationDelay: "1.5s", animationDuration: "5s" }}
      >
        <g transform={plane(112)}>
          <rect
            x="22"
            y="0"
            width="30"
            height="18"
            rx="9"
            fill="rgb(var(--accent))"
          />
          <text
            x="37"
            y="12.4"
            fontSize="9"
            fontWeight="900"
            textAnchor="middle"
            fill="#fff"
            fontFamily="Roboto, sans-serif"
          >
            {"</>"}
          </text>
        </g>
      </g>
    </svg>
  );
};

export default LibraryIllustration;
