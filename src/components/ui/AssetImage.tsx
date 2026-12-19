import { useState, type ReactNode } from 'react';

interface AssetImageProps {
  src: string | null;
  alt: string;
  className: string;
  fallback: ReactNode;
}

export function AssetImage({ src, alt, className, fallback }: AssetImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) return fallback;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      draggable={false}
      onError={() => setFailedSrc(src)}
    />
  );
}
