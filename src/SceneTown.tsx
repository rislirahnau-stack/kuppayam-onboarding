// Screen 1 picture: a small Kerala town in flat 2D, drawn in code so each layer can move
// at its own depth. Far hills and buildings are pale (haze), near ones are warm and sharp.
// Drawn on the 796×868 stage; the drawing sits below the panel heading (from ~y 300).

type B = { x: number; w: number; h: number; d?: number; front: string; side: string; roof?: string; win?: string; rows?: number; cols?: number }

// A flat building: front face, a side face going back to the right, a roof strip and windows.
function Building({ x, w, h, d = 26, front, side, roof, win = 'rgba(80,60,50,.35)', rows = 0, cols = 0, base }: B & { base: number }) {
  const top = base - h
  const wins = []
  if (rows && cols) {
    const gx = w / cols, gy = Math.min(26, (h - 24) / rows)
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) wins.push(<rect key={`${r}-${c}`} x={x + c * gx + gx * 0.28} y={top + 14 + r * gy} width={gx * 0.44} height={gy * 0.5} rx={1.5} fill={win} />)
  }
  return (
    <g>
      <polygon points={`${x + w},${top} ${x + w + d},${top - d * 0.5} ${x + w + d},${base - d * 0.5} ${x + w},${base}`} fill={side} />
      <polygon points={`${x},${top} ${x + d},${top - d * 0.5} ${x + w + d},${top - d * 0.5} ${x + w},${top}`} fill={roof ?? side} />
      <rect x={x} y={top} width={w} height={h} fill={front} />
      {wins}
    </g>
  )
}

function Palm({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} className="palm">
      <path d="M0 0 C 4 -30, 2 -60, 10 -92" stroke="#8a5a3c" strokeWidth="5" fill="none" strokeLinecap="round" />
      <g className="fronds" style={{ transformOrigin: '10px -92px' }}>
        <path d="M10 -92 C 30 -104, 50 -100, 62 -84 C 44 -92, 28 -92, 10 -92Z" fill="#5f9a52" />
        <path d="M10 -92 C -10 -106, -32 -102, -44 -86 C -26 -94, -8 -94, 10 -92Z" fill="#6fab5d" />
        <path d="M10 -92 C 22 -116, 42 -124, 58 -118 C 40 -112, 24 -104, 10 -92Z" fill="#7cb866" />
        <path d="M10 -92 C 0 -118, -18 -126, -34 -120 C -16 -112, -2 -104, 10 -92Z" fill="#5f9a52" />
        <path d="M10 -92 C 14 -70, 26 -58, 38 -54 C 26 -66, 18 -78, 10 -92Z" fill="#4f8a46" />
      </g>
    </g>
  )
}

