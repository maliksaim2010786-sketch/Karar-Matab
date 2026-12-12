import React from 'react';
import { motion } from 'motion/react';
import { VisualStyle } from '../data/catalog';

export function KararLogoMark({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {/* Left dark green leaf */}
      <path
        d="M22 40C14 35 8 27 8 17C14 18 20 23 23 33Z"
        fill="#134C2A"
      />
      <path d="M21 38L12 22" stroke="#8FBC96" strokeWidth="1.2" strokeLinecap="round" />

      {/* Center tall dark green leaf */}
      <path
        d="M24 41C19 32 17 20 24 7C31 20 29 32 24 41Z"
        fill="#1A5D33"
      />
      <path
        d="M24 11V39M24 20L20 16M24 26L20 22M24 20L28 16M24 26L28 22"
        stroke="#A4CCA9"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Right golden-amber leaf */}
      <path
        d="M25 40C28 28 34 20 42 15C42 26 35 35 25 40Z"
        fill="#D6A93B"
      />
      <path d="M27 37L38 20" stroke="#F7E4A6" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function CategoryIcon({ id }: { id: string }) {
  switch (id) {
    case 'piles-gut':
      // Tilted anatomical stomach line icon matching reference
      return (
        <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12 text-[#1B5231]" aria-hidden="true">
          {/* Esophagus top entry */}
          <path
            d="M27.5 8.5L26 15.5C25.6 17 24.4 17.5 22.8 17.8C19.5 18.4 17.2 21.2 17.2 24.8C17.2 27.6 18.4 29.4 17 31.6C15.5 33.9 13 35.2 11.5 38"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M30.5 9.2L29.2 15.6C33.8 16.8 36.2 21 35 26.2C33.8 31.4 29 34.4 23.6 33.8C20.5 33.4 18.4 34.5 16.8 36.8C15.8 38.2 15 39.2 14.5 40"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Inner stomach curvature & pylorus folds */}
          <path
            d="M22.5 22.5C23 26.5 26.2 29.5 30 29"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
          />
          <path
            d="M20.2 31.5C22.2 30.8 24.5 31.2 26.5 31.8"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
          />
          <path d="M26 7.8L31.6 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'joint-pain':
      // Angled knee joint bones & cartilage line icon matching reference
      return (
        <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12 text-[#1B5231]" aria-hidden="true">
          {/* Upper femur angled shafts */}
          <path
            d="M14.5 11.5L21 21C22.2 22.8 20.5 24.5 19.2 25.5"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18.5 9.2L24.8 18.5C26.5 19.4 28.2 21 28.4 23.2"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22.5 8L27.6 16.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Joint cartilage / patella curve */}
          <path
            d="M20.2 25.2C22.2 23.6 25.8 23.6 27.6 25.4"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
          <path
            d="M28.8 20.4C31.2 22.2 31.4 25.8 29.2 27.8"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
          {/* Lower tibia shafts */}
          <path
            d="M18.8 28.8C19.6 27.2 21.8 27 22.4 29L23.2 39"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M28.2 27.6C26.5 28.4 26.2 30.2 26.5 32.5L27.2 39"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M18.6 31.2L19.4 39" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'mens-vitality':
      // Double-outlined Male symbol (♂) matching reference
      return (
        <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12 text-[#1B5231]" aria-hidden="true">
          {/* Inner circle */}
          <circle cx="20.5" cy="27.5" r="7.4" stroke="currentColor" strokeWidth="1.65" />
          {/* Outer circle arc leaving gap at 45° top-right shaft */}
          <path
            d="M29.4 21.8A10.6 10.6 0 1 1 26.2 18.6"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          {/* Outlined diagonal shaft & arrow */}
          <path
            d="M26.2 18.6L32.8 12H26.5V9.4H37.6V20.5H35V14.2L29.4 21.8"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'immunity-stamina':
      // Double-outline shield with small leaf sprig & bottom-right mini badge matching reference
      return (
        <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12 text-[#1B5231]" aria-hidden="true">
          {/* Outer shield */}
          <path
            d="M23 8.5L35 13.2V22.5C35 30.2 29.8 36 23 39.2C16.2 36 11 30.2 11 22.5V13.2L23 8.5Z"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          {/* Inner concentric shield */}
          <path
            d="M23 11.6L32 15.2V22.4C32 28.4 28 33 23 35.8C18 33 14 28.4 14 22.4V15.2L23 11.6Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Center tiny herbal sprig */}
          <path d="M23 29.5V18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M23 20C21.2 19.6 20 18.2 20 16.5C21.7 16.5 23 17.8 23 20Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M23 22.8C24.8 22.4 26 21 26 19.3C24.3 19.3 23 20.6 23 22.8Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M23 25.8C21.2 25.4 20 24 20 22.3C21.7 22.3 23 23.6 23 25.8Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Overlapping bottom-right capsule/mini-shield emblem */}
          <path
            d="M34.2 24.5C37 24.5 39.2 26.6 39.2 29.5V32.4C39.2 35.3 36.8 37.5 34.2 37.5C31.6 37.5 29.2 35.3 29.2 32.4V29.5C29.2 26.6 31.4 24.5 34.2 24.5Z"
            fill="#D2E8D8"
            stroke="currentColor"
            strokeWidth="1.65"
          />
          <circle cx="34.2" cy="31" r="2.2" stroke="currentColor" strokeWidth="1.45" />
        </svg>
      );
    case 'raw-herbs':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12 text-[#1B5231]" aria-hidden="true">
          <path d="M13 33C13 22 22 14 35 14C35 27 27 35 13 33Z" stroke="currentColor" strokeWidth="1.65" />
          <path d="M13 33L29 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    default:
      // Herbal Oils dropper bottle + small leaves matching reference
      return (
        <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12 text-[#1B5231]" aria-hidden="true">
          {/* Dropper pipette tip & collar */}
          <path
            d="M21 12.5V10.5C21 9.1 23 9.1 23 10.5V12.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <rect x="19" y="12.5" width="6" height="3.2" rx="0.8" stroke="currentColor" strokeWidth="1.55" />
          <rect x="17.8" y="15.7" width="8.4" height="3" rx="0.8" stroke="currentColor" strokeWidth="1.55" />
          {/* Bottle shoulders & body */}
          <path
            d="M18.8 18.7L15.5 21.8V35.5C15.5 36.9 16.6 38 18 38H26C27.4 38 28.5 36.9 28.5 35.5V21.8L25.2 18.7"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          {/* Bottle front label with small drop */}
          <rect x="18" y="24" width="8" height="9.5" rx="0.8" stroke="currentColor" strokeWidth="1.45" />
          <path
            d="M22 26.4C22 26.4 23.6 28.2 23.6 29.4C23.6 30.3 22.9 31 22 31C21.1 31 20.4 30.3 20.4 29.4C20.4 28.2 22 26.4 22 26.4Z"
            stroke="currentColor"
            strokeWidth="1.35"
          />
          {/* Two small herbal leaves bottom-right */}
          <path
            d="M28.8 36.5C29.8 33.4 32.8 31.8 35.5 32.5C34.8 35.4 32 37.2 28.8 36.5Z"
            fill="#D2E8D8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M27.6 37.8C29.4 36.4 32 36.2 33.8 37.4C31.8 38.8 29.2 38.8 27.6 37.8Z"
            fill="#D2E8D8"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

const HERO_IMAGE_PATH = '/assets/extracted/hero_products.png';

const PRODUCT_IMAGE_MAP: Record<VisualStyle, string> = {
  qurs: '/src/assets/images/karar_qurs_bottle_1795868772848.jpg',
  majoon: '/src/assets/images/karar_majoon_jar_1795868774650.jpg',
  jawarish: '/src/assets/images/majoon_herbal_jar_1795867664746.jpg',
  oil: '/src/assets/images/karar_oil_tonic_1795868774123.jpg',
  tonic: '/src/assets/images/unani_herbal_bottle_1795867664654.jpg',
  husk: '/src/assets/images/herb_ispaghul_scoop.jpg',
  'pouch-dark': '/src/assets/images/pouch_kalonji_dark.jpg',
  'pouch-sage': '/src/assets/images/pouch_blend_clean.jpg',
  'pouch-kraft': '/src/assets/images/pouch_ashwagandha_clean.jpg',
  'pouch-ochre': '/src/assets/images/raw_herbs_pouches_1795867665736.jpg',
  shilajit: '/src/assets/images/karar_shilajit_pouch_1795868774669.jpg',
  'basket-gut': '/src/assets/images/karar_herbal_basket_clean.jpg',
  'basket-immunity': '/src/assets/images/karar_hero_display_1795868773486.jpg',
  'basket-vitality': '/src/assets/images/hero_karar_matab_1795867663910.jpg',
};

export function StarburstBadge({
  topText,
  mainText,
  bottomText,
}: {
  topText: string;
  mainText: string;
  bottomText: string;
}) {
  return (
    <div className="relative w-24 h-24 sm:w-[102px] sm:h-[102px] flex items-center justify-center shrink-0 select-none rounded-full p-1 border-2 animate-neon-ring overflow-hidden bg-[#E5BC4A]/10">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        style={{ transform: 'translateZ(0)', backfaceVisibility: 'hidden' }}
        className="absolute inset-0 w-full h-full flex items-center justify-center p-0.5"
      >
        <svg
          viewBox="0 0 120 120"
          className="w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M60 4 L69 13 L81 8 L86 20 L99 19 L99 32 L111 36 L106 48 L116 56 L107 66 L113 78 L101 83 L102 96 L89 96 L86 109 L74 104 L66 115 L56 107 L45 114 L39 102 L26 104 L25 91 L12 88 L17 76 L7 68 L15 58 L9 46 L21 41 L19 28 L32 28 L35 15 L47 20 L54 9 Z"
            fill="#E5BC4A"
          />
        </svg>
      </motion.div>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-[#122618] leading-none pointer-events-none z-10">
        <span className="text-[12px] font-bold tracking-tight">{topText}</span>
        <span className="text-[26px] font-extrabold tracking-tight my-0.5 tabular-nums">
          {mainText}
        </span>
        <span className="text-[12px] font-bold tracking-tight">{bottomText}</span>
      </div>
    </div>
  );
}

export function HeroApothecaryComposition() {
  const [failed, setFailed] = React.useState(false);

  return (
    <div className="relative w-full max-w-[520px] flex items-center justify-center">
      {!failed ? (
        <img
          src={HERO_IMAGE_PATH}
          alt="Karar Matab Unani herbal tonics, majoon jars, and pure jari bootiyan"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 92% 94% at 52% 52%, #000 76%, transparent 100%)',
            maskImage:
              'radial-gradient(ellipse 92% 94% at 52% 52%, #000 76%, transparent 100%)',
          }}
          className="w-full h-auto object-contain"
        />
      ) : (
        <div className="w-full aspect-[16/9] flex flex-col items-center justify-center p-6 text-center bg-[#014024]">
          <KararLogoMark className="w-16 h-16 mb-2" />
          <span className="text-lg font-bold text-[#F5EFE2]">
            Pure Unani Apothecary
          </span>
        </div>
      )}
    </div>
  );
}

export function ProductVisual({
  visual,
  label,
  customImage,
  className = 'w-full h-32',
}: {
  visual: VisualStyle;
  label?: string;
  customImage?: string;
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [customImage, visual]);

  const fallbackSrc = PRODUCT_IMAGE_MAP[visual] || '/src/assets/images/karar_majoon_jar_1795868774650.jpg';
  const src = customImage?.trim() ? customImage.trim() : fallbackSrc;
  const altText = label ? `${label} — Karar Matab Unani Herbal Care` : 'Karar Matab Unani Herbal Product';
  const isFullBleedScene =
    Boolean(customImage?.trim()) ||
    visual.startsWith('basket') ||
    visual === 'husk' ||
    visual === 'pouch-ochre' ||
    visual === 'tonic' ||
    visual === 'jawarish';

  if (failed) {
    return (
      <div
        className={`${className} rounded-lg bg-gradient-to-br from-[#F3ECE0] to-[#E5D8BF] flex flex-col items-center justify-center p-2 text-center`}
      >
        <KararLogoMark className="w-8 h-8 mb-1" />
        <span className="text-[10px] font-semibold text-[#164229] line-clamp-2">
          {label || 'Karar Matab'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={altText}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} rounded-lg ${
        isFullBleedScene ? 'object-cover object-center' : 'object-contain bg-white p-1'
      }`}
    />
  );
}
