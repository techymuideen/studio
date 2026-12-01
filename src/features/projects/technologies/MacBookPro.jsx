/**
 * A drawing of a MacBook Pro (Apple M3): notched display showing a code
 * editor and a preview of this site, on a dark aluminium body.
 * The wallpaper and highlights follow the site's accent colour.
 */
const CODE = [
  // [indent, width, accent?]
  [0, 46, true],
  [6, 62],
  [12, 40, true],
  [12, 70],
  [6, 30],
  [0, 18, true],
  [0, 0],
  [0, 52, true],
  [6, 74],
  [6, 44, true],
  [0, 12],
];

const MacBookPro = ({ className = "" }) => (
  <svg
    viewBox="0 0 320 206"
    className={className}
    role="img"
    aria-label="MacBook Pro with the M3 chip"
  >
    <defs>
      <linearGradient id="mbp-wall" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#14112e" />
        <stop offset="0.55" stopColor="#2c1f5c" />
        <stop offset="1" style={{ stopColor: "rgb(var(--accent))" }} />
      </linearGradient>
      <linearGradient id="mbp-lid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3b3c41" />
        <stop offset="1" stopColor="#2a2b2f" />
      </linearGradient>
      <linearGradient id="mbp-base" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#4a4b50" />
        <stop offset="1" stopColor="#2d2e32" />
      </linearGradient>
      <linearGradient id="mbp-glare" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
        <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
    </defs>

    {/* shadow */}
    <ellipse cx="160" cy="196" rx="150" ry="6" fill="#000" opacity="0.18" />

    {/* lid and display */}
    <rect x="30" y="4" width="260" height="170" rx="10" fill="url(#mbp-lid)" />
    <rect x="34" y="8" width="252" height="162" rx="7" fill="#050506" />
    <rect x="39" y="13" width="242" height="152" rx="3" fill="url(#mbp-wall)" />

    {/* menu bar */}
    <rect x="39" y="13" width="242" height="7" fill="#000" opacity="0.3" />
    <circle cx="46" cy="16.5" r="1.6" fill="#fff" opacity="0.85" />
    {[54, 66, 76].map((x) => (
      <rect
        key={x}
        x={x}
        y="15.6"
        width="8"
        height="1.8"
        rx="0.9"
        fill="#fff"
        opacity="0.6"
      />
    ))}
    {[256, 264, 272].map((x) => (
      <rect
        key={x}
        x={x}
        y="15.4"
        width="5"
        height="2.2"
        rx="1"
        fill="#fff"
        opacity="0.6"
      />
    ))}

    {/* notch + camera */}
    <path d="M147 13h26v5.5a3 3 0 0 1-3 3h-20a3 3 0 0 1-3-3z" fill="#050506" />
    <circle cx="160" cy="16.5" r="1.3" fill="#1b2433" />

    {/* code editor window */}
    <g>
      <rect x="52" y="30" width="138" height="112" rx="4" fill="#1e1e22" />
      <rect x="52" y="30" width="138" height="10" rx="4" fill="#2a2a30" />
      <rect x="52" y="36" width="138" height="4" fill="#2a2a30" />
      <circle cx="58" cy="35" r="1.7" fill="#ff5f57" />
      <circle cx="64" cy="35" r="1.7" fill="#febc2e" />
      <circle cx="70" cy="35" r="1.7" fill="#28c840" />
      <rect x="52" y="40" width="18" height="102" fill="#18181c" />
      {[46, 52, 58, 64].map((y) => (
        <rect
          key={y}
          x="56"
          y={y}
          width="10"
          height="2"
          rx="1"
          fill="#fff"
          opacity="0.18"
        />
      ))}
      {CODE.map(([indent, width, accent], i) =>
        width ? (
          <rect
            key={i}
            x={76 + indent}
            y={47 + i * 8}
            width={width}
            height="3"
            rx="1.5"
            fill={accent ? "rgb(var(--accent))" : "#cfd3dc"}
            opacity={accent ? 0.95 : 0.55}
          />
        ) : null,
      )}
      <rect
        className="mbp-cursor"
        x="90"
        y="134.5"
        width="1.6"
        height="5"
        fill="#fff"
      />
    </g>

    {/* site preview window */}
    <g>
      <rect x="160" y="58" width="108" height="86" rx="4" fill="#f3f3f3" />
      <rect x="160" y="58" width="108" height="9" rx="4" fill="#e2e2e2" />
      <rect x="160" y="63" width="108" height="4" fill="#e2e2e2" />
      <circle cx="165" cy="62.5" r="1.5" fill="#ff5f57" />
      <circle cx="170" cy="62.5" r="1.5" fill="#febc2e" />
      <circle cx="175" cy="62.5" r="1.5" fill="#28c840" />
      <rect x="183" y="61" width="60" height="3" rx="1.5" fill="#fff" />
      {/* sidebar + content of the site */}
      <rect x="163" y="70" width="22" height="71" rx="2" fill="#e9e9e9" />
      {[74, 81, 88, 95].map((y, i) => (
        <rect
          key={y}
          x="165"
          y={y}
          width="18"
          height="4.5"
          rx="1.5"
          fill={i === 1 ? "rgb(var(--accent-light))" : "#fff"}
        />
      ))}
      <rect x="188" y="70" width="77" height="4" rx="1" fill="#fff" />
      <rect
        x="190"
        y="71.2"
        width="14"
        height="1.6"
        rx="0.8"
        fill="rgb(var(--accent))"
      />
      <rect x="188" y="77" width="77" height="30" rx="2" fill="#fff" />
      <rect
        x="192"
        y="82"
        width="34"
        height="4"
        rx="1"
        fill="#333"
        opacity="0.75"
      />
      <rect x="192" y="89" width="26" height="2.5" rx="1" fill="#999" />
      <rect x="192" y="94" width="30" height="2.5" rx="1" fill="#999" />
      <path
        d="M236 103l9-16 9 6 9-10v20z"
        fill="rgb(var(--accent))"
        opacity="0.75"
      />
      <rect x="188" y="109" width="77" height="1.5" fill="rgb(var(--accent))" />
      {[188, 215, 242].map((x) => (
        <rect key={x} x={x} y="113" width="23" height="26" rx="2" fill="#fff" />
      ))}
    </g>

    {/* dock */}
    <rect
      x="118"
      y="152"
      width="84"
      height="10"
      rx="3"
      fill="#fff"
      opacity="0.22"
    />
    {[
      "#3d8bfd",
      "#28c840",
      "#ff9f0a",
      "#007ACC",
      "rgb(var(--accent))",
      "#8e8e93",
      "#ff375f",
    ].map((fill, i) => (
      <rect
        key={i}
        x={122 + i * 11}
        y="154"
        width="8"
        height="6"
        rx="1.6"
        style={{ fill }}
      />
    ))}

    {/* glass glare */}
    <rect
      x="39"
      y="13"
      width="242"
      height="152"
      rx="3"
      fill="url(#mbp-glare)"
    />

    {/* base */}
    <path
      d="M6 174h308v8.5a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z"
      fill="url(#mbp-base)"
    />
    <path d="M136 174h48v2a2 2 0 0 1-2 2h-44a2 2 0 0 1-2-2z" fill="#1f2023" />
    <path
      d="M9 185.5h302c-2 3-6 4.5-12 4.5H21c-6 0-10-1.5-12-4.5z"
      fill="#1c1d20"
    />
    <rect x="6" y="174" width="308" height="1" fill="#6b6c72" opacity="0.7" />
  </svg>
);

export default MacBookPro;
