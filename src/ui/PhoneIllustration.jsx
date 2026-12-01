import { useId, useLayoutEffect, useRef, useState } from "react";

/**
 * An isometric phone showing a blog post that keeps taking itself apart and
 * putting itself back together. The post's pieces (app bar, cover image,
 * title, author, body text, READ button, likes) fly out of the screen in
 * different directions, tilting as they go, while a glass screen guard and a
 * wireframe "skeleton" rise straight up. They hang apart for a moment, then
 * fly back into their slots. From desktop width up, the cover image, title
 * and READ button fly further left and hover in the gap beside the hero card
 * (measured at runtime, see useGapReach). One loop is 10s; each piece's
 * timing is in index.css (phone-layer-N / phone-spin-N / phone-apart-N).
 * Drawn in code.
 *
 * Flat things are drawn as normal 2D SVG inside a "plane" transform that lays
 * them into the isometric view. Local units: the phone is 100 × 190 and its
 * screen sits at height SCREEN_Z.
 */

const UNIT = 26;
const A = (Math.cos(Math.PI / 6) * UNIT) / 20;
const B = (0.5 * UNIT) / 20;

/** Transform that lays 2D content flat at height z. */
const plane = (z) => `matrix(${A} ${B} ${-A} ${B} 0 ${-z})`;
/** A point on a plane at height z, in screen coordinates. */
const P = (x, y, z = 0) => [(x - y) * A, (x + y) * B - z];

const SCREEN_Z = 10.5;
const FONT = "Roboto, sans-serif";
const HEART =
  "M0,3 C0,-1 6,-1 6,3 C6,-1 12,-1 12,3 C12,7 6,10 6,11 C6,10 0,7 0,3 Z";

/**
 * A piece of the screen that flies out and back.
 *  slot:  its place on the screen [x, y, w, h] (local units)
 *  to:    where it flies to: x/y move it across the phone's plane, z lifts it
 *  spin:  how far it turns (degrees, flat in the plane) while apart
 *  order: 0 = first to leave and last to land
 *  reach: extra [x, y] move in screen units, from lg up, that carries the
 *         piece into the gap beside the hero card (no lines back to its slot)
 * Children are drawn in slot coordinates.
 */
