import { useState } from 'react';
import { Code2 } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  imgClassName?: string;
}

export function MediaFrame({
  src,
  alt,
  fallbackTitle,
  className = '',
  imgClassName = '',
}: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-900 border border-slate-800 text-slate-200 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Code2 className="w-8 h-8 text-cyan-400 mb-3" strokeWidth={1.75} aria-hidden="true" />
        <p className="text-sm font-medium text-white">{fallbackTitle}</p>
        <p className="text-xs text-slate-400 mt-1">Adoles tek Lab</p>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-slate-900 border border-slate-800 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
