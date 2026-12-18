import instagramLogo from "../../assets/platforms/InstagramLogo.jpg";
import xLogo from "../../assets/platforms/XLogo.png";
import youtubeLogo from "../../assets/platforms/YoutubeLogo.png";
import tiktokLogo from "../../assets/platforms/TikTokLogo.png";
import linkedinLogo from "../../assets/platforms/LikkedinLogo.png";
const LOGOS = {
  X: xLogo,
  Instagram: instagramLogo,
  TikTok: tiktokLogo,
  YouTube: youtubeLogo,
  LinkedIn: linkedinLogo,
};
const TRUST_LINE_1 = "Trusted by 25,000+";
const TRUST_LINE_2 = "creators and brands";

const platforms = [
  { name: "X", x: 33, y: 67, tint: "#e2e8f0" },
  { name: "Instagram", x: 15, y: 119, tint: "#f472b6" },
  { name: "TikTok", x: 26, y: 172, tint: "#22d3ee" },
  { name: "YouTube", x: 33, y: 224, tint: "#f87171" },
  { name: "LinkedIn", x: 50, y: 276, tint: "#60a5fa" },
];

const bars = Array.from(
  { length: 34 },
  (_, i) =>
    5 + Math.abs(Math.sin(i * 0.62) * Math.cos(i * 0.21)) * 24 + (i % 3) * 2,
);

const glass = {
  fill: "rgba(255,255,255,0.1)",
  stroke: "rgba(148,163,184,0.3)",
};

