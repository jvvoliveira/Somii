export function SomiiLogo() {
  return (
    <svg
      role="img"
      aria-label="Somii"
      focusable="false"
      viewBox="0 0 120 44"
      className="block h-[38px] w-24 min-[940px]:h-[43px] min-[940px]:w-[116px]"
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
        strokeLinecap="round"
      >
        <path d="M21 19C14 15 5 17 5 22S22 25 22 31 12 39 4 35" />
        <circle cx="40" cy="27" r="10.2" />
        <path d="M60 37V24a8 8 0 0 1 16 0v13M76 25a8 8 0 0 1 16 0v12M103 18v19M115 18v19" />
      </g>
      <g className="fill-brand-detail">
        <circle cx="103" cy="6" r="4.8" />
        <circle cx="115" cy="6" r="4.8" />
      </g>
    </svg>
  );
}
