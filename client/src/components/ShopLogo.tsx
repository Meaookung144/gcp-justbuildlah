import { useState } from 'react';
import type { SgPlatform } from '../lib/types';

export interface PlatformBrand {
  name: string;
  domain: string;
  logo: string;
  /** Brand colour used for the chip ring, placeholder tint and fallback monogram. */
  color: string;
  tint: string;
  monogram: string;
}

export const PLATFORM_BRAND: Record<SgPlatform, PlatformBrand> = {
  'Shopee SG': { name: 'Shopee', domain: 'shopee.sg', logo: '/logos/shopee.png', color: '#ee4d2d', tint: '#fff3f0', monogram: 'S' },
  'Lazada SG': { name: 'Lazada', domain: 'lazada.sg', logo: '/logos/lazada.jpg', color: '#0f146d', tint: '#f1f2fb', monogram: 'L' },
  FairPrice: { name: 'FairPrice', domain: 'fairprice.com.sg', logo: '/logos/fairprice.jpg', color: '#0055a5', tint: '#eef5fc', monogram: 'FP' },
  'Amazon SG': { name: 'Amazon', domain: 'amazon.sg', logo: '/logos/amazon.png', color: '#ff9900', tint: '#fff7ea', monogram: 'a' },
  Taobao: { name: 'Taobao', domain: 'taobao.com', logo: '/logos/taobao.jpg', color: '#ff5000', tint: '#fff2ea', monogram: '淘' },
  // No logo file yet for these: ShopLogo shows the brand-coloured monogram. Drop a file in public/logos and set `logo` to use it.
  'Qoo10 SG': { name: 'Qoo10', domain: 'qoo10.sg', logo: '', color: '#e3001b', tint: '#fdeef0', monogram: 'Q' },
  Carousell: { name: 'Carousell', domain: 'carousell.sg', logo: '', color: '#d2232a', tint: '#fcefef', monogram: 'C' },
  'Cold Storage': { name: 'Cold Storage', domain: 'coldstorage.com.sg', logo: '', color: '#00703c', tint: '#ecf6f0', monogram: 'CS' },
  'Sheng Siong': { name: 'Sheng Siong', domain: 'shengsiong.com.sg', logo: '', color: '#d71920', tint: '#fdeeee', monogram: 'SS' },
  Giant: { name: 'Giant', domain: 'giant.sg', logo: '', color: '#e2231a', tint: '#fdefee', monogram: 'G' },
  'Watsons SG': { name: 'Watsons', domain: 'watsons.com.sg', logo: '', color: '#009ba4', tint: '#e9f7f8', monogram: 'W' },
  Guardian: { name: 'Guardian', domain: 'guardian.com.sg', logo: '', color: '#e5007d', tint: '#fdeef6', monogram: 'Gd' },
  Courts: { name: 'Courts', domain: 'courts.com.sg', logo: '', color: '#e30613', tint: '#fdeeef', monogram: 'Ct' },
  Challenger: { name: 'Challenger', domain: 'challenger.sg', logo: '', color: '#f26522', tint: '#fef2eb', monogram: 'Ch' },
  'Zalora SG': { name: 'Zalora', domain: 'zalora.sg', logo: '', color: '#000000', tint: '#f1f3f4', monogram: 'Z' },
};

const FALLBACK_BRAND: PlatformBrand = {
  name: 'Retailer', domain: '', logo: '', color: '#5f6368', tint: '#f1f3f4', monogram: '?',
};

export function brandFor(platform: SgPlatform | string): PlatformBrand {
  return PLATFORM_BRAND[platform as SgPlatform] ?? { ...FALLBACK_BRAND, name: platform };
}

const SIZES = { sm: 'h-5 w-5 rounded-md', md: 'h-7 w-7 rounded-lg', lg: 'h-14 w-14 rounded-2xl' } as const;

export function ShopLogo({ platform, size = 'md', className = '' }: { platform: SgPlatform | string; size?: keyof typeof SIZES; className?: string }) {
  const brand = brandFor(platform);
  const [failed, setFailed] = useState(!brand.logo);
  const box = `${SIZES[size]} shrink-0 overflow-hidden bg-white ring-1 ring-black/5 ${className}`;

  if (failed) {
    return (
      <span aria-hidden="true" className={`${box} flex items-center justify-center text-[11px] font-bold text-white`} style={{ backgroundColor: brand.color }}>
        {brand.monogram}
      </span>
    );
  }
  return (
    <img
      src={brand.logo}
      alt=""
      aria-hidden="true"
      className={`${box} object-contain`}
      onError={() => setFailed(true)}
    />
  );
}

/** Logo + shop name pill. */
export function ShopChip({ platform, className = '' }: { platform: SgPlatform | string; className?: string }) {
  const brand = brandFor(platform);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-white/95 py-1 pl-1 pr-2.5 text-xs font-semibold text-[#202124] shadow-sm ring-1 ring-black/5 backdrop-blur ${className}`}>
      <ShopLogo platform={platform} size="sm" className="rounded-full" />
      {brand.name}
    </span>
  );
}
