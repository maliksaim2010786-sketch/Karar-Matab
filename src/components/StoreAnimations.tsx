import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Leaf, Sparkles } from 'lucide-react';
import type {
  AnimationBinding,
  AnimationPresetId,
  AnimationScope,
  AnimationSpeed,
  VisualStyle,
} from '../data/catalog';
import { KararLogoMark, ProductVisual } from './ApothecaryArt';

/* ============================================================================
   0A. UNIVERSAL ANIMATION-BY-LINK RESOLVER & HELPERS
   (Extracts ONLY pure motion/light parameters — NEVER displays external words)
   ============================================================================ */
const PRESET_LIST: AnimationPresetId[] = [
  'kinetic-letter-pop',
  'neon-glow-pulse',
  'gold-border-beam',
  'float-levitate',
  'wave-ripple',
  '3d-letter-flip',
  'blur-to-crisp',
  'typewriter-glide',
  'sparkle-halo',
  'magnetic-bounce',
  'liquid-shimmer',
];

export function resolveAnimationFromLink(
  sourceUrl: string,
  target = ''
): {
  preset: AnimationPresetId;
  scope: AnimationScope;
  speed: AnimationSpeed;
  glowColor: string;
} {
  const clean = sourceUrl.trim();
  const lower = clean.toLowerCase();
  let preset: AnimationPresetId = 'neon-glow-pulse';

  if (/wave|ripple|ocean|flow/.test(lower)) preset = 'wave-ripple';
  else if (/3d|flip|turn|rotate|spin|cube/.test(lower)) preset = '3d-letter-flip';
  else if (/float|levitat|hover|fly/.test(lower)) preset = 'float-levitate';
  else if (/type|writer|text|letter/.test(lower)) preset = 'typewriter-glide';
  else if (/blur|fade|focus|cinematic/.test(lower)) preset = 'blur-to-crisp';
  else if (/beam|border|neon|stroke|line/.test(lower)) preset = 'gold-border-beam';
  else if (/spark|star|shimmer|shine/.test(lower)) preset = 'sparkle-halo';
  else if (/bounce|spring|pop|elastic/.test(lower)) preset = 'magnetic-bounce';
  else if (/liquid|glass|gloss/.test(lower)) preset = 'liquid-shimmer';
  else if (/glow|light|halo|lamp/.test(lower)) preset = 'neon-glow-pulse';
  else if (clean) {
    let hash = 0;
    for (let i = 0; i < clean.length; i++) {
      hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
    }
    preset = PRESET_LIST[hash % PRESET_LIST.length];
  }

  let glowColor = '#ffffff';
  if (/gold|lux/.test(lower) || clean.includes('5HoEt2eUv')) glowColor = '#E5BC4A';
  else if (/green|emerald|leaf|mint/.test(lower)) glowColor = '#16B753';
  else if (/blue|moon|sky|cyan/.test(lower)) glowColor = '#8CB4FF';
  else if (/5rgl5wku3/i.test(lower)) glowColor = '#ffffff';

  const isTextTarget =
    target.includes('heading') || target === 'brand-name' || target === 'custom-line';

  const scope: AnimationScope = isTextTarget
    ? preset === 'blur-to-crisp' || preset === 'magnetic-bounce'
      ? 'word'
      : 'letter'
    : 'element';

  return { preset, scope, speed: 'normal', glowColor };
}

export function findAnimationBinding(
  bindings: AnimationBinding[] | undefined,
  target?: string,
  textContent?: string
): AnimationBinding | undefined {
  if (!Array.isArray(bindings) || bindings.length === 0) return undefined;
  if (target) {
    const exact = bindings.find((b) => b.enabled && b.target === target);
    if (exact) return exact;
  }
  if (textContent) {
    const normalized = textContent.replace(/\s+/g, ' ').trim().toLowerCase();
    const customMatch = bindings.find((b) => {
      if (!b.enabled || b.target !== 'custom-line' || !b.customLineMatch) return false;
      const needle = b.customLineMatch.replace(/\s+/g, ' ').trim().toLowerCase();
      return needle.length > 0 && normalized.includes(needle);
    });
    if (customMatch) return customMatch;
  }
  return undefined;
}

function getSpeedMultiplier(speed?: AnimationSpeed): number {
  if (speed === 'slow') return 1.55;
  if (speed === 'fast') return 0.58;
  return 1;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.length === 6
        ? clean
        : 'ffffff';
  const r = parseInt(full.slice(0, 2), 16) || 255;
  const g = parseInt(full.slice(2, 4), 16) || 255;
  const b = parseInt(full.slice(4, 6), 16) || 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/* ============================================================================
   0B. UNIVERSAL KINETIC TEXT REVEAL (WEBSITE WORDS, LETTERS & LINES PRESERVED)
   ============================================================================ */
interface AnimatedWordTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  delay?: number;
  stagger?: number;
  triggerOnView?: boolean;
  ready?: boolean;
  highlightWords?: string[];
  highlightClassName?: string;
  splitBy?: 'word' | 'letter';
  binding?: AnimationBinding;
  bindings?: AnimationBinding[];
  targetId?: string;
}

