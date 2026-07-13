export function PixKitLogo({ className }: { className?: string }) {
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

        {/* 字母 x */}
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 315 115 Q 350 150 380 180" />
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 380 115 Q 350 150 315 180" />

        {/* 字母 K */}
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 435 65 Q 425 130 415 180" />
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 485 100 Q 450 125 425 135" />
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 430 130 Q 460 160 490 180" />

        {/* 字母 i */}
        <circle fill="currentColor" cx="535" cy="70" r="8.5" />
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 535 100 Q 530 140 525 175" />

        {/* 字母 t */}
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 585 70 Q 575 140 580 175 C 582 185 595 185 600 180" />
        <path fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" d="M 555 105 Q 585 95 620 90" />

        {/* 蓝色下划线 */}
        <path fill="none" stroke="#335b9c" strokeWidth="11" strokeLinecap="round" d="M 100 260 Q 390 230 700 210" />
        <path fill="none" stroke="#335b9c" strokeWidth="5" strokeLinecap="round" opacity="0.8" d="M 95 264 Q 390 234 695 214" />
        <path fill="none" stroke="#335b9c" strokeWidth="5" strokeLinecap="round" opacity="0.8" d="M 105 256 Q 390 226 710 207" />
      </g>
    </svg>
  );
}