const Piece = ({
  slot,
  to,
  spin = 0,
  order,
  radius = 4,
  reach,
  id,
  children,
}) => {
  const [x, y, w, h] = slot;
  const { x: tx = 0, y: ty = 0, z } = to;
  const [ex, ey] = P(tx, ty, z);
  const [hx, hy] = P(0, 0, SCREEN_Z);
  const corners = [
    [x, y],
    [x + w, y],
    [x, y + h],
    [x + w, y + h],
  ];

  return (
    <>
      {/* shadow in its slot and lines back to it: only while apart */}
      <g className={`phone-apart phone-apart-${order}`}>
        <rect
          transform={plane(SCREEN_Z)}
          x={x}
          y={y}
          width={w}
          height={h}
          rx={radius}
          fill="#05010f"
          opacity="0.35"
          filter={`url(#${id}-soft)`}
        />
        {!reach &&
          corners.map(([cx, cy]) => {
            const [x1, y1] = P(cx + tx, cy + ty, z);
            const [x2, y2] = P(cx, cy, SCREEN_Z);
            return (
              <line
                key={`${cx},${cy}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="phone-link"
              />
            );
          })}
      </g>
      <g
        className={`phone-layer phone-layer-${order}`}
        style={{
          "--home-x": `${(hx - ex).toFixed(1)}px`,
          "--home-y": `${(hy - ey).toFixed(1)}px`,
        }}
      >
        <g
          className={reach ? `phone-reach phone-reach-${order}` : undefined}
          style={
            reach
              ? {
                  "--reach-x-lg": `${reach[0]}px`,
                  "--reach-y-lg": `${reach[1]}px`,
                }
              : undefined
          }
        >
          <g transform={plane(z)}>
            <g transform={`translate(${tx} ${ty})`}>
              <g
                className={`phone-spin phone-spin-${order}`}
                style={{ "--spin": `${spin}deg` }}
              >
                {children}
              </g>
            </g>
          </g>
        </g>
      </g>
    </>
  );
};

/** Dashed outline left on the screen where a piece flew out. */
const Slot = ({ x, y, w, h, r = 4 }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} className="phone-slot" />
);

/* Where each piece sits on the screen. */
const SLOTS = {
  appbar: [10, 20, 80, 13],
  image: [10, 38, 80, 46],
  title: [10, 89, 74, 18],
  author: [10, 108, 46, 10],
  body: [10, 120, 80, 36],
  button: [10, 160, 46, 14],
  likes: [60, 160, 30, 14],
};

/* The pieces that go to the gap beside the card: where they fly to, and how far
   down the card (0 = top, 1 = bottom) each should hover. */
const GAP_PIECES = {
  image: { slot: SLOTS.image, to: { x: -74, y: -10, z: 70 }, at: 0.18 },
  title: { slot: SLOTS.title, to: { x: 68, y: -24, z: 50 }, at: 0.55 },
  button: { slot: SLOTS.button, to: { x: -12, y: 40, z: 40 }, at: 0.88 },
};
const GAP_MARGIN = 24; // space between the card and a piece, incl. room for its tilt (svg units)

/** Screen-space box of a piece when it's apart (before any reach). */
const apartBox = ({ slot: [x, y, w, h], to: { x: tx = 0, y: ty = 0, z } }) => {
  const pts = [
    [x, y],
    [x + w, y],
    [x, y + h],
    [x + w, y + h],
  ].map(([cx, cy]) => P(cx + tx, cy + ty, z));
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return {
    left: Math.min(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys),
  };
};

/**
 * Works out how far each gap piece must travel so that, when apart, it hovers
 * just right of the hero card (found via data-hero / data-hero-card set by
 * PageShell), spread down the card's height. Re-measures on resize.
 */
function useGapReach(svgRef) {
  const [reach, setReach] = useState({});

  useLayoutEffect(() => {
    const svg = svgRef.current;
    const hero = svg?.closest("[data-hero]");
    const card = hero?.querySelector("[data-hero-card]");
    if (!svg || !card) return undefined;

    const measure = () => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const toSvg = ctm.inverse();
      const r = card.getBoundingClientRect();
      const topRight = new DOMPoint(r.right, r.top).matrixTransform(toSvg);
      const bottom = new DOMPoint(r.right, r.bottom).matrixTransform(toSvg);
      const next = {};
      for (const [name, piece] of Object.entries(GAP_PIECES)) {
        const box = apartBox(piece);
        const targetLeft = topRight.x + GAP_MARGIN;
        const targetMid = topRight.y + (bottom.y - topRight.y) * piece.at;
        next[name] = [
          Math.round(targetLeft - box.left),
          Math.round(targetMid - (box.top + box.bottom) / 2),
        ];
      }
      setReach(next);
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(hero);
    window.addEventListener("resize", measure);
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [svgRef]);

  return {
    image: reach.image ?? [0, 0],
    title: reach.title ?? [0, 0],
    button: reach.button ?? [0, 0],
  };
}

const PhoneIllustration = ({ className = "" }) => {
  const id = `phone${useId().replace(/:/g, "")}`;
  const svgRef = useRef(null);
  const reach = useGapReach(svgRef);
  const typed = [
    [124, 86],
    [131, 80],
    [138, 84],
    [145, 62],
    [152, 76],
  ];

  return (
    <svg
      ref={svgRef}
      viewBox="-230 -138 352 350"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Animated illustration of a phone showing a blog post that flies apart and puts itself back together"
      className={`phone ${className}`}
    >
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b6cff" />
          <stop offset="0.55" stopColor="#5a37d6" />
          <stop offset="1" stopColor="#3a1f9e" />
        </linearGradient>
        <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2e1a7a" />
          <stop offset="1" stopColor="#170c48" />
        </linearGradient>
        <linearGradient id={`${id}-screen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b1452" />
          <stop offset="1" stopColor="#0c0826" />
        </linearGradient>
        <linearGradient id={`${id}-card`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1f6e" />
          <stop offset="1" stopColor="#1a1350" />
        </linearGradient>
        <linearGradient id={`${id}-img`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="rgb(var(--accent))" />
          <stop offset="0.55" stopColor="#7b5cf0" />
          <stop offset="1" stopColor="#4fd8ff" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#bfe9ff" stopOpacity="0.45" />
          <stop offset="0.45" stopColor="#8f7bff" stopOpacity="0.14" />
          <stop offset="1" stopColor="#bfe9ff" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-halo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="rgb(var(--accent))" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#7b5cf0" stopOpacity="0.18" />
          <stop offset="1" stopColor="#7b5cf0" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-imgclip`}>
          <rect x="10" y="38" width="80" height="46" rx="5" />
        </clipPath>
        <filter id={`${id}-blur`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id={`${id}-soft`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>

      {/* glow on the ground and the phone's shadow */}
      <ellipse
        cx="-60"
        cy="100"
        rx="230"
        ry="120"
        fill={`url(#${id}-halo)`}
        className="phone-halo"
      />
      <rect
        transform={plane(0)}
        x="-6"
        y="6"
        width="112"
        height="196"
        rx="18"
        fill="#140a3a"
        opacity="0.45"
        filter={`url(#${id}-blur)`}
      />

      {/* phone body: stacked copies make the rounded sides, then the face */}
      {[0, 2, 4, 6, 8].map((z) => (
        <rect
          key={z}
          transform={plane(z)}
          x="0"
          y="0"
          width="100"
          height="190"
          rx="14"
          fill={`url(#${id}-side)`}
        />
      ))}
      <rect
        transform={plane(10)}
        x="0"
        y="0"
        width="100"
        height="190"
        rx="14"
        fill={`url(#${id}-body)`}
        stroke="#c4b5ff"
        strokeOpacity="0.8"
        strokeWidth="1.2"
      />
      <rect
        transform={plane(6)}
        x="100"
        y="46"
        width="2"
        height="22"
        rx="1"
        fill="rgb(var(--accent))"
      />

      {/* the empty screen: status bar and a dashed slot for every piece */}
      <g transform={plane(SCREEN_Z)}>
        <rect
          x="6"
          y="10"
          width="88"
          height="170"
          rx="9"
          fill={`url(#${id}-screen)`}
        />
        <rect x="38" y="4" width="24" height="2.5" rx="1.25" fill="#2a1d6e" />
        <circle cx="12" cy="15" r="1.4" fill="#fff" opacity="0.5" />
        <circle cx="16" cy="15" r="1.4" fill="#fff" opacity="0.5" />
        <rect
          x="74"
          y="13.6"
          width="14"
          height="2.8"
          rx="1.4"
          fill="#fff"
          opacity="0.5"
        />
        {Object.entries(SLOTS).map(([name, [x, y, w, h]]) => (
          <Slot
            key={name}
            x={x}
            y={y}
            w={w}
            h={h}
            r={name === "button" || name === "likes" ? 7 : 4}
          />
        ))}
        <rect
          x="6"
          y="10"
          width="88"
          height="170"
          rx="9"
          fill="rgb(var(--accent))"
          className="phone-snap"
        />
      </g>

      {/* pieces, lowest first so higher ones are drawn over them */}
      <Piece
        id={id}
        order={8}
        slot={SLOTS.body}
        to={{ x: 58, y: 30, z: 26 }}
        spin={-6}
      >
        <rect
          x="10"
          y="120"
          width="80"
          height="36"
          rx="4"
          fill={`url(#${id}-card)`}
        />
        {typed.map(([y, x2], i) => (
          <line
            key={y}
            x1="13"
            y1={y}
            x2={x2}
            y2={y}
            pathLength="1"
            stroke="#b9a6ff"
            strokeWidth="3"
            opacity="0.75"
            className="phone-type"
            style={{ animationDelay: `${i * 0.45}s` }}
          />
        ))}
      </Piece>

      <Piece
        id={id}
        order={7}
        slot={SLOTS.author}
        to={{ x: -68, y: 22, z: 34 }}
        spin={12}
      >
        <rect
          x="10"
          y="108"
          width="46"
          height="10"
          rx="5"
          fill={`url(#${id}-card)`}
        />
        <circle cx="15.5" cy="113" r="3.6" fill="#ffd27a" />
        <line
          x1="22"
          y1="113"
          x2="50"
          y2="113"
          stroke="#b9a6ff"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </Piece>

      <Piece
        id={id}
        order={6}
        slot={SLOTS.button}
        to={GAP_PIECES.button.to}
        spin={-14}
        radius={7}
        reach={reach.button}
      >
        <rect
          x="10"
          y="160"
          width="46"
          height="14"
          rx="7"
          fill="rgb(var(--accent))"
          opacity="0.6"
          filter={`url(#${id}-glow)`}
          className="phone-cta"
        />
        <rect
          x="10"
          y="160"
          width="46"
          height="14"
          rx="7"
          fill="rgb(var(--accent))"
        />
        <text
          x="33"
          y="169.5"
          fontSize="7"
          fontWeight="700"
          textAnchor="middle"
          fill="#fff"
          fontFamily={FONT}
        >
          READ
        </text>
        <circle
          cx="44"
          cy="167"
          r="7"
          fill="none"
          stroke="#fff"
          strokeWidth="1.2"
          className="phone-ripple"
        />
      </Piece>

      <Piece
        id={id}
        order={5}
        slot={SLOTS.title}
        to={GAP_PIECES.title.to}
        spin={7}
        reach={reach.title}
      >
        <rect
          x="10"
          y="89"
          width="74"
          height="18"
          rx="4"
          fill={`url(#${id}-card)`}
        />
        <line
          x1="13"
          y1="94"
          x2="80"
          y2="94"
          stroke="#fff"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <line
          x1="13"
          y1="102"
          x2="56"
          y2="102"
          stroke="#fff"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </Piece>

      <Piece
        id={id}
        order={4}
        slot={SLOTS.appbar}
        to={{ x: -14, y: -44, z: 60 }}
        spin={-6}
        radius={6.5}
      >
        <rect x="10" y="20" width="80" height="13" rx="6.5" fill="#3a2d86" />
        <circle cx="17" cy="26.5" r="4" fill="rgb(var(--accent))" />
        <text
          x="25"
          y="29"
          fontSize="7"
          fontWeight="700"
          fill="#fff"
          fontFamily={FONT}
        >
          Pop.Blog
        </text>
        <rect
          x="76"
          y="24.5"
          width="9"
          height="1.3"
          rx="0.6"
          fill="#fff"
          opacity="0.8"
        />
        <rect
          x="76"
          y="27.5"
          width="9"
          height="1.3"
          rx="0.6"
          fill="#fff"
          opacity="0.8"
        />
      </Piece>

      <Piece
        id={id}
        order={3}
        slot={SLOTS.image}
        to={GAP_PIECES.image.to}
        spin={-9}
        radius={5}
        reach={reach.image}
      >
        <rect
          x="10"
          y="38"
          width="80"
          height="46"
          rx="5"
          fill={`url(#${id}-img)`}
          stroke="#d9d0ff"
          strokeOpacity="0.6"
          strokeWidth="0.8"
        />
        <polygon
          points="10,84 30,62 44,74 60,54 90,84"
          fill="#160a40"
          opacity="0.55"
        />
        <circle cx="74" cy="50" r="6" fill="#ffe2a8" opacity="0.95" />
        <g clipPath={`url(#${id}-imgclip)`}>
          <rect
            x="-30"
            y="30"
            width="26"
            height="70"
            fill={`url(#${id}-shine)`}
            className="phone-shine"
          />
        </g>
      </Piece>

      <Piece
        id={id}
        order={2}
        slot={SLOTS.likes}
        to={{ x: 58, y: 48, z: 82 }}
        spin={16}
        radius={7}
      >
        <rect
          x="60"
          y="160"
          width="30"
          height="14"
          rx="7"
          fill="#fff"
          stroke="rgb(var(--accent))"
          strokeWidth="1"
        />
        <g className="phone-pulse">
          <path
            d={HEART}
            transform="translate(64 162) scale(0.85)"
            fill="rgb(var(--accent))"
          />
        </g>
        <text
          x="81"
          y="169.6"
          fontSize="7"
          fontWeight="900"
          textAnchor="middle"
          fill="#2a1d6e"
          fontFamily={FONT}
        >
          24
        </text>
      </Piece>

      {/* glass screen guard and wireframe skeleton rise straight up */}
      <Piece
        id={id}
        order={1}
        slot={[6, 10, 88, 170]}
        to={{ z: 108 }}
        radius={9}
      >
        <rect
          x="6"
          y="10"
          width="88"
          height="170"
          rx="9"
          fill={`url(#${id}-glass)`}
          stroke="#bfe9ff"
          strokeOpacity="0.7"
          strokeWidth="0.9"
        />
        <polygon
          points="20,10 44,10 14,70 6,70 6,40"
          fill="#fff"
          opacity="0.18"
        />
        <polygon points="52,10 60,10 22,90 14,90" fill="#fff" opacity="0.12" />
      </Piece>

      <Piece
        id={id}
        order={0}
        slot={[0, 0, 100, 190]}
        to={{ z: 130 }}
        radius={14}
      >
        <g className="phone-wire">
          <rect x="0" y="0" width="100" height="190" rx="14" />
          <rect x="6" y="10" width="88" height="170" rx="9" />
          {Object.entries(SLOTS).map(([name, [x, y, w, h]]) => (
            <rect
              key={name}
              x={x}
              y={y}
              width={w}
              height={h}
              rx={name === "button" || name === "likes" ? 7 : 4}
            />
          ))}
        </g>
      </Piece>

      {/* tags drifting beside the phone */}
      <g className="phone-float" style={{ animationDelay: "0.6s" }}>
        <g transform={plane(30)}>
          <rect
            x="125"
            y="115"
            width="36"
            height="12"
            rx="6"
            fill="#2fb8e8"
            fillOpacity="0.55"
            stroke="#4fd8ff"
            strokeWidth="1"
          />
          <text
            x="143"
            y="123.4"
            fontSize="6.5"
            fontWeight="700"
            textAnchor="middle"
            fill="#fff"
            fontFamily={FONT}
          >
            #react
          </text>
          <rect
            x="165"
            y="115"
            width="40"
            height="12"
            rx="6"
            fill="rgb(var(--accent))"
            fillOpacity="0.6"
            stroke="rgb(var(--accent))"
            strokeWidth="1"
          />
          <text
            x="185"
            y="123.4"
            fontSize="6.5"
            fontWeight="700"
            textAnchor="middle"
            fill="#fff"
            fontFamily={FONT}
          >
            #nestjs
          </text>
        </g>
      </g>
    </svg>
  );
};

export default PhoneIllustration;