export default function SceneTown() {
  const base = 640 // street line
  return (
    <svg className="town" viewBox="0 0 796 868" width="796" height="868" aria-hidden="true">
      <defs>
        <linearGradient id="tg-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3e7c9" />
          <stop offset="1" stopColor="#e3e7b8" />
        </linearGradient>
        <linearGradient id="tg-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf1e2" stopOpacity="0" />
          <stop offset="1" stopColor="#fdf1e2" stopOpacity=".85" />
        </linearGradient>
        <linearGradient id="tg-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9cbb6" />
          <stop offset="1" stopColor="#cdbda6" />
        </linearGradient>
        <linearGradient id="tg-roof" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f2620f" />
          <stop offset="1" stopColor="#d9480a" />
        </linearGradient>
      </defs>

      {/* Far: hills and a pale skyline in the haze */}
      <g className="d-far">
        <path d="M-40 470 C 60 400, 150 392, 250 430 C 330 456, 400 410, 500 404 C 600 398, 700 440, 840 420 L 840 520 L -40 520Z" fill="#dfe3d6" />
        {[[30, 58, 96], [96, 44, 70], [150, 60, 120], [220, 40, 84], [500, 50, 110], [560, 64, 150], [636, 44, 96], [690, 70, 128]].map(([x, w, h], i) => (
          <rect key={i} x={x} y={500 - h} width={w} height={h} fill={i % 2 ? '#efe4d4' : '#f4eadb'} />
        ))}
        <rect x="-40" y="380" width="880" height="140" fill="url(#tg-haze)" />
      </g>

      {/* Middle: town buildings, warm and flat */}
      <g className="d-mid">
        <Building base={base - 20} x={-10} w={110} h={150} front="#f0b46a" side="#d9944e" roof="#f6c98c" rows={4} cols={3} win="rgba(150,80,30,.45)" />
        <Building base={base - 30} x={470} w={96} h={190} front="#f6efe6" side="#ddd2c4" roof="#fbf6ef" rows={6} cols={3} win="rgba(110,120,170,.45)" />
        <Building base={base - 10} x={590} w={130} h={128} front="#e9915a" side="#c9733f" roof="#f3b184" rows={3} cols={4} win="rgba(255,230,200,.7)" />
        <Building base={base - 40} x={706} w={110} h={210} front="#cfd7e6" side="#aab5cc" roof="#e3e9f3" rows={7} cols={3} win="rgba(80,95,140,.4)" />
        <Palm x={118} y={base - 4} s={1.05} />
        <Palm x={452} y={base - 6} s={0.9} flip />
      </g>

      {/* Ground, street and long soft shadows */}
      <g className="d-ground">
        <path d={`M-40 ${base - 34} L 840 ${base - 34} L 840 900 L -40 900Z`} fill="url(#tg-ground)" />
        <path d={`M-40 ${base + 70} L 840 ${base + 10} L 840 ${base + 96} L -40 ${base + 170}Z`} fill="url(#tg-road)" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={-20 + i * 112} y={base + 118 - i * 8.4} width={46} height={5} rx={2.5} fill="#f8f1e4" transform={`rotate(-3.9 ${i * 112} ${base + 118 - i * 8.4})`} />
        ))}
        <polygon points={`176,${base - 34} 466,${base - 54} 330,${base + 40} 60,${base + 52}`} fill="#7d73a8" opacity=".1" />
        <polygon points={`590,${base - 34} 816,${base - 50} 700,${base + 14} 500,${base + 22}`} fill="#7d73a8" opacity=".08" />
      </g>

      {/* Near: the Kuppayam unit with its orange roof */}
      <g className="d-near">
        <rect x="176" y={base - 176} width="250" height="142" fill="#fbf4ea" />
        <polygon points={`426,${base - 176} 466,${base - 196} 466,${base - 54} 426,${base - 34}`} fill="#e7d9c6" />
        <polygon points={`160,${base - 172} 301,${base - 258} 442,${base - 172}`} fill="url(#tg-roof)" />
        <polygon points={`301,${base - 258} 342,${base - 278} 482,${base - 192} 442,${base - 172}`} fill="#b93d08" />
        <rect x="196" y={base - 160} width="210" height="30" rx="4" fill="#231912" />
        <text x="301" y={base - 139} textAnchor="middle" fill="#fbf4ea" fontFamily="Inter, system-ui, sans-serif" fontWeight="800" fontSize="17" letterSpacing="5">KUPPAYAM</text>
        {/* balcony rail and windows */}
        <rect x="190" y={base - 112} width="222" height="3" fill="#8a6a55" />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={204 + i * 42} y={base - 104} width="22" height="26" rx="2" fill="#b9d3e6" />)}
        {/* open shutter with shirts */}
        <rect x="258" y={base - 72} width="86" height="38" fill="#3b2a20" />
        {['#f2620f', '#f6efe6', '#3d5a99', '#2f7a4b', '#c94f6d'].map((c, i) => (
          <path key={i} className="shirt" style={{ animationDelay: `${i * 0.35}s` }} d={`M${268 + i * 15} ${base - 64} l5 -3 l4 3 l3 0 l4 -3 l5 3 l-3 6 l-2 -1 l0 14 l-14 0 l0 -14 l-2 1Z`} fill={c} />
        ))}
        <Palm x={486} y={base - 26} s={1.25} />
        {/* electric pole and wires, like a real street */}
        <rect x="560" y={base - 150} width="5" height="160" fill="#4b3a30" />
        <rect x="546" y={base - 146} width="34" height="4" fill="#4b3a30" />
        <path d={`M563 ${base - 144} C 640 ${base - 110}, 720 ${base - 120}, 820 ${base - 150}`} stroke="#4b3a30" strokeWidth="1.2" fill="none" />
        <path d={`M548 ${base - 144} C 470 ${base - 116}, 420 ${base - 150}, 380 ${base - 200}`} stroke="#4b3a30" strokeWidth="1.2" fill="none" />
        {/* parcels waiting */}
        <rect x="140" y={base - 66} width="34" height="30" fill="#d9a56b" />
        <rect x="150" y={base - 92} width="26" height="26" fill="#e7b981" />
        <rect x="140" y={base - 54} width="34" height="4" fill="#f2620f" />
      </g>

      {/* Front: shrubs by the road moving most with the pointer */}
      <g className="d-front">
        {[[40, 812, 1.2], [210, 800, 0.9], [610, 760, 1.1], [760, 748, 0.8]].map(([x, y, k], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
            <ellipse cx="0" cy="6" rx="34" ry="6" fill="#6b5f86" opacity=".14" />
            <circle cx="-14" cy="-8" r="16" fill="#9cbf5b" /><circle cx="10" cy="-14" r="20" fill="#b3cf63" /><circle cx="24" cy="-2" r="12" fill="#8fb552" />
          </g>
        ))}
      </g>

      {/* Moving: the van on the street and a delivery drone in the sky */}
      <g className="van">
        <g transform={`translate(0 ${base + 52})`}>
          <ellipse cx="62" cy="40" rx="66" ry="7" fill="#5a4a6e" opacity=".18" />
          <rect x="0" y="0" width="92" height="38" rx="5" fill="#fbfaf7" />
          <rect x="0" y="22" width="92" height="5" fill="#f2620f" />
          <path d="M92 8 h22 l14 14 v16 h-36Z" fill="#fbfaf7" />
          <path d="M96 12 h16 l10 10 h-26Z" fill="#9cc3dd" />
          <circle cx="24" cy="40" r="8" fill="#2c2433" /><circle cx="24" cy="40" r="3" fill="#cfc6d6" />
          <circle cx="104" cy="40" r="8" fill="#2c2433" /><circle cx="104" cy="40" r="3" fill="#cfc6d6" />
        </g>
      </g>
      <g className="drone">
        <g className="drone-bob">
          <rect x="-26" y="-3" width="52" height="5" rx="2.5" fill="#f6f3ef" />
          <rect x="-10" y="-9" width="20" height="10" rx="4" fill="#fbfaf7" />
          <rect x="-4" y="-6" width="8" height="3" rx="1.5" fill="#f2620f" />
          <ellipse className="prop" cx="-24" cy="-6" rx="13" ry="2" fill="#ffffff" opacity=".7" />
          <ellipse className="prop" cx="24" cy="-6" rx="13" ry="2" fill="#ffffff" opacity=".7" />
          <path d="M-5 2 L-8 14 M5 2 L8 14" stroke="#cfc6bd" strokeWidth="1.5" />
          <rect x="-9" y="14" width="18" height="15" fill="#d9a56b" />
          <rect x="-9" y="19" width="18" height="3" fill="#f2620f" />
        </g>
      </g>
    </svg>
  )
}
