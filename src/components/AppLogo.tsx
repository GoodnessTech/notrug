import { useState } from 'react';

interface AppLogoProps {
  /** Pixel size of the mark (square). Default 32. */
  size?: number;
  /** Show the "notrug" wordmark next to the mark. Default false. */
  showWordmark?: boolean;
  className?: string;
}

/**
 * notrug app logo. Tries /public/logo.png first; if that fails to load
 * (missing file, localhost path issue, etc.) it falls back to an inline
 * SVG mark so the logo is never a broken-image icon anywhere in the app.
 */
export default function AppLogo({ size = 32, showWordmark = false, className = '' }: AppLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span
      className={`inline-flex items-center gap-2 ${className}`}
      aria-label="notrug"
    >
      {imgFailed ? (
        <InlineMark size={size} />
      ) : (
        <img
          src="/logo.png"
          alt="notrug"
          width={size}
          height={size}
          style={{ width: size, height: size, objectFit: 'contain', flexShrink: 0 }}
          onError={() => setImgFailed(true)}
        />
      )}
      {showWordmark && (
        <span
          className="font-bold tracking-tight text-slate-100"
          style={{ fontSize: Math.max(14, Math.round(size * 0.55)) }}
        >
          notrug
        </span>
      )}
    </span>
  );
}

/**
 * Inline SVG fallback — a simple shield-with-checkmark mark. Zero external
 * requests, so it can never itself fail to render.
 */
function InlineMark({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="notrug shield mark"
      style={{ flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="notrugShieldGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <path
        d="M32 4 L56 14 V30 C56 46 46 56 32 60 C18 56 8 46 8 30 V14 Z"
        fill="url(#notrugShieldGradient)"
        stroke="#065f46"
        strokeWidth="2"
      />
      <path
        d="M21 32 L29 40 L44 23"
        fill="none"
        stroke="#f0fdf4"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}