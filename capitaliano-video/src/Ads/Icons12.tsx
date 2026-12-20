import { ITALY_PATH, ITALY_VIEWBOX } from "../Voices/italy";

// Flat two-tone icons in the Capitaliano palette, drawn for the «12-й год»
// reel. Each renders at the given width and keeps its own aspect.

const G = "rgb(47,141,79)";
const DG = "#1B5E34";
const R = "#D9434B";
const DR = "#A8303A";
const P = "#FDE6E6";
const M = "#A3D9B1";
const W = "#FFFFFF";
const CR = "#FFF6EC";

type P0 = { w: number };

export const ItalyIcon: React.FC<P0> = ({ w }) => (
  <svg width={w} viewBox={`-10 -10 ${ITALY_VIEWBOX.width + 20} ${ITALY_VIEWBOX.height + 30}`} style={{ display: "block", overflow: "visible" }}>
    <defs>
      <linearGradient id="it-tri" x1="0" y1="0" x2="1" y2="0.55">
        <stop offset="0.36" stopColor="#009246" />
        <stop offset="0.36" stopColor={W} />
        <stop offset="0.62" stopColor={W} />
        <stop offset="0.62" stopColor="#CE2B37" />
      </linearGradient>
    </defs>
    <path d={ITALY_PATH} transform="translate(6 10)" fill={DG} opacity={0.25} />
    <path d={ITALY_PATH} fill="url(#it-tri)" stroke={DG} strokeWidth={2.5} strokeLinejoin="round" />
  </svg>
);

export const DiplomaIcon: React.FC<P0> = ({ w }) => (
  <svg width={w} viewBox="0 0 240 200" style={{ display: "block", overflow: "visible" }}>
    <rect x="22" y="40" width="190" height="130" rx="18" fill={DG} opacity={0.18} transform="translate(8 10)" />
    <rect x="22" y="40" width="190" height="130" rx="18" fill={CR} stroke={DG} strokeWidth="5" />
    <rect x="40" y="58" width="154" height="94" rx="10" fill="none" stroke={M} strokeWidth="4" strokeDasharray="10 8" />
    <rect x="62" y="80" width="90" height="10" rx="5" fill={G} />
    <rect x="62" y="102" width="110" height="8" rx="4" fill={M} />
    <rect x="62" y="120" width="70" height="8" rx="4" fill={M} />
    <path d="M160 140 l-12 44 l16 -10 l14 12 l4 -46 z" fill={G} />
    <circle cx="172" cy="138" r="24" fill={R} stroke={DR} strokeWidth="4" />
    <circle cx="172" cy="138" r="11" fill={P} />
    <path d="M70 26 l60 -22 l60 22 l-60 22 z" fill={G} stroke={DG} strokeWidth="4" strokeLinejoin="round" />
    <path d="M100 37 v18 c0 8 60 8 60 0 v-18" fill={DG} />
    <path d="M190 26 v30" stroke={R} strokeWidth="4" />
    <circle cx="190" cy="60" r="7" fill={R} />
  </svg>
);

export const EnvelopeIcon: React.FC<P0> = ({ w }) => (
  <svg width={w} viewBox="0 0 220 190" style={{ display: "block", overflow: "visible" }}>
    <rect x="20" y="70" width="180" height="110" rx="16" fill={DG} opacity={0.18} transform="translate(6 8)" />
    <path d="M20 80 L110 20 L200 80 V168 a12 12 0 0 1 -12 12 H32 a12 12 0 0 1 -12 -12 Z" fill={DR} />
    <rect x="45" y="12" width="130" height="120" rx="10" fill={W} stroke={DG} strokeWidth="4" />
    <rect x="62" y="34" width="70" height="9" rx="4.5" fill={G} />
    <rect x="62" y="54" width="96" height="8" rx="4" fill={M} />
    <rect x="62" y="72" width="84" height="8" rx="4" fill={M} />
    <path d="M20 80 L110 140 L200 80 V168 a12 12 0 0 1 -12 12 H32 a12 12 0 0 1 -12 -12 Z" fill={R} />
    <path d="M20 180 L95 122 M200 180 L125 122" stroke={DR} strokeWidth="4" />
    <circle cx="186" cy="60" r="26" fill={G} stroke={W} strokeWidth="6" />
    <text x="186" y="71" textAnchor="middle" fontFamily="Inter Tight" fontWeight="700" fontSize="32" fill={W}>3</text>
  </svg>
);