export function AnimatedWordText({
  text,
  className = '',
  as = 'span',
  delay = 0,
  stagger,
  triggerOnView = false,
  ready = true,
  highlightWords = [],
  highlightClassName = 'text-[#E5BC4A] font-extrabold',
  splitBy = 'letter',
  binding,
  bindings,
  targetId,
}: AnimatedWordTextProps) {
  const activeBinding = binding ?? findAnimationBinding(bindings, targetId, text);
  const effectivePreset: AnimationPresetId = activeBinding?.preset || 'kinetic-letter-pop';
  const speedMult = getSpeedMultiplier(activeBinding?.speed);
  const glowColor = activeBinding?.glowColor || '#ffffff';

  const resolvedSplit: 'letter' | 'word' | 'line' = activeBinding
    ? activeBinding.scope === 'element'
      ? splitBy
      : activeBinding.scope
    : splitBy;

  const lines = text.split('\n');
  let globalItemIdx = 0;

  const MotionTag = motion[as];
  const normalizedHighlights = new Set(
    highlightWords.map((w) => w.trim().toLowerCase()).filter(Boolean)
  );

  const baseStagger =
    resolvedSplit === 'letter'
      ? stagger !== undefined
        ? stagger > 0.05
          ? 0.022
          : stagger
        : 0.022
      : resolvedSplit === 'word'
        ? (stagger ?? 0.075)
        : 0.14;
  const effectiveStagger = baseStagger * speedMult;

  const getTokenMotionProps = (idx: number) => {
    const itemDelay = delay + idx * effectiveStagger;
    const glowSoft = hexToRgba(glowColor, 0.72);
    const glowStrong = hexToRgba(glowColor, 0.96);

    switch (effectivePreset) {
      case 'wave-ripple':
        return {
          initial: { opacity: 0, y: 8 },
          target: {
            opacity: 1,
            y: [0, -6, 0],
          },
          transition: {
            opacity: { duration: 0.35 * speedMult, delay: itemDelay },
            y: {
              duration: 1.9 * speedMult,
              repeat: Infinity,
              ease: 'easeInOut' as const,
              delay: itemDelay,
            },
          },
          overflowHidden: false,
        };
      case '3d-letter-flip':
        return {
          initial: { opacity: 0, rotateX: -85, y: 8, scale: 0.9 },
          target: { opacity: 1, rotateX: 0, y: 0, scale: 1 },
          transition: {
            type: 'spring' as const,
            stiffness: 380 / speedMult,
            damping: 20,
            delay: itemDelay,
          },
          overflowHidden: false,
        };
      case 'float-levitate':
        return {
          initial: { opacity: 0, y: 12 },
          target: {
            opacity: 1,
            y: [0, -5, 0],
            rotate: [0, idx % 2 === 0 ? 1.5 : -1.5, 0],
          },
          transition: {
            opacity: { duration: 0.45 * speedMult, delay: itemDelay },
            y: {
              duration: 3.1 * speedMult,
              repeat: Infinity,
              ease: 'easeInOut' as const,
              delay: itemDelay * 0.6,
            },
            rotate: {
              duration: 3.6 * speedMult,
              repeat: Infinity,
              ease: 'easeInOut' as const,
              delay: itemDelay * 0.6,
            },
          },
          overflowHidden: false,
        };
      case 'neon-glow-pulse':
        return {
          initial: { opacity: 0, scale: 0.92 },
          target: {
            opacity: 1,
            scale: 1,
            textShadow: [
              `0 0 4px ${glowSoft}`,
              `0 0 14px ${glowStrong}, 0 0 24px ${glowSoft}`,
              `0 0 4px ${glowSoft}`,
            ],
          },
          transition: {
            opacity: { duration: 0.4 * speedMult, delay: itemDelay },
            scale: { duration: 0.4 * speedMult, delay: itemDelay },
            textShadow: {
              duration: 2.3 * speedMult,
              repeat: Infinity,
              ease: 'easeInOut' as const,
              delay: itemDelay * 0.4,
            },
          },
          overflowHidden: false,
        };
      case 'sparkle-halo':
        return {
          initial: { opacity: 0, scale: 0.7 },
          target: {
            opacity: [0.85, 1, 0.85],
            scale: [1, 1.08, 1],
            textShadow: [
              `0 0 3px ${glowSoft}`,
              `0 0 16px ${glowStrong}`,
              `0 0 3px ${glowSoft}`,
            ],
          },
          transition: {
            duration: 2.2 * speedMult,
            repeat: Infinity,
            ease: 'easeInOut' as const,
            delay: itemDelay,
          },
          overflowHidden: false,
        };
      case 'blur-to-crisp':
        return {
          initial: { opacity: 0, filter: 'blur(9px)', scale: 1.08 },
          target: { opacity: 1, filter: 'blur(0px)', scale: 1 },
          transition: {
            duration: 0.55 * speedMult,
            delay: itemDelay,
            ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
          },
          overflowHidden: false,
        };
      case 'typewriter-glide':
        return {
          initial: { opacity: 0, x: -6 },
          target: { opacity: 1, x: 0 },
          transition: {
            duration: 0.18 * speedMult,
            delay: itemDelay * 1.15,
            ease: 'easeOut' as const,
          },
          overflowHidden: false,
        };
      case 'magnetic-bounce':
        return {
          initial: { opacity: 0, y: -18, scale: 0.72 },
          target: { opacity: 1, y: 0, scale: 1 },
          transition: {
            type: 'spring' as const,
            stiffness: 620 / speedMult,
            damping: 14,
            delay: itemDelay,
          },
          overflowHidden: false,
        };
      case 'gold-border-beam':
      case 'liquid-shimmer':
        return {
          initial: { opacity: 0, y: '0.5em' },
          target: {
            opacity: 1,
            y: 0,
            filter: ['brightness(1)', 'brightness(1.32)', 'brightness(1)'],
            textShadow: [
              `0 0 0px transparent`,
              `0 0 12px ${glowStrong}`,
              `0 0 0px transparent`,
            ],
          },
          transition: {
            opacity: { duration: 0.35 * speedMult, delay: itemDelay },
            y: { duration: 0.35 * speedMult, delay: itemDelay },
            filter: {
              duration: 2.4 * speedMult,
              repeat: Infinity,
              ease: 'easeInOut' as const,
              delay: itemDelay,
            },
            textShadow: {
              duration: 2.4 * speedMult,
              repeat: Infinity,
              ease: 'easeInOut' as const,
              delay: itemDelay,
            },
          },
          overflowHidden: false,
        };
      case 'kinetic-letter-pop':
      default:
        return {
          initial: { opacity: 0, y: '0.62em', scale: 0.8, filter: 'blur(3px)' },
          target: { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
          transition: {
            type: 'spring' as const,
            stiffness: 520 / speedMult,
            damping: 24,
            delay: itemDelay,
          },
          overflowHidden: true,
        };
    }
  };

  return (
    <MotionTag className={className} style={{ perspective: '700px' }}>
      {lines.map((line, lineIdx) => {
        if (resolvedSplit === 'line') {
          const currentIdx = globalItemIdx++;
          const m = getTokenMotionProps(currentIdx);
          return (
            <React.Fragment key={`line-${lineIdx}`}>
              <span
                className={`inline-block align-bottom ${
                  m.overflowHidden ? 'overflow-hidden pb-0.5' : ''
                }`}
              >
                <motion.span
                  className="inline-block will-change-transform origin-bottom"
                  initial={m.initial}
                  {...(triggerOnView
                    ? {
                        whileInView: ready ? m.target : m.initial,
                        viewport: { once: true, amount: 0.15 },
                      }
                    : {
                        animate: ready ? m.target : m.initial,
                      })}
                  transition={m.transition}
                >
                  {line}
                </motion.span>
              </span>
              {lineIdx < lines.length - 1 && <br />}
            </React.Fragment>
          );
        }

        const words = line.trim().split(/\s+/).filter(Boolean);
        return (
          <React.Fragment key={`line-${lineIdx}`}>
            {words.map((word, wIdx) => {
              const isHighlighted = normalizedHighlights.has(
                word.toLowerCase().replace(/[^a-z0-9%'-]/gi, '')
              );

              if (resolvedSplit === 'letter') {
                const chars = word.split('');
                return (
                  <React.Fragment key={`w-${lineIdx}-${wIdx}`}>
                    <span className="inline-block whitespace-nowrap">
                      {chars.map((char, cIdx) => {
                        const currentIdx = globalItemIdx++;
                        const m = getTokenMotionProps(currentIdx);
                        return (
                          <span
                            key={`char-${lineIdx}-${wIdx}-${cIdx}`}
                            className={`inline-block align-bottom pb-0.5 ${
                              m.overflowHidden ? 'overflow-hidden' : ''
                            }`}
                          >
                            <motion.span
                              className={`inline-block will-change-transform origin-bottom ${
                                isHighlighted ? highlightClassName : ''
                              }`}
                              initial={m.initial}
                              {...(triggerOnView
                                ? {
                                    whileInView: ready ? m.target : m.initial,
                                    viewport: { once: true, amount: 0.15 },
                                  }
                                : {
                                    animate: ready ? m.target : m.initial,
                                  })}
                              transition={m.transition}
                            >
                              {char}
                            </motion.span>
                          </span>
                        );
                      })}
                    </span>
                    {wIdx < words.length - 1 ? ' ' : ''}
                  </React.Fragment>
                );
              }

              const currentIdx = globalItemIdx++;
              const m = getTokenMotionProps(currentIdx);
              return (
                <React.Fragment key={`w-${lineIdx}-${wIdx}`}>
                  <span
                    className={`inline-block align-bottom pb-1 ${
                      m.overflowHidden ? 'overflow-hidden' : ''
                    }`}
                  >
                    <motion.span
                      className={`inline-block will-change-transform origin-bottom ${
                        isHighlighted ? highlightClassName : ''
                      }`}
                      initial={m.initial}
                      {...(triggerOnView
                        ? {
                            whileInView: ready ? m.target : m.initial,
                            viewport: { once: true, amount: 0.2 },
                          }
                        : {
                            animate: ready ? m.target : m.initial,
                          })}
                      transition={m.transition}
                    >
                      {word}
                    </motion.span>
                  </span>
                  {wIdx < words.length - 1 ? ' ' : ''}
                </React.Fragment>
              );
            })}
            {lineIdx < lines.length - 1 && <br />}
          </React.Fragment>
        );
      })}
    </MotionTag>
  );
}

export function AnimatedLetterText(props: Omit<AnimatedWordTextProps, 'splitBy'>) {
  return <AnimatedWordText {...props} splitBy="letter" />;
}

/* ============================================================================
   0C. UNIVERSAL ELEMENT / LOGO / CARD / ROOM / PAGE ANIMATION WRAPPER
   (Applies pasted animation link motion purely to existing website children)
   ============================================================================ */
interface AnimatedBindingBoxProps {
  children: React.ReactNode;
  binding?: AnimationBinding;
  bindings?: AnimationBinding[];
  targetId?: string;
  className?: string;
  defaultGlow?: boolean;
}

export function AnimatedBindingBox({
  children,
  binding,
  bindings,
  targetId,
  className = '',
  defaultGlow = false,
}: AnimatedBindingBoxProps) {
  const activeBinding = binding ?? findAnimationBinding(bindings, targetId);

  if (!activeBinding) {
    return (
      <div className={`${defaultGlow ? 'animate-pin-logo-glow' : ''} ${className}`}>
        {children}
      </div>
    );
  }

  const speedMult = getSpeedMultiplier(activeBinding.speed);
  const glowColor = activeBinding.glowColor || '#ffffff';
  const glowSoft = hexToRgba(glowColor, 0.55);
  const glowStrong = hexToRgba(glowColor, 0.92);

  switch (activeBinding.preset) {
    case 'neon-glow-pulse':
      return (
        <motion.div
          animate={{
            filter: [
              `drop-shadow(0 0 4px ${glowSoft})`,
              `drop-shadow(0 0 16px ${glowStrong})`,
              `drop-shadow(0 0 4px ${glowSoft})`,
            ],
          }}
          transition={{ duration: 2.4 * speedMult, repeat: Infinity, ease: 'easeInOut' }}
          className={className}
        >
          {children}
        </motion.div>
      );
    case 'float-levitate':
      return (
        <motion.div
          animate={{
            y: [0, -7, 0],
            rotate: [0, 1.2, -1.2, 0],
          }}
          transition={{ duration: 3.6 * speedMult, repeat: Infinity, ease: 'easeInOut' }}
          style={{ filter: `drop-shadow(0 6px 14px ${glowSoft})` }}
          className={className}
        >
          {children}
        </motion.div>
      );
    case 'wave-ripple':
      return (
        <motion.div
          animate={{
            y: [0, -5, 0, 3, 0],
            scale: [1, 1.018, 1],
          }}
          transition={{ duration: 2.6 * speedMult, repeat: Infinity, ease: 'easeInOut' }}
          className={className}
        >
          {children}
        </motion.div>
      );
    case '3d-letter-flip':
      return (
        <motion.div
          initial={{ opacity: 0, rotateY: -42, scale: 0.92 }}
          whileInView={{ opacity: 1, rotateY: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          whileHover={{ rotateY: 8, scale: 1.02 }}
          transition={{ type: 'spring', stiffness: 260 / speedMult, damping: 20 }}
          style={{ perspective: 900 }}
          className={className}
        >
          {children}
        </motion.div>
      );
    case 'sparkle-halo':
      return (
        <motion.div
          animate={{
            scale: [1, 1.03, 1],
            filter: [
              `drop-shadow(0 0 4px ${glowSoft}) brightness(1)`,
              `drop-shadow(0 0 18px ${glowStrong}) brightness(1.12)`,
              `drop-shadow(0 0 4px ${glowSoft}) brightness(1)`,
            ],
          }}
          transition={{ duration: 2.2 * speedMult, repeat: Infinity, ease: 'easeInOut' }}
          className={className}
        >
          {children}
        </motion.div>
      );
    case 'gold-border-beam':
    case 'liquid-shimmer':
      return (
        <motion.div
          animate={{
            boxShadow: [
              `0 0 0 1px ${glowSoft}, 0 0 8px ${glowSoft}`,
              `0 0 0 2px ${glowStrong}, 0 0 22px ${glowSoft}`,
              `0 0 0 1px ${glowSoft}, 0 0 8px ${glowSoft}`,
            ],
          }}
          transition={{ duration: 2.6 * speedMult, repeat: Infinity, ease: 'easeInOut' }}
          className={`rounded-xl ${className}`}
        >
          {children}
        </motion.div>
      );
    case 'blur-to-crisp':
      return (
        <motion.div
          initial={{ opacity: 0, filter: 'blur(10px)', scale: 0.97 }}
          whileInView={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.7 * speedMult, ease: [0.16, 1, 0.3, 1] }}
          className={className}
        >
          {children}
        </motion.div>
      );
    case 'magnetic-bounce':
    case 'kinetic-letter-pop':
      return (
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.92 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          whileHover={{ y: -4, scale: 1.02 }}
          transition={{ type: 'spring', stiffness: 420 / speedMult, damping: 18 }}
          className={className}
        >
          {children}
        </motion.div>
      );
    case 'typewriter-glide':
    default:
      return (
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 * speedMult, ease: 'easeOut' }}
          className={className}
        >
          {children}
        </motion.div>
      );
  }
}

/* ============================================================================
   0D. SAFE RESPONSIVE VIDEO EMBED / PLAYER (MP4, WebM, YouTube, Vimeo)
   ============================================================================ */
export function resolveVideoEmbed(rawUrl: string): {
  type: 'iframe' | 'video';
  src: string;
} {
  const clean = rawUrl.trim();
  try {
    const parsed = new URL(clean, typeof window !== 'undefined' ? window.location.origin : 'http://localhost');
    const host = parsed.hostname.toLowerCase();

    if (host.includes('youtube.com') || host.includes('youtu.be')) {
      let videoId = '';
      if (host.includes('youtu.be')) {
        videoId = parsed.pathname.split('/').filter(Boolean)[0] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else {
        videoId = parsed.searchParams.get('v') || '';
      }
      if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
        return {
          type: 'iframe',
          src: `https://www.youtube.com/embed/${videoId}?rel=0`,
        };
      }
    }

    if (host.includes('vimeo.com')) {
      const parts = parsed.pathname.split('/').filter(Boolean);
      const vid = parts[parts.length - 1];
      if (vid && /^\d+$/.test(vid)) {
        return {
          type: 'iframe',
          src: `https://player.vimeo.com/video/${vid}`,
        };
      }
    }
  } catch {
    // fall back to native video
  }

  return { type: 'video', src: clean };
}

export function VideoPlayerFrame({
  videoUrl,
  title,
  posterUrl,
  autoplayMuted = false,
  className = 'w-full aspect-video rounded-xl overflow-hidden bg-black',
}: {
  videoUrl: string;
  title: string;
  posterUrl?: string;
  autoplayMuted?: boolean;
  className?: string;
}) {
  const resolved = resolveVideoEmbed(videoUrl);
  if (resolved.type === 'iframe') {
    return (
      <div className={className}>
        <iframe
          src={resolved.src}
          title={title}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <div className={className}>
      <video
        src={resolved.src}
        poster={posterUrl || undefined}
        controls
        playsInline
        preload="metadata"
        autoPlay={autoplayMuted}
        muted={autoplayMuted}
        loop={autoplayMuted}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

export function ScrollRevealSection({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

export function MotionCardWrapper({
  children,
  className = '',
  delay = 0,
  hoverLift = true,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  hoverLift?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={hoverLift ? { y: -5, scale: 1.01 } : undefined}
      whileTap={{ scale: 0.98 }}
      transition={{
        duration: 0.45,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ============================================================================
   1. CINEMATIC OPENING WEBSITE INTRO (ACTUAL LOGO + BRAND NAME + LEAVES)
   ============================================================================ */
interface IntroSplashScreenProps {
  visible: boolean;
  brandName: string;
  onComplete: () => void;
}

export function IntroSplashScreen({
  visible,
  brandName,
  onComplete,
}: IntroSplashScreenProps) {
  useEffect(() => {
    if (!visible) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const duration = prefersReduced ? 550 : 2750;
    const timer = window.setTimeout(onComplete, duration);
    return () => window.clearTimeout(timer);
  }, [visible, onComplete]);

  const words = brandName.trim().split(/\s+/);
  const firstWord = words[0] || 'Karar';
  const restWords = words.slice(1).join(' ') || 'Matab';
  const taglineWords = ['100%', 'Pure', 'Unani', 'Herbal', 'Care'];

  const orbitingLeaves = [
    { top: '-10px', left: '50%', tx: '-50%', ty: '0%', sway: [-28, -8, -28], delay: 0.15 },
    { top: '20%', right: '-10px', tx: '0%', ty: '-50%', sway: [34, 54, 34], delay: 0.25 },
    { bottom: '20%', right: '-10px', tx: '0%', ty: '50%', sway: [108, 128, 108], delay: 0.35 },
    { bottom: '-10px', left: '50%', tx: '-50%', ty: '0%', sway: [152, 174, 152], delay: 0.45 },
    { bottom: '20%', left: '-10px', tx: '0%', ty: '50%', sway: [-136, -116, -136], delay: 0.55 },
    { top: '20%', left: '-10px', tx: '0%', ty: '-50%', sway: [-76, -56, -76], delay: 0.65 },
  ];

  const ambientParticles = [
    { left: '18%', bottom: '18%', delay: 0.2, dur: 2.3, size: 6 },
    { left: '30%', bottom: '12%', delay: 0.55, dur: 2.1, size: 5 },
    { left: '68%', bottom: '15%', delay: 0.35, dur: 2.4, size: 6 },
    { left: '80%', bottom: '22%', delay: 0.7, dur: 2.0, size: 4 },
    { left: '48%', bottom: '10%', delay: 0.45, dur: 2.5, size: 5 },
  ];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="karar-intro-splash"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.07,
            filter: 'blur(4px)',
            transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
          }}
          onClick={onComplete}
          role="presentation"
          className="fixed inset-0 z-[100] bg-[#014024] text-white flex flex-col items-center justify-center overflow-hidden cursor-pointer select-none"
        >
          {/* Deep Brand Emerald Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(14,104,55,0.72) 0%, rgba(1,64,36,0.96) 46%, rgba(1,26,14,1) 100%)',
            }}
          />

          {/* Pulsing Herbal-Gold Light Aura Behind Logo */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{
              opacity: [0, 0.85, 0.6, 0.88],
              scale: [0.5, 1.2, 1.04, 1.16],
            }}
            transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute w-[460px] h-[460px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(229,188,74,0.34) 0%, rgba(74,222,128,0.18) 44%, transparent 72%)',
              filter: 'blur(20px)',
            }}
          />

          {/* Floating Golden Herbal Sparkles */}
          {ambientParticles.map((p, idx) => (
            <motion.span
              key={idx}
              aria-hidden="true"
              initial={{ opacity: 0, y: 0, scale: 0.4 }}
              animate={{
                opacity: [0, 0.85, 0],
                y: -180,
                scale: [0.4, 1.15, 0.5],
              }}
              transition={{
                duration: p.dur,
                delay: p.delay,
                ease: 'easeOut',
              }}
              style={{
                left: p.left,
                bottom: p.bottom,
                width: p.size,
                height: p.size,
              }}
              className="pointer-events-none absolute rounded-full bg-[#E5BC4A] shadow-[0_0_12px_rgba(229,188,74,0.9)]"
            />
          ))}

          {/* Gentle Corner Botanical Leaves */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, x: -35, y: -25, rotate: -20 }}
            animate={{
              opacity: [0, 0.22, 0.16],
              x: [0, 8, 0],
              y: [0, 10, 0],
              rotate: [-20, -10, -20],
            }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-10 -left-10 text-[#6EE7B7]"
          >
            <Leaf className="w-52 h-52 stroke-[1]" />
          </motion.div>

          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, x: 35, y: 25, rotate: 145 }}
            animate={{
              opacity: [0, 0.2, 0.15],
              x: [0, -8, 0],
              y: [0, -10, 0],
              rotate: [145, 156, 145],
            }}
            transition={{ duration: 3.0, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -bottom-10 -right-10 text-[#E5BC4A]"
          >
            <Leaf className="w-56 h-56 stroke-[1]" />
          </motion.div>

          {/* Centerpiece Logo, Orbiting Leaves, Brand Name & Tagline */}
          <div className="relative z-10 flex flex-col items-center text-center px-6">
            <div className="relative w-44 h-44 flex items-center justify-center">
              {/* Outer Expanding Golden Ripple */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0.75, scale: 0.5 }}
                animate={{ opacity: 0, scale: 1.55 }}
                transition={{ duration: 1.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 rounded-full border border-[#E5BC4A]/65"
              />

              {/* Subtle Rotating Botanical Orbit Ring */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.65, rotate: 0 }}
                animate={{ opacity: 0.8, scale: 1, rotate: 120 }}
                transition={{ duration: 2.6, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-1 rounded-full border border-dashed border-[#E5BC4A]/55"
              />

              {/* 6 Moving Botanical Leaves Gently Orbiting Around Logo */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, rotate: -35 }}
                animate={{ opacity: 1, rotate: 45 }}
                transition={{ duration: 2.7, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                {orbitingLeaves.map((leaf, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.35 }}
                    animate={{
                      opacity: [0, 0.95, 0.85],
                      scale: [0.35, 1.12, 0.98],
                      rotate: leaf.sway,
                    }}
                    transition={{
                      duration: 2.0,
                      delay: leaf.delay,
                      ease: 'easeInOut',
                    }}
                    style={{
                      position: 'absolute',
                      top: leaf.top,
                      right: leaf.right,
                      bottom: leaf.bottom,
                      left: leaf.left,
                      transform: `translate(${leaf.tx}, ${leaf.ty})`,
                    }}
                    className={idx % 2 === 0 ? 'text-[#E5BC4A]' : 'text-[#86EFAC]'}
                  >
                    <Leaf className="w-4 h-4 fill-current/25" />
                  </motion.div>
                ))}
              </motion.div>

              {/* Soft Glowing Golden/Herbal Medallion Behind Actual Logo */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.55 }}
                animate={{
                  opacity: [0, 1, 0.92],
                  scale: [0.55, 1.08, 1],
                }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-5 rounded-full bg-gradient-to-br from-[#0D6239] via-[#04361E] to-[#021E10] border border-[#E5BC4A]/85 shadow-[0_0_52px_rgba(229,188,74,0.4),0_0_80px_rgba(74,222,128,0.22)]"
              />

              {/* Actual KARAR MATAB Logo Mark */}
              <motion.div
                initial={{ opacity: 0, scale: 0.35, y: 12 }}
                animate={{ opacity: 1, scale: [0.35, 1.1, 1], y: 0 }}
                transition={{ duration: 1.0, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10"
              >
                <KararLogoMark className="w-22 h-22 drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)]" />
              </motion.div>
            </div>

            {/* Brand Name Word-by-Word Reveal Beneath Logo */}
            <div className="mt-6 overflow-hidden">
              <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-wide leading-none flex items-center justify-center gap-3">
                <motion.span
                  initial={{ opacity: 0, y: 28, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.55, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-block text-white"
                >
                  {firstWord}
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, y: 28, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.55, delay: 0.72, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-block text-[#E5BC4A]"
                >
                  {restWords}
                </motion.span>
              </h1>
            </div>

            {/* Gold Hairline Wipe */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.96, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 h-[1.5px] w-60 origin-center rounded-full bg-gradient-to-r from-transparent via-[#E5BC4A] to-transparent"
            />

            {/* Premium Tagline Word-by-Word Below Brand Name */}
            <p className="mt-3.5 text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-[#D6E7DA] flex flex-wrap items-center justify-center gap-x-2">
              {taglineWords.map((word, idx) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: 1.15 + idx * 0.11,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block"
                >
                  {word}
                </motion.span>
              ))}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ============================================================================
   2. UNIQUE BOTANICAL LEVITATION & SPIRAL GLIDE ADD-TO-CART ANIMATION
   ============================================================================ */
export interface FlyingCartItem {
  id: string;
  productName: string;
  visual: VisualStyle;
  customImage?: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface FlyToCartOverlayProps {
  items: FlyingCartItem[];
  onComplete: (id: string) => void;
}

export function FlyToCartOverlay({ items, onComplete }: FlyToCartOverlayProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[95] overflow-hidden"
    >
      <AnimatePresence>
        {items.map((item) => {
          const dx = item.endX - item.startX;
          const liftY = Math.max(70, item.startY - 72);
          const swingX = item.startX + dx * 0.28 + (dx >= 0 ? -55 : 55);
          const swingY = Math.min(liftY, item.endY + (liftY - item.endY) * 0.65) - 70;
          const apexX = item.startX + dx * 0.68 + (dx >= 0 ? 32 : -32);
          const apexY = Math.max(24, item.endY + (liftY - item.endY) * 0.22);

          const burstLeaves = [
            { x: -42, y: -38, rot: -35 },
            { x: 42, y: -38, rot: 35 },
            { x: -46, y: 20, rot: -120 },
            { x: 46, y: 20, rot: 120 },
          ];

          return (
            <React.Fragment key={item.id}>
              {/* Stage 1: Botanical Burst Ring & Radiating Herbal Leaves at Card */}
              <motion.div
                initial={{
                  x: item.startX - 36,
                  y: item.startY - 36,
                  scale: 0.45,
                  opacity: 0.95,
                }}
                animate={{
                  scale: 2.25,
                  opacity: 0,
                }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="fixed top-0 left-0 w-[72px] h-[72px] rounded-full border-2 border-[#E5BC4A] bg-gradient-to-br from-[#16B753]/25 to-[#E5BC4A]/20"
              />

              {burstLeaves.map((leaf, idx) => (
                <motion.div
                  key={`${item.id}-leaf-${idx}`}
                  initial={{
                    x: item.startX - 8,
                    y: item.startY - 8,
                    scale: 0.4,
                    rotate: 0,
                    opacity: 0,
                  }}
                  animate={{
                    x: item.startX - 8 + leaf.x,
                    y: item.startY - 8 + leaf.y - 24,
                    scale: [0.4, 1.15, 0.6],
                    rotate: leaf.rot,
                    opacity: [0, 1, 0],
                  }}
                  transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
                  className={`fixed top-0 left-0 ${
                    idx % 2 === 0 ? 'text-[#16B753]' : 'text-[#E5BC4A]'
                  }`}
                >
                  <Leaf className="w-4 h-4 fill-current/40" />
                </motion.div>
              ))}

              {/* Stage 2: Luminous Gold & Herbal-Green Comet Trail Along Spiral Arc */}
              {[0, 1, 2, 3, 4, 5].map((trailIdx) => (
                <motion.div
                  key={`${item.id}-trail-${trailIdx}`}
                  initial={{
                    x: item.startX - 10,
                    y: item.startY - 10,
                    scale: 0.85 - trailIdx * 0.1,
                    opacity: 0,
                  }}
                  animate={{
                    x: [
                      item.startX - 10,
                      item.startX - 10,
                      swingX - 10,
                      apexX - 10,
                      item.endX - 10,
                    ],
                    y: [
                      item.startY - 10,
                      liftY - 10,
                      swingY - 10,
                      apexY - 10,
                      item.endY - 10,
                    ],
                    opacity: [0, 0.85, 0.7, 0.45, 0],
                    scale: [0.5, 1.15 - trailIdx * 0.12, 0.85, 0.45, 0.15],
                  }}
                  transition={{
                    duration: 0.92,
                    delay: 0.036 * (trailIdx + 1),
                    times: [0, 0.22, 0.52, 0.78, 1],
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`fixed top-0 left-0 w-5 h-5 rounded-full blur-[2px] ${
                    trailIdx % 2 === 0
                      ? 'bg-[#E5BC4A]/85 shadow-[0_0_14px_rgba(229,188,74,0.95)]'
                      : 'bg-[#16B753]/75 shadow-[0_0_14px_rgba(22,183,83,0.9)]'
                  }`}
                />
              ))}

              {/* Stage 3: Levitated Golden-Rimmed Product Capsule Banking Into Cart */}
              <motion.div
                initial={{
                  x: item.startX - 38,
                  y: item.startY - 38,
                  scale: 0.78,
                  rotate: 0,
                  opacity: 0.95,
                }}
                animate={{
                  x: [
                    item.startX - 38,
                    item.startX - 38,
                    swingX - 38,
                    apexX - 38,
                    item.endX - 38,
                  ],
                  y: [
                    item.startY - 38,
                    liftY - 38,
                    swingY - 38,
                    apexY - 38,
                    item.endY - 38,
                  ],
                  scale: [0.8, 1.24, 0.96, 0.56, 0.2],
                  rotate: [0, -10, 12, -8, 6],
                  opacity: [0.95, 1, 1, 0.9, 0.18],
                }}
                transition={{
                  duration: 0.94,
                  times: [0, 0.22, 0.52, 0.78, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                onAnimationComplete={() => onComplete(item.id)}
                className="fixed top-0 left-0 w-[76px] h-[76px] rounded-full bg-white border-[2.5px] border-[#E5BC4A] p-1.5 shadow-[0_14px_32px_rgba(11,70,36,0.42),0_0_24px_rgba(229,188,74,0.68)] flex items-center justify-center overflow-hidden"
              >
                <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center bg-[#FAF8F4]">
                  <ProductVisual
                    visual={item.visual}
                    customImage={item.customImage}
                    label={item.productName}
                    className="w-full h-full"
                  />
                </div>
                <span className="absolute -top-0.5 -right-0.5 text-[#E5BC4A]">
                  <Sparkles className="w-3.5 h-3.5 drop-shadow" />
                </span>
              </motion.div>
            </React.Fragment>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
