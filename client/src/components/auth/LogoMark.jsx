import { useId } from "react";

const LogoMark = ({ className = "h-8 w-8" }) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 32 32"
    >
      <defs>
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id={`${id}-g`}
          x1="4"
          x2="28"
          y1="28"
          y2="4"
        >
          <stop stopColor="#22d3ee" />
          <stop offset="1" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
      <g
        stroke={`url(#${id}-g)`}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        transform="translate(4 5) scale(0.95)"
      >
        <path d="M10.268 21a2 2 0 0 0 3.464 0" />
        <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
      </g>
      <circle cx="25" cy="7" fill={`url(#${id}-g)`} r="3" />
    </svg>
  );
};

export default LogoMark;
