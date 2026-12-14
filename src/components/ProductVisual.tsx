import { useEffect, useState } from 'react';
import { Printer, Tag } from 'lucide-react';
import { Product } from '../types';

interface ProductVisualProps {
  product: Product;
  className?: string;
}

export function ProductVisual({ product, className = '' }: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [product.imageUrl]);

  if (product.imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (product.illustrationType === 'pocket_printer') {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-slate-100 p-6 ${className}`}
      >
        <svg
          viewBox="0 0 280 210"
          className="h-full w-full max-h-44"
          aria-label={product.name}
        >
          <rect x="64" y="20" width="152" height="58" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="82" y1="36" x2="176" y2="36" stroke="#0F172A" strokeWidth="2.5" />
          <line x1="82" y1="48" x2="152" y2="48" stroke="#64748B" strokeWidth="2" />
          <line x1="82" y1="59" x2="196" y2="59" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="52" y="72" width="176" height="114" rx="14" fill="#1E293B" />
          <rect x="66" y="84" width="148" height="24" rx="4" fill="#0F172A" />
          <rect x="76" y="92" width="128" height="4" rx="2" fill="#334155" />
          <circle cx="192" cy="136" r="10" fill="#1D4ED8" />
          <circle cx="192" cy="136" r="4" fill="#FFFFFF" />
          <rect x="74" y="128" width="66" height="14" rx="3" fill="#334155" />
          <text x="82" y="138" fill="#E2E8F0" fontSize="8" fontFamily="monospace">
            BT 5.0 · 58MM
          </text>
          <rect x="74" y="152" width="104" height="8" rx="2" fill="#0F172A" />
        </svg>
      </div>
    );
  }

  if (product.illustrationType === 'shipping_label') {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-slate-100 p-6 ${className}`}
      >
        <svg
          viewBox="0 0 280 210"
          className="h-full w-full max-h-44"
          aria-label={product.name}
        >
          <rect x="34" y="24" width="212" height="162" rx="8" fill="#E2E8F0" />
          <rect x="48" y="34" width="184" height="142" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="64" y="58" fill="#0F172A" fontSize="11" fontWeight="700" fontFamily="sans-serif">
            PRIORITY DISPATCH · 100×150MM
          </text>
          <line x1="64" y1="68" x2="216" y2="68" stroke="#0F172A" strokeWidth="1.5" />
          <rect x="64" y="80" width="94" height="32" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
          <text x="72" y="94" fill="#475569" fontSize="8" fontFamily="monospace">
            COIMBATORE HUB
          </text>
          <text x="72" y="106" fill="#0F172A" fontSize="9" fontWeight="700" fontFamily="monospace">
            PIN: 641004
          </text>
          <rect x="170" y="80" width="46" height="32" fill="#0F172A" />
          <rect x="176" y="86" width="12" height="12" fill="#FFFFFF" />
          <rect x="196" y="86" width="12" height="12" fill="#FFFFFF" />
          <rect x="176" y="102" width="20" height="5" fill="#FFFFFF" />
          <g fill="#0F172A">
            <rect x="66" y="124" width="4" height="32" />
            <rect x="74" y="124" width="2" height="32" />
            <rect x="80" y="124" width="6" height="32" />
            <rect x="90" y="124" width="2" height="32" />
            <rect x="96" y="124" width="5" height="32" />
            <rect x="106" y="124" width="3" height="32" />
            <rect x="114" y="124" width="6" height="32" />
            <rect x="124" y="124" width="2" height="32" />
            <rect x="130" y="124" width="4" height="32" />
            <rect x="138" y="124" width="6" height="32" />
            <rect x="148" y="124" width="2" height="32" />
            <rect x="156" y="124" width="5" height="32" />
            <rect x="166" y="124" width="3" height="32" />
            <rect x="174" y="124" width="6" height="32" />
            <rect x="184" y="124" width="2" height="32" />
            <rect x="192" y="124" width="5" height="32" />
            <rect x="202" y="124" width="4" height="32" />
            <rect x="210" y="124" width="4" height="32" />
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 bg-slate-100 p-6 text-slate-500 ${className}`}
    >
      {product.category === 'thermal_printer' ? (
        <Printer className="h-10 w-10 text-slate-400" strokeWidth={1.5} />
      ) : (
        <Tag className="h-10 w-10 text-slate-400" strokeWidth={1.5} />
      )}
      <span className="text-xs font-medium text-slate-600 text-center line-clamp-1">
        {product.sku}
      </span>
    </div>
  );
}
