
export function PictKitLogo({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="90 30 640 250" className={className}>
      <defs>
        <filter id="brush-edge" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="8" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g filter="url(#brush-edge)">
        {/* 字母 P */}
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 160 215 Q 170 140 185 75" />
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 135 95 C 190 45 250 60 245 110 C 240 150 190 155 160 155" />

        {/* 字母 i */}
        <circle fill="currentColor" cx="285" cy="75" r="8.5" />
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 285 105 Q 280 145 275 180" />

        {/* 字母 c */}
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 365 110 C 310 85 295 125 300 155 C 305 180 330 190 365 180" />

        {/* 字母 t */}
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 410 70 Q 405 130 410 180" />
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 385 110 Q 410 95 440 95" />

        {/* 字母 K */}
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 465 65 Q 455 130 445 180" />
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 515 100 Q 480 125 455 135" />
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 460 130 Q 490 160 520 180" />

        {/* 字母 i */}
        <circle fill="currentColor" cx="560" cy="70" r="8.5" />
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 560 100 Q 555 140 550 175" />

        {/* 字母 t */}
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 605 70 Q 595 140 600 175 C 602 185 615 185 620 180" />
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 575 105 Q 605 95 640 90" />

        {/* 蓝色下划线 */}
        <path fill="none" stroke="#335b9c" strokeWidth="11" strokeLinecap="round" d="M 100 260 Q 390 230 700 210" />
        <path fill="none" stroke="#335b9c" strokeWidth="5" strokeLinecap="round" opacity="0.8" d="M 95 264 Q 390 234 695 214" />
        <path fill="none" stroke="#335b9c" strokeWidth="5" strokeLinecap="round" opacity="0.8" d="M 105 256 Q 390 226 710 207" />
      </g>
    </svg>
  );
}
