import { useId } from "react";

/** Rotor positions in the drone's own drawing (back pair higher and closer). */
const ROTORS = [
  { x: 30, y: 24, back: true },
  { x: 98, y: 24, back: true },
  { x: 16, y: 50 },
  { x: 112, y: 50 },
];
const HUB = { x: 64, y: 44 };

const Rotor = ({ x, y, back, id }) => (
  <g>
    {/* hub */}
    <rect x={x - 4} y={y - 1} width="8" height="7" rx="2" fill="#8f82d6" />
    <ellipse cx={x} cy={y - 1} rx="4" ry="2" fill="#efeaff" />
    {/* warm glow ring and spinning disc */}
    <ellipse cx={x} cy={y - 4} rx="19" ry="6.5" fill="none" stroke="#ffb870" strokeWidth="2" opacity={back ? 0.55 : 0.8} filter={`url(#${id}-glow)`} />
    <ellipse cx={x} cy={y - 4} rx="17" ry="5.5" fill="#ffffff" opacity="0.22" />
    <g className="drone-blade" style={{ transformOrigin: `${x}px ${y - 4}px` }}>
      <rect x={x - 17} y={y - 5} width="34" height="2" rx="1" fill="#f6f3ff" opacity="0.9" />
    </g>
    <circle cx={x} cy={y - 4} r="1.6" fill="#5a4bb0" />
  </g>
);

const Drone = () => {
  const id = `drone${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 128 104" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-shell`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c7bdf5" />
        </linearGradient>
        <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9c8fe4" />
          <stop offset="1" stopColor="#6253b8" />
        </linearGradient>
        <radialGradient id={`${id}-lens`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#8ad8ff" />
          <stop offset="0.45" stopColor="#3a2c8f" />
          <stop offset="1" stopColor="#140c38" />
        </radialGradient>
        <filter id={`${id}-glow`} x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>

      {/* back rotors and arms sit behind the body */}
      {ROTORS.filter((r) => r.back).map((r) => (
        <g key={r.x}>
          <line x1={HUB.x} y1={HUB.y} x2={r.x} y2={r.y + 2} stroke="#7a6cc9" strokeWidth="6" strokeLinecap="round" />
          <line x1={HUB.x} y1={HUB.y - 1.5} x2={r.x} y2={r.y + 0.5} stroke="#d9d2fb" strokeWidth="3" strokeLinecap="round" />
          <Rotor {...r} id={id} />
        </g>
      ))}

      {/* cargo hanging under the drone */}
      <line x1="58" y1="58" x2="56" y2="76" stroke="#5b4fa3" strokeWidth="1" />
      <line x1="70" y1="58" x2="72" y2="76" stroke="#5b4fa3" strokeWidth="1" />
      <g className="drone-cargo">
        <polygon points="50,78 64,72 78,78 64,84" fill="#ffe2a8" />
        <polygon points="50,78 64,84 64,98 50,92" fill="#f0b45a" />
        <polygon points="64,84 78,78 78,92 64,98" fill="#c98a2e" />
        <polygon points="56,75.5 59,74.2 73,80.6 70,81.9" fill="#d99a3c" opacity="0.7" />
      </g>

      {/* body */}
      <ellipse cx="64" cy="50" rx="26" ry="12" fill={`url(#${id}-side)`} />
      <rect x="38" y="42" width="52" height="8" fill={`url(#${id}-side)`} />
      <ellipse cx="64" cy="42" rx="26" ry="12" fill={`url(#${id}-shell)`} />
      <ellipse cx="64" cy="40" rx="15" ry="6.5" fill="#8b78ea" />
      <ellipse cx="61" cy="38.5" rx="7" ry="2.4" fill="#ffffff" opacity="0.55" />
      <text x="64" y="44.2" textAnchor="middle" fontSize="7" fontWeight="900" fill="#ffffff" fontFamily="Roboto, sans-serif">
        P
      </text>

      {/* camera lens */}
      <circle cx="64" cy="55" r="6" fill="#4b3d9e" />
      <circle cx="64" cy="55" r="4.4" fill={`url(#${id}-lens)`} />
      <circle cx="62.5" cy="53.6" r="1.2" fill="#ffffff" opacity="0.9" />

      {/* status lights */}
      <circle cx="44" cy="50" r="2.2" fill="#ff4d6d" className="drone-led" />
      <circle cx="84" cy="50" r="2.2" fill="#4dffb8" className="drone-led drone-led-alt" />

      {/* front arms and rotors over the body */}
      {ROTORS.filter((r) => !r.back).map((r) => (
        <g key={r.x}>
          <line x1={HUB.x + (r.x < HUB.x ? -18 : 18)} y1={HUB.y + 4} x2={r.x} y2={r.y + 2} stroke="#7a6cc9" strokeWidth="6" strokeLinecap="round" />
          <line x1={HUB.x + (r.x < HUB.x ? -18 : 18)} y1={HUB.y + 2.5} x2={r.x} y2={r.y + 0.5} stroke="#e3ddff" strokeWidth="3" strokeLinecap="round" />
          <Rotor {...r} id={id} />
        </g>
      ))}
    </svg>
  );
};

/**
 * A delivery drone that hovers over the illustration, dashes across the hero
 * (over the text card) and ducks under the sidebar at the bottom-left,
 * hovers there, then flies back. Place it inside a `relative` container.
 * It sits below the header (z-10) and sidebar (z-30) on purpose.
 */
const FlyingDrone = ({ className = "" }) => (
  <div className={`pointer-events-none absolute inset-0 z-[5] ${className}`} aria-hidden="true">
    <div className="drone-flight absolute h-[68px] w-[84px] sm:h-[84px] sm:w-[104px]">
      <div className="drone-tilt h-full w-full">
        <div className="drone-bob h-full w-full drop-shadow-[0_10px_8px_rgba(40,20,90,0.35)]">
          <Drone />
        </div>
      </div>
    </div>
  </div>
);

export default FlyingDrone;