export const BooksIcon: React.FC<P0> = ({ w }) => (
  <svg width={w} viewBox="0 0 240 200" style={{ display: "block", overflow: "visible" }}>
    <ellipse cx="120" cy="186" rx="100" ry="10" fill={DG} opacity={0.18} />
    <rect x="20" y="140" width="200" height="40" rx="8" fill={R} stroke={DR} strokeWidth="4" />
    <rect x="34" y="150" width="172" height="10" rx="3" fill={P} />
    <rect x="40" y="100" width="168" height="40" rx="8" fill={G} stroke={DG} strokeWidth="4" />
    <rect x="52" y="110" width="144" height="9" rx="3" fill={M} />
    <g transform="rotate(-14 90 70)">
      <rect x="60" y="20" width="44" height="120" rx="8" fill={R} stroke={DR} strokeWidth="4" />
      <rect x="70" y="40" width="24" height="8" rx="3" fill={P} />
    </g>
    <rect x="128" y="34" width="44" height="66" rx="8" fill={G} stroke={DG} strokeWidth="4" />
    <rect x="138" y="50" width="24" height="8" rx="3" fill={M} />
  </svg>
);

export const UniIcon: React.FC<P0> = ({ w }) => (
  <svg width={w} viewBox="0 0 260 230" style={{ display: "block", overflow: "visible" }}>
    <ellipse cx="130" cy="214" rx="120" ry="12" fill={DG} opacity={0.18} />
    <rect x="16" y="186" width="228" height="26" rx="8" fill={R} stroke={DR} strokeWidth="4" />
    <rect x="34" y="168" width="192" height="20" rx="4" fill={CR} stroke={DG} strokeWidth="4" />
    {[52, 92, 132, 172].map((x) => (
      <rect key={x} x={x} y="98" width="28" height="70" rx="4" fill={W} stroke={DG} strokeWidth="4" />
    ))}
    <rect x="30" y="80" width="200" height="20" rx="4" fill={CR} stroke={DG} strokeWidth="4" />
    <path d="M22 82 L130 22 L238 82 Z" fill={G} stroke={DG} strokeWidth="4" strokeLinejoin="round" />
    <circle cx="130" cy="60" r="12" fill={W} stroke={DG} strokeWidth="4" />
    <path d="M130 22 V-6" stroke={DG} strokeWidth="4" />
    <path d="M130 -6 h32 l-8 9 l8 9 h-32 z" fill={R} />
    <circle cx="20" cy="196" r="20" fill={G} />
    <circle cx="240" cy="196" r="20" fill={G} />
  </svg>
);

export const TestIcon: React.FC<P0> = ({ w }) => (
  <svg width={w} viewBox="0 0 220 220" style={{ display: "block", overflow: "visible" }}>
    <rect x="30" y="20" width="150" height="190" rx="16" fill={DG} opacity={0.18} transform="translate(8 8)" />
    <rect x="30" y="20" width="150" height="190" rx="16" fill={W} stroke={DG} strokeWidth="5" />
    <rect x="75" y="8" width="60" height="26" rx="8" fill={G} />
    {[64, 108, 152].map((y, i) => (
      <g key={y}>
        <rect x="50" y={y} width="28" height="28" rx="6" fill={i < 2 ? G : W} stroke={DG} strokeWidth="4" />
        {i < 2 && <path d={`M56 ${y + 14} l6 7 l11 -13`} stroke={W} strokeWidth="5" fill="none" strokeLinecap="round" />}
        <rect x="90" y={y + 9} width="70" height="10" rx="5" fill={i < 2 ? M : P} />
      </g>
    ))}
    <circle cx="176" cy="176" r="30" fill={R} stroke={W} strokeWidth="6" />
    <text x="176" y="188" textAnchor="middle" fontFamily="Inter Tight" fontWeight="700" fontSize="34" fill={W}>?</text>
  </svg>
);
