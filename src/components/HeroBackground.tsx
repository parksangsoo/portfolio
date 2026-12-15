export default function HeroBackground() {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b1026" />
          <stop offset="55%" stopColor="#17213f" />
          <stop offset="100%" stopColor="#2a2f4a" />
        </linearGradient>
        <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe9c7" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffe9c7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141b36" />
          <stop offset="100%" stopColor="#0b0f20" />
        </linearGradient>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b1026" stopOpacity="0" />
          <stop offset="100%" stopColor="#0b1026" stopOpacity="1" />
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#sky)" />

      <g opacity="0.8">
        <circle cx="120" cy="120" r="1.5" fill="#fff" />
        <circle cx="260" cy="80" r="1" fill="#fff" />
        <circle cx="400" cy="160" r="1.6" fill="#fff" />
        <circle cx="520" cy="60" r="1" fill="#fff" />
        <circle cx="640" cy="130" r="1.2" fill="#fff" />
        <circle cx="760" cy="70" r="1.4" fill="#fff" />
        <circle cx="880" cy="150" r="1" fill="#fff" />
        <circle cx="990" cy="90" r="1.3" fill="#fff" />
        <circle cx="1120" cy="60" r="1" fill="#fff" />
        <circle cx="1260" cy="140" r="1.6" fill="#fff" />
        <circle cx="1380" cy="80" r="1" fill="#fff" />
        <circle cx="1500" cy="150" r="1.3" fill="#fff" />
        <circle cx="200" cy="200" r="1" fill="#fff" />
        <circle cx="820" cy="200" r="1" fill="#fff" />
        <circle cx="1440" cy="220" r="1.2" fill="#fff" />
      </g>

      <circle cx="1240" cy="190" r="90" fill="url(#moonGlow)" />
      <circle cx="1240" cy="190" r="46" fill="#fef3dc" />

      <rect y="560" width="1600" height="340" fill="url(#water)" />

      <g fill="#10142a">
        <rect x="80" y="430" width="40" height="140" />
        <rect x="130" y="390" width="26" height="180" />
        <rect x="170" y="450" width="60" height="120" />
        <polygon points="190,450 200,400 210,450" fill="#10142a" />
        <rect x="260" y="470" width="34" height="100" />
        <rect x="1340" y="440" width="46" height="130" />
        <rect x="1400" y="400" width="24" height="170" />
        <rect x="1440" y="460" width="60" height="110" />
        <rect x="1180" y="480" width="18" height="90" />
        <rect x="1176" y="470" width="26" height="14" />
      </g>

      <g stroke="#2a3155" strokeWidth="3">
        <line x1="150" y1="390" x2="150" y2="350" />
        <circle cx="150" cy="345" r="4" fill="#ffb48a" />
        <line x1="1412" y1="400" x2="1412" y2="360" />
        <circle cx="1412" cy="355" r="4" fill="#ffb48a" />
      </g>

      <g>
        <rect x="0" y="560" width="1600" height="4" fill="#232a4d" />
        <rect x="40" y="564" width="1520" height="10" fill="#1b2040" />
        <g fill="#ffb48a" opacity="0.9">
          <circle cx="90" cy="569" r="3.5" />
          <circle cx="260" cy="569" r="3.5" />
          <circle cx="430" cy="569" r="3.5" />
          <circle cx="600" cy="569" r="3.5" />
          <circle cx="1000" cy="569" r="3.5" />
          <circle cx="1170" cy="569" r="3.5" />
          <circle cx="1340" cy="569" r="3.5" />
          <circle cx="1510" cy="569" r="3.5" />
        </g>
      </g>

      <g>
        <ellipse cx="460" cy="650" rx="70" ry="14" fill="#161b38" />
        <rect x="420" y="615" width="80" height="32" rx="4" fill="#1d2347" />
        <rect x="450" y="590" width="6" height="28" fill="#1d2347" />
        <circle cx="453" cy="588" r="4" fill="#ffcf9c" />

        <ellipse cx="900" cy="700" rx="90" ry="16" fill="#161b38" />
        <rect x="850" y="658" width="100" height="40" rx="4" fill="#1d2347" />
        <rect x="895" y="625" width="6" height="36" fill="#1d2347" />
        <circle cx="898" cy="623" r="4.5" fill="#ffcf9c" />
      </g>

      <g opacity="0.55">
        <rect x="430" y="660" width="60" height="4" fill="#ffb48a" />
        <rect x="440" y="672" width="40" height="3" fill="#ffb48a" />
        <rect x="860" y="710" width="80" height="4" fill="#ffb48a" />
        <rect x="875" y="724" width="50" height="3" fill="#ffb48a" />
        <rect x="1230" y="340" width="16" height="4" fill="#fef3dc" opacity="0.5" />
        <rect x="1225" y="352" width="26" height="3" fill="#fef3dc" opacity="0.35" />
      </g>

      <rect y="760" width="1600" height="140" fill="url(#fade)" />
    </svg>
  );
}
