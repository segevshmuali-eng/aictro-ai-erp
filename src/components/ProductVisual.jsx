import React, { useState } from 'react';

const LOCAL_PRODUCT_IMAGES = {
  'APL-IP16P-256': './images/products/APL-IP16P-256.jpg',
  'SAM-S25U-512': './images/products/SAM-S25U-512.jpg',
  'LEN-X1C-G12': './images/products/LEN-X1C-G12.jpg',
  'SNY-XM5-BLK': './images/products/SNY-XM5-BLK.jpg',
  'SNY-A6700-KIT': './images/products/SNY-A6700-KIT.jpg',
  'APL-IPADAIR-M2': './images/products/APL-IPADAIR-M2.jpg',
  'ASU-ALLYX-1TB': './images/products/ASU-ALLYX-1TB.jpg',
  'APL-AW10-46': './images/products/APL-AW10-46.jpg',
  'TPL-XE75P-2P': './images/products/TPL-XE75P-2P.jpg',
};

function resolveProductPhoto(product) {
  if (!product) return null;
  if (
    product.ImageUrl &&
    !product.ImageUrl.includes('ai-electronics.co.il') &&
    product.ImageUrl.startsWith('http')
  ) {
    return product.ImageUrl;
  }
  if (product.SKU && LOCAL_PRODUCT_IMAGES[product.SKU]) {
    return LOCAL_PRODUCT_IMAGES[product.SKU];
  }
  const name = String(product.Name || '').toLowerCase();
  const cat = String(product.Category || '').toLowerCase();
  if (name.includes('iphone')) return LOCAL_PRODUCT_IMAGES['APL-IP16P-256'];
  if (name.includes('galaxy') || cat.includes('סמארטפון')) return LOCAL_PRODUCT_IMAGES['SAM-S25U-512'];
  if (name.includes('thinkpad') || cat.includes('מחשב')) return LOCAL_PRODUCT_IMAGES['LEN-X1C-G12'];
  if (name.includes('xm5') || cat.includes('אודיו')) return LOCAL_PRODUCT_IMAGES['SNY-XM5-BLK'];
  if (name.includes('a6700') || cat.includes('מצלמ')) return LOCAL_PRODUCT_IMAGES['SNY-A6700-KIT'];
  if (name.includes('ipad') || cat.includes('טאבלט')) return LOCAL_PRODUCT_IMAGES['APL-IPADAIR-M2'];
  if (name.includes('ally') || cat.includes('גיימינג')) return LOCAL_PRODUCT_IMAGES['ASU-ALLYX-1TB'];
  if (name.includes('watch') || cat.includes('שעונ')) return LOCAL_PRODUCT_IMAGES['APL-AW10-46'];
  if (name.includes('deco') || cat.includes('רשת')) return LOCAL_PRODUCT_IMAGES['TPL-XE75P-2P'];
  return null;
}

function PowerBankStudioRender() {
  return (
    <svg viewBox="0 0 320 320" className="w-full h-full max-w-[78%] max-h-[78%]" fill="none">
      <ellipse cx="160" cy="276" rx="76" ry="12" fill="#e1e3e2" />
      <rect x="96" y="48" width="128" height="222" rx="16" fill="url(#pbBody)" />
      <rect x="98" y="50" width="124" height="218" rx="14" stroke="#595d5a" strokeOpacity="0.35" strokeWidth="1.5" />
      <rect x="112" y="68" width="96" height="74" rx="8" fill="#111516" />
      <rect x="116" y="72" width="88" height="66" rx="5" fill="url(#pbOled)" />
      <text x="160" y="99" textAnchor="middle" fill="#bed5ca" fontSize="20" fontWeight="600" fontFamily="monospace">
        140W
      </text>
      <text x="160" y="121" textAnchor="middle" fill="#28724f" fontSize="11" fontWeight="600" fontFamily="monospace">
        24,000mAh PD 3.1
      </text>
      <rect x="128" y="238" width="24" height="8" rx="4" fill="#28724f" />
      <rect x="162" y="238" width="28" height="8" rx="4" fill="#434c4e" />
      <defs>
        <linearGradient id="pbBody" x1="96" y1="48" x2="224" y2="270" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3e4648" />
          <stop offset="0.5" stopColor="#262b2d" />
          <stop offset="1" stopColor="#171a1c" />
        </linearGradient>
        <linearGradient id="pbOled" x1="116" y1="72" x2="204" y2="138" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1b2325" />
          <stop offset="1" stopColor="#0e1613" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function ProductVisual({ product, className = '', showBadge = false }) {
  const [imgFailed, setImgFailed] = useState(false);
  const photoSrc = resolveProductPhoto(product);

  return (
    <div
      className={`relative bg-[#f7f7f7] flex items-center justify-center overflow-hidden select-none ${className}`}
    >
      {photoSrc && !imgFailed ? (
        <img
          src={photoSrc}
          alt={product?.Name || 'מוצר אלקטרוניקה'}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-4 transition-transform duration-500 group-hover:scale-[1.03]">
          <PowerBankStudioRender />
        </div>
      )}

      {showBadge && product?.SKU && (
        <span className="absolute bottom-3 left-3 bg-white/85 px-2 py-0.5 text-[11px] font-medium tracking-wider uppercase text-[#434c4e] ltr-isolate">
          {product.SKU}
        </span>
      )}
    </div>
  );
}
