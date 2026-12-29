import { useId, type CSSProperties, type ReactElement } from 'react';

export type CharacterKind = 'slime' | 'blocky' | 'ghost';

export interface CharacterProps {
  kind: CharacterKind;
  closure: number;
  className?: string;
}

function Eye({ x, y, closure }: { x: number; y: number; closure: number }) {
  const scale = Math.max(0.08, 1 - closure);
  return (
    <ellipse
      cx={x}
      cy={y}
      rx="7"
      ry="11"
      fill="currentColor"
      style={{ transform: `scaleY(${scale})`, transformOrigin: `${x}px ${y}px` }}
    />
  );
}

function Slime({ closure }: { closure: number }): ReactElement {
  const gradient = useId();
  return (
    <svg viewBox="0 0 220 240" role="img" aria-label="Friendly geometric slime">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8dd9c2" />
          <stop offset="1" stopColor="#4eb59c" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="218" rx="70" ry="12" fill="#17202a" opacity=".13" />
      <path d="M38 174c0-58 21-112 72-112s72 54 72 112c0 26-26 38-72 38s-72-12-72-38Z" fill={`url(#${gradient})`} />
      <path d="M66 91c10-28 31-45 52-47" fill="none" stroke="#d9fff2" strokeWidth="9" strokeLinecap="round" opacity=".5" />
      <Eye x={83} y={139} closure={closure} />
      <Eye x={137} y={139} closure={closure} />
      <path d="M96 169c9 9 20 9 29 0" fill="none" stroke="#17202a" strokeWidth="6" strokeLinecap="round" />
      <circle cx="62" cy="159" r="8" fill="#f7a89b" opacity=".7" />
      <circle cx="158" cy="159" r="8" fill="#f7a89b" opacity=".7" />
    </svg>
  );
}

function Blocky({ closure }: { closure: number }): ReactElement {
  return (
    <svg viewBox="0 0 220 240" role="img" aria-label="Friendly blocky monster">
      <ellipse cx="110" cy="220" rx="72" ry="11" fill="#17202a" opacity=".13" />
      <path d="M49 75 83 43h54l34 32v103c0 19-17 29-61 29s-61-10-61-29Z" fill="#f4c95d" />
      <path d="M77 44V24h15v25M128 44V24h15v25" stroke="#17202a" strokeWidth="10" strokeLinecap="round" />
      <path d="M49 92h122" stroke="#e5a938" strokeWidth="11" opacity=".7" />
      <Eye x={84} y={117} closure={closure} />
      <Eye x={136} y={117} closure={closure} />
      <path d="M88 157c13 12 31 12 44 0" fill="none" stroke="#17202a" strokeWidth="7" strokeLinecap="round" />
      <rect x="58" y="173" width="22" height="14" rx="7" fill="#f7a89b" />
      <rect x="140" y="173" width="22" height="14" rx="7" fill="#f7a89b" />
    </svg>
  );
}

function Ghost({ closure }: { closure: number }): ReactElement {
  return (
    <svg viewBox="0 0 220 240" role="img" aria-label="Friendly rounded ghost">
      <ellipse cx="110" cy="221" rx="66" ry="11" fill="#17202a" opacity=".13" />
      <path d="M42 184V111c0-43 28-73 68-73s68 30 68 73v73l-17-12-17 12-17-12-17 12-17-12-17 12-17-12Z" fill="#c9b8f5" />
      <path d="M72 78c12-16 27-23 43-23" fill="none" stroke="#eee8ff" strokeWidth="9" strokeLinecap="round" opacity=".6" />
      <Eye x={84} y={119} closure={closure} />
      <Eye x={136} y={119} closure={closure} />
      <path d="M99 152c7 6 15 6 22 0" fill="none" stroke="#17202a" strokeWidth="6" strokeLinecap="round" />
      <circle cx="65" cy="141" r="8" fill="#f7a89b" opacity=".7" />
      <circle cx="155" cy="141" r="8" fill="#f7a89b" opacity=".7" />
    </svg>
  );
}

export function Character({ kind, closure, className }: CharacterProps) {
  const content = kind === 'slime' ? <Slime closure={closure} /> : kind === 'blocky' ? <Blocky closure={closure} /> : <Ghost closure={closure} />;
  return <div className={`sprite-character sprite-character--${kind} ${className ?? ''}`}>{content}</div>;
}