const AuthIllustration = () => (
  <svg
    aria-hidden="true"
    className="h-auto w-full max-w-[500px]"
    fill="none"
    viewBox="0 0 520 350"
  >
    <defs>
      <linearGradient
        gradientUnits="userSpaceOnUse"
        id="nai-line"
        x1="180"
        x2="322"
        y1="0"
        y2="0"
      >
        <stop stopColor="#11d3ee" />
        <stop offset="1" stopColor="#a855f7" />
      </linearGradient>
      <linearGradient id="nai-accent" x1="0" x2="1" y1="0" y2="0">
        <stop stopColor="#22d3ee" />
        <stop offset="1" stopColor="#a855f7" />
      </linearGradient>
      <linearGradient id="nai-area" x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="#a855f7" stopOpacity="0.55" />
        <stop offset="1" stopColor="#a855f7" stopOpacity="0" />
      </linearGradient>
      <radialGradient cx="0.5" cy="0.5" id="nai-halo" r="0.5">
        <stop stopColor="#6366f1" stopOpacity="0.35" />
        <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
      </radialGradient>
      <filter height="140%" id="nai-glow" width="140%" x="-20%" y="-20%">
        <feGaussianBlur result="blur" stdDeviation="2.5" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <clipPath id="nai-avatar">
        <circle cx="338" cy="313" r="13" />
      </clipPath>
    </defs>

    {/* Glow and window */}
    <ellipse cx="300" cy="255" fill="url(#nai-halo)" rx="250" ry="170" />
    <rect height="307" rx="14" width="397" x="53" y="25" {...glass} />
    <circle cx="68" cy="39" fill="#f5f57" r="4.5" />
    <circle cx="82" cy="39" fill="#febc2e" r="4.5" />
    <circle cx="96" cy="39" fill="#28c840" r="4.5" />

    {/* Flowing lines from each source into the panels */}
    <g
      filter="url(#nai-glow)"
      opacity="0.9"
      stroke="url(#nai-line)"
      strokeLinecap="round"
      strokeWidth="1.5"
    >
      <path d="M199 88.5 C 255 88.5, 255 194, 318 194" />
      <path d="M181 140.5 C 245 140.5, 255 105, 318 105" />
      <path d="M192 193.5 C 250 193.5, 270 194, 318 194" />
      <path d="M199 245.5 C 255 245.5, 255 194, 318 194" />
      <path d="M216 297.5 C 280 297.5, 262 194, 318 194" />
    </g>
    <path d="M313 188 L325 194 L313 200 Z" fill="#c014fc" />
    <path d="M311 99 L323 105 L311 111 Z" fill="#e879f9" />

    {/* Source cards */}
    {platforms.map(({ name, x, y, tint }) => (
      <g key={name}>
        <rect height="43" rx="9" width="166" x={x} y={y} {...glass} />
        {LOGOS[name] ? (
          <image
            height="28"
            href={LOGOS[name]}
            width="28"
            x={x + 10}
            y={y + 7.5}
            preserveAspectRatio="xMidYMid meet"
          />
        ) : (
          <>
            <rect
              fill={tint}
              fillOpacity="0.2"
              height="28"
              rx="7"
              width="28"
              x={x + 10}
              y={y + 7.5}
            />
            <g
              fill="none"
              stroke={tint}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              transform={`translate(${x + 16.8} ${y + 14.3}) scale(0.6)`}
            >
              <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
            </g>
          </>
        )}
        <text fill="#fff" fontSize="11" fontWeight="600" x={x + 46} y={y + 18}>
          {name}
        </text>
        <rect
          fill="#fff"
          fillOpacity="0.3"
          height="3.5"
          rx="1.75"
          width="96"
          x={x + 46}
          y={y + 24}
        />
        <rect
          fill="#fff"
          fillOpacity="0.2"
          height="3.5"
          rx="1.75"
          width="62"
          x={x + 46}
          y={y + 32}
        />
      </g>
    ))}

    {/* Priority Alerts */}
    <rect height="67" rx="10" width="159" x="325" y="70" {...glass} />
    <text fill="#fff" fontSize="10" fontWeight="600" x="337" y="87">
      Priority Alerts
    </text>
    <path
      d="M337 122 C 350 112 358 126 370 118 S 392 104 404 112 S 428 126 440 106 S 458 98 472 108 V 130 H 337 Z"
      fill="url(#nai-area)"
    />
    <path
      d="M337 122 C 350 112 358 126 370 118 S 392 104 404 112 S 428 126 440 106 S 458 98 472 108"
      stroke="url(#nai-accent)"
      strokeLinecap="round"
      strokeWidth="1.6"
    />

    {/* Visualizers */}
    <rect height="104" rx="10" width="159" x="325" y="148" {...glass} />
    <text fill="#fff" fontSize="10" fontWeight="600" x="337" y="166">
      Visualizers
    </text>
    {bars.map((height, i) => (
      <rect
        fill="url(#nai-accent)"
        height={height}
        key={i}
        rx="1"
        width="2"
        x={337 + i * 4}
        y={207 - height / 2}
      />
    ))}
    <rect
      fill="#fff"
      fillOpacity="0.2"
      height="2.5"
      rx="1.25"
      width="135"
      x="337"
      y="232"
    />
    <rect
      fill="url(#nai-accent)"
      height="2.5"
      rx="1.25"
      width="88"
      x="337"
      y="232"
    />
    <circle cx="425" cy="233.25" fill="#fff" r="4" />

    {/* Noise reduced badge */}
    <rect
      height="50"
      rx="10"
      width="118"
      x="321"
      y="0"
      {...glass}
      fill="rgba(255,255,255,0.1)"
    />
    <circle
      cx="345"
      cy="25"
      r="12"
      stroke="rgba(255,255,255,0.15)"
      strokeWidth="3.5"
    />
    <circle
      cx="345"
      cy="25"
      r="12"
      stroke="url(#nai-accent)"
      strokeDasharray="73.9 75.4"
      strokeLinecap="round"
      strokeWidth="3.5"
      transform="rotate(-90 345 25)"
    />
    <text fill="#fff" fontSize="15" fontWeight="700" x="364" y="24">
      98%
    </text>
    <text fill="#fff" fillOpacity="0.7" fontSize="7.5" x="364" y="36">
      Noise Reduced
    </text>

    {/* Trust card */}
    <rect
      height="50"
      rx="10"
      width="170"
      x="314"
      y="288"
      {...glass}
      fill="rgba(255,255,255,0.1)"
    />
    <circle cx="338" cy="313" fill="#475569" r="13" />
    <g clipPath="url(#nai-avatar)" fill="#e2e8f0">
      <circle cx="338" cy="308.5" r="4.5" />
      <ellipse cx="338" cy="326" rx="10" ry="8" />
    </g>
    <text fill="#fff" fillOpacity="0.9" fontSize="9.5" x="358" y="310">
      {TRUST_LINE_1}
    </text>
    <text fill="#fff" fillOpacity="0.9" fontSize="9.5" x="358" y="323">
      {TRUST_LINE_2}
    </text>

    {/* Sparkles */}
    <circle cx="30" cy="48" fill="#22d3ee" opacity="0.7" r="1.6" />
    <circle cx="500" cy="120" fill="#a855f7" opacity="0.8" r="1.8" />
    <circle cx="468" cy="268" fill="#22d3ee" opacity="0.6" r="1.4" />
    <circle cx="14" cy="250" fill="#a855f7" opacity="0.7" r="1.8" />
    <circle cx="300" cy="340" fill="#22d3ee" opacity="0.5" r="1.4" />
  </svg>
);

export default AuthIllustration;
