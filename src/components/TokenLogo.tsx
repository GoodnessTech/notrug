import { useEffect, useState } from 'react';
import { DEFAULT_LOGO_URL } from '../lib/solanaScanner';

interface TokenLogoProps {
  /** Should be scanResult.logoUrl — already guaranteed non-empty by getTokenLogo(). */
  src: string;
  alt?: string;
  size?: number;
  className?: string;
  rounded?: boolean;
}

/**
 * Renders a scanned token's logo. If the URL fails to load — dead IPFS gateway,
 * CORS block, expired CDN link, whatever — it swaps to the static app logo
 * instead of showing a broken-image icon. Guards against an infinite error
 * loop if even the fallback is missing.
 */
export default function TokenLogo({
  src,
  alt = 'Token logo',
  size = 40,
  className = '',
  rounded = true,
}: TokenLogoProps) {
  const [currentSrc, setCurrentSrc] = useState(src || DEFAULT_LOGO_URL);
  const [failedOnce, setFailedOnce] = useState(false);

  // Reset fallback state whenever the scanned token (and its logoUrl) changes.
  useEffect(() => {
    setCurrentSrc(src || DEFAULT_LOGO_URL);
    setFailedOnce(false);
  }, [src]);

  const handleError = () => {
    if (!failedOnce) {
      setFailedOnce(true);
      setCurrentSrc(DEFAULT_LOGO_URL);
    }
    // If the fallback itself also fails to load, do nothing further — avoids
    // an infinite onError loop and just leaves the browser's alt text showing.
  };

  return (
    <img
      src={currentSrc}
      alt={alt}
      width={size}
      height={size}
      className={className}
      style={{
        width: size,
        height: size,
        objectFit: 'cover',
        borderRadius: rounded ? '50%' : undefined,
        flexShrink: 0,
        background: '#1e293b',
      }}
      onError={handleError}
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  );
}