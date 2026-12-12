import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, ShoppingCart, X, Plus, ArrowRight, PackageX, Heart, Package, ShieldCheck, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { KararLogoMark, ProductVisual } from './ApothecaryArt';
import { AnimatedBindingBox, AnimatedWordText } from './StoreAnimations';
import { AnimationBinding, Product, formatPKR, searchProducts } from '../data/catalog';

export type PageRoute =
  | 'home'
  | 'remedies'
  | 'herbs'
  | 'baskets'
  | 'deals'
  | 'consult'
  | 'blog'
  | 'product'
  | 'about'
  | 'wishlist'
  | 'checkout'
  | 'orders'
  | 'admin';

interface HeaderProps {
  products: Product[];
  brandName?: string;
  announcementText?: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty?: number) => void;
  cartCount: number;
  cartPulseKey?: number;
  wishlistCount: number;
  ordersCount: number;
  onOpenCart: () => void;
  onOpenWhatsAppOrder: () => void;
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  introReady?: boolean;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  animationBindings?: AnimationBinding[];
}

export function Header({
  products,
  brandName = 'Karar Matab',
  announcementText = 'Free Delivery Over Rs. 2000 | 100% Pure Unani Herbal Care',
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onSelectProduct,
  onAddToCart,
  cartCount,
  cartPulseKey = 0,
  wishlistCount,
  ordersCount,
  onOpenCart,
  onOpenWhatsAppOrder,
  currentPage,
  onNavigate,
  introReady = true,
  isDarkMode,
  onToggleDarkMode,
  animationBindings = [],
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [aiVoiceEnabled, setAiVoiceEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('karar_matab_ai_voice_v1');
      if (saved !== null) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return true;
  });
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [aiAnnouncement, setAiAnnouncement] = useState<{
    query: string;
    text: string;
    available: boolean;
  } | null>(null);

  const searchBoxRef = useRef<HTMLDivElement>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeBufferSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastSpokenQueryRef = useRef<string>('');
  const debounceTimerRef = useRef<number | null>(null);
  const speechDelayTimerRef = useRef<number | null>(null);
  const speechWatchdogRef = useRef<number | null>(null);
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const geminiVoiceAvailableRef = useRef<boolean | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem('karar_matab_ai_voice_v1', JSON.stringify(aiVoiceEnabled));
    } catch {
      // ignore
    }
  }, [aiVoiceEnabled]);

  // Pre-check server Gemini TTS availability once on mount
  useEffect(() => {
    let active = true;
    fetch('/api/ai/search-voice/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.ttsEnabled === 'boolean') {
          geminiVoiceAvailableRef.current = data.ttsEnabled;
        }
      })
      .catch(() => {
        if (active) geminiVoiceAvailableRef.current = false;
      });
    return () => {
      active = false;
    };
  }, []);

  // Preload browser speech voices
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const syncVoices = () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list.length > 0) voicesRef.current = list;
      } catch {
        // ignore
      }
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, []);

  const unlockAudioEngine = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        if (!audioContextRef.current) {
          audioContextRef.current = new AudioCtx();
        }
        if (audioContextRef.current.state === 'suspended') {
          audioContextRef.current.resume().catch(() => {});
        }
      }
      if ('speechSynthesis' in window) {
        const list = window.speechSynthesis.getVoices();
        if (list.length > 0) voicesRef.current = list;
      }
    } catch {
      // ignore
    }
  }, []);

  const playSoftVoiceChime = useCallback(() => {
    try {
      const ctx = audioContextRef.current;
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    } catch {
      // ignore
    }
  }, []);

  const playBase64AudioViaContext = useCallback(async (base64: string): Promise<boolean> => {
    try {
      const ctx = audioContextRef.current;
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const binaryStr = window.atob(base64);
      const len = binaryStr.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      const audioBuffer = await ctx.decodeAudioData(bytes.buffer.slice(0));
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      activeBufferSourceRef.current = source;
      source.onended = () => {
        if (activeBufferSourceRef.current === source) {
          activeBufferSourceRef.current = null;
        }
        setAiSpeaking(false);
      };
      setAiSpeaking(true);
      source.start(0);
      return true;
    } catch {
      return false;
    }
  }, []);

  const navItems: {
    key: PageRoute;
    label: string;
    tag?: string;
    highlight?: boolean;
  }[] = [
    { key: 'remedies', label: 'Herbal Remedies', tag: '(40%)' },
    { key: 'herbs', label: 'Jari Bootiyan', tag: '(NEW)' },
    { key: 'baskets', label: 'Custom Baskets', tag: '(BUILD YOURS)', highlight: true },
    { key: 'deals', label: 'Combo Deals', tag: '(SAVE 30%)' },
    { key: 'consult', label: 'Hakeem Consult', tag: '(FREE)' },
    { key: 'blog', label: 'Blog' },
  ];

  const trimmedQuery = searchQuery.trim();
  const matchedProducts = useMemo(
    () => (trimmedQuery ? searchProducts(products, trimmedQuery) : []),
    [products, trimmedQuery]
  );

  const stopAiSpeech = useCallback(() => {
    if (speechDelayTimerRef.current) {
      window.clearTimeout(speechDelayTimerRef.current);
      speechDelayTimerRef.current = null;
    }
    if (speechWatchdogRef.current) {
      window.clearTimeout(speechWatchdogRef.current);
      speechWatchdogRef.current = null;
    }
    if (activeBufferSourceRef.current) {
      try {
        activeBufferSourceRef.current.stop();
        activeBufferSourceRef.current.disconnect();
      } catch {
        // ignore
      }
      activeBufferSourceRef.current = null;
    }
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
        activeAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // ignore
      }
    }
    speechUtteranceRef.current = null;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setAiSpeaking(false);
  }, []);

  const speakWithBrowserSpeech = useCallback(
    (textToSpeak: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        playSoftVoiceChime();
        setAiSpeaking(false);
        return;
      }

      if (speechDelayTimerRef.current) {
        window.clearTimeout(speechDelayTimerRef.current);
        speechDelayTimerRef.current = null;
      }
      if (speechWatchdogRef.current) {
        window.clearTimeout(speechWatchdogRef.current);
        speechWatchdogRef.current = null;
      }

      const startSpeaking = () => {
        try {
          window.speechSynthesis.resume();
          const utterance = new SpeechSynthesisUtterance(textToSpeak);
          speechUtteranceRef.current = utterance;

          const liveVoices = window.speechSynthesis.getVoices();
          const voices = liveVoices.length > 0 ? liveVoices : voicesRef.current;
          const femalePattern =
            /(female|woman|zira|hazel|susan|libby|sonia|aria|jenny|michelle|samantha|victoria|karen|moira|tessa|fiona|veena|lekha|sangeeta|heera|neerja|swara|aditi|raveena|ananya|google uk english female|google us english)/i;
          const malePattern =
            /(\bmale\b|david|mark|george|daniel|alex|rishi|prabhat|ryan|guy|fred|oliver|arthur|thomas|james)/i;

          const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
          const preferredVoice =
            englishVoices.find((v) => femalePattern.test(v.name) && !malePattern.test(v.name)) ||
            voices.find((v) => femalePattern.test(v.name) && !malePattern.test(v.name)) ||
            englishVoices.find((v) => /en-(pk|in|gb|us)/i.test(v.lang) && !malePattern.test(v.name)) ||
            englishVoices.find((v) => !malePattern.test(v.name)) ||
            englishVoices[0] ||
            voices[0];

          if (preferredVoice) {
            utterance.voice = preferredVoice;
            utterance.lang = preferredVoice.lang;
          } else {
            utterance.lang = 'en-US';
          }

          utterance.volume = 1;
          utterance.rate = 0.96;
          utterance.pitch = 1.12;

          let started = false;
          utterance.onstart = () => {
            started = true;
            setAiSpeaking(true);
          };
          utterance.onend = () => {
            speechUtteranceRef.current = null;
            if (speechWatchdogRef.current) {
              window.clearTimeout(speechWatchdogRef.current);
              speechWatchdogRef.current = null;
            }
            setAiSpeaking(false);
          };
          utterance.onerror = () => {
            speechUtteranceRef.current = null;
            if (speechWatchdogRef.current) {
              window.clearTimeout(speechWatchdogRef.current);
              speechWatchdogRef.current = null;
            }
            playSoftVoiceChime();
            setAiSpeaking(false);
          };

          setAiSpeaking(true);
          window.speechSynthesis.speak(utterance);

          speechWatchdogRef.current = window.setTimeout(() => {
            if (!started) {
              playSoftVoiceChime();
            }
            if (!window.speechSynthesis.speaking) {
              setAiSpeaking(false);
            }
          }, 5500);
        } catch {
          playSoftVoiceChime();
          setAiSpeaking(false);
        }
      };

      try {
        const wasBusy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
        if (wasBusy) {
          window.speechSynthesis.cancel();
          speechDelayTimerRef.current = window.setTimeout(startSpeaking, 55);
        } else {
          startSpeaking();
        }
      } catch {
        startSpeaking();
      }
    },
    [playSoftVoiceChime]
  );

  const speakQueryWithAI = useCallback(
    async (queryText: string, matches: Product[], forceSpeak = false) => {
      const clean = queryText.trim();
      if (!clean) {
        setAiAnnouncement(null);
        stopAiSpeech();
        return;
      }

      const isAvail = matches.length > 0;
      const defaultSpokenText = isAvail
        ? `Searching for ${clean}. Available on Karar Matab.`
        : `Searching for ${clean}. Not available right now.`;

      setAiAnnouncement({
        query: clean,
        text: defaultSpokenText,
        available: isAvail,
      });

      if (!aiVoiceEnabled && !forceSpeak) return;
      if (!forceSpeak && lastSpokenQueryRef.current.toLowerCase() === clean.toLowerCase()) {
        return;
      }

      lastSpokenQueryRef.current = clean;
      unlockAudioEngine();

      if (activeBufferSourceRef.current) {
        try {
          activeBufferSourceRef.current.stop();
          activeBufferSourceRef.current.disconnect();
        } catch {
          // ignore
        }
        activeBufferSourceRef.current = null;
      }
      if (activeAudioRef.current) {
        try {
          activeAudioRef.current.pause();
          activeAudioRef.current.currentTime = 0;
        } catch {
          // ignore
        }
        activeAudioRef.current = null;
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }

      // Speak synchronously inside user gesture when Gemini TTS isn't configured
      if (geminiVoiceAvailableRef.current !== true) {
        speakWithBrowserSpeech(defaultSpokenText);
        return;
      }

      setAiSpeaking(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;
      const fetchTimeout = window.setTimeout(() => controller.abort(), 6500);

      try {
        const res = await fetch('/api/ai/search-voice', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: clean,
            available: isAvail,
            matchedNames: matches.slice(0, 3).map((m) => m.name),
          }),
          signal: controller.signal,
        });

        window.clearTimeout(fetchTimeout);
        if (controller.signal.aborted) return;

        if (res.ok) {
          const data = await res.json();
          const finalSpokenText =
            typeof data?.spokenText === 'string' && data.spokenText.trim()
              ? data.spokenText.trim()
              : defaultSpokenText;

          setAiAnnouncement({
            query: clean,
            text: finalSpokenText,
            available: isAvail,
          });

          if (data?.audioBase64) {
            const playedViaCtx = await playBase64AudioViaContext(data.audioBase64);
            if (playedViaCtx) return;

            const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
            audio.volume = 1;
            activeAudioRef.current = audio;
            audio.onended = () => setAiSpeaking(false);
            audio.onerror = () => speakWithBrowserSpeech(finalSpokenText);
            try {
              await audio.play();
              return;
            } catch {
              speakWithBrowserSpeech(finalSpokenText);
              return;
            }
          }

          speakWithBrowserSpeech(finalSpokenText);
          return;
        }

        speakWithBrowserSpeech(defaultSpokenText);
      } catch {
        window.clearTimeout(fetchTimeout);
        speakWithBrowserSpeech(defaultSpokenText);
      }
    },
    [aiVoiceEnabled, playBase64AudioViaContext, speakWithBrowserSpeech, stopAiSpeech, unlockAudioEngine]
  );

  // Automatically speak "Searching for <query>" shortly after typing
  useEffect(() => {
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    if (!trimmedQuery) {
      lastSpokenQueryRef.current = '';
      setAiAnnouncement(null);
      stopAiSpeech();
      return;
    }

    if (trimmedQuery.length < 2) return;

    debounceTimerRef.current = window.setTimeout(() => {
      speakQueryWithAI(trimmedQuery, matchedProducts, false);
    }, 450);

    return () => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [trimmedQuery, matchedProducts, speakQueryWithAI, stopAiSpeech]);

  useEffect(() => {
    return () => stopAiSpeech();
  }, [stopAiSpeech]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const showDropdown = dropdownOpen && trimmedQuery.length > 0;

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {/* Top Announcement Bar */}
      <div className="bg-[#0B5229] text-white text-xs font-semibold py-1.5 px-4 tracking-wide">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <span className="hidden sm:inline text-[#D6E7DA] font-medium">
            Cash on Delivery Nationwide
          </span>
          <span className="mx-auto text-center truncate">
            {announcementText}
          </span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="hidden sm:inline-flex items-center gap-1 text-[#E5BC4A] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Package className="w-3.5 h-3.5" />
              <span>Track Order{ordersCount > 0 ? ` (${ordersCount})` : ''}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#063A1D] hover:bg-[#E5BC4A] text-[#E5BC4A] hover:text-[#112A1C] border border-[#E5BC4A]/55 text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main White Header Row */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-4 md:gap-7">
        {/* Stacked Karar / Matab Brand Lockup */}
        <button
          type="button"
          onClick={() => {
            onSearchChange('');
            setDropdownOpen(false);
            onNavigate('home');
          }}
          className="group flex items-center gap-2 text-left shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#164229] rounded-lg cursor-pointer"
        >
          <AnimatedBindingBox
            targetId="logo"
            bindings={animationBindings}
            defaultGlow
            className="rounded-full"
          >
            <motion.div
              initial={{ scale: 0.75, opacity: 0, rotate: -10 }}
              animate={introReady ? { scale: 1, opacity: 1, rotate: 0 } : { scale: 0.75, opacity: 0 }}
              whileHover={{ rotate: [0, -8, 6, 0], scale: 1.07 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="relative p-1 rounded-full"
            >
              <KararLogoMark className="w-10 h-10 shrink-0" />
            </motion.div>
          </AnimatedBindingBox>
          <AnimatedWordText
            as="span"
            text={`${brandName.split(' ').slice(0, 1).join(' ') || 'Karar'}\n${brandName.split(' ').slice(1).join(' ') || 'Matab'}`}
            ready={introReady}
            delay={0.08}
            stagger={0.024}
            splitBy="letter"
            targetId="brand-name"
            bindings={animationBindings}
            className="text-[19px] sm:text-[21px] font-semibold text-[#112B1B] leading-[1.04] tracking-tight"
          />
        </button>

        {/* Wide Search Bar with AI Voice Announcement & Live Availability Dropdown */}
        <div
          ref={searchBoxRef}
          className="order-3 md:order-2 w-full md:flex-1 md:max-w-lg relative"
        >
          <AnimatedBindingBox targetId="search-bar" bindings={animationBindings} className="rounded-full">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setDropdownOpen(false);
                if (trimmedQuery) {
                  if (debounceTimerRef.current) {
                    window.clearTimeout(debounceTimerRef.current);
                    debounceTimerRef.current = null;
                  }
                  speakQueryWithAI(trimmedQuery, matchedProducts, true);
                }
                onSearchSubmit();
              }}
              className="relative group p-[2.5px] rounded-full bg-gradient-to-r from-[#0B5229] via-[#E5BC4A] to-[#16B753] animate-border-beam shadow-md"
            >
            <span
              aria-hidden="true"
              className={`absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-transform ${
                aiSpeaking ? 'scale-110 text-[#16B753]' : 'text-[#0B5229]'
              }`}
            >
              <Sparkles className={`w-4 h-4 ${aiSpeaking ? 'animate-pulse text-[#E5BC4A]' : ''}`} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onFocus={() => {
                unlockAudioEngine();
                setDropdownOpen(true);
              }}
              onChange={(e) => {
                unlockAudioEngine();
                onSearchChange(e.target.value);
                setDropdownOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setDropdownOpen(false);
                }
              }}
              placeholder="AI Search remedies, herbs, or any item..."
              aria-label="Search Unani products with AI voice"
              className="w-full pl-10 pr-24 py-2 text-sm bg-white/95 backdrop-blur-md rounded-full text-[#15241B] placeholder:text-[#7E8B81] focus:outline-none focus:ring-2 focus:ring-[#0B5229] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  setDropdownOpen(false);
                  stopAiSpeech();
                }}
                aria-label="Clear search"
                className="absolute right-[72px] top-1/2 -translate-y-1/2 text-[#5D6D62] hover:text-[#15241B] p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const next = !aiVoiceEnabled;
                setAiVoiceEnabled(next);
                if (!next) {
                  stopAiSpeech();
                } else if (trimmedQuery) {
                  speakQueryWithAI(trimmedQuery, matchedProducts, true);
                }
              }}
              aria-label={aiVoiceEnabled ? 'AI Voice On (click to mute)' : 'AI Voice Muted (click to enable)'}
              title={aiVoiceEnabled ? 'AI Search Voice On' : 'AI Search Voice Off'}
              className={`absolute right-10 top-1/2 -translate-y-1/2 p-1.5 rounded-full transition-all cursor-pointer ${
                aiSpeaking
                  ? 'bg-[#E5F2E8] text-[#0B5229] ring-2 ring-[#E5BC4A]/80 animate-pulse'
                  : aiVoiceEnabled
                    ? 'text-[#0B5229] hover:bg-[#EDF5EF]'
                    : 'text-[#8C968F] hover:bg-[#F3F5F3]'
              }`}
            >
              {aiVoiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#0B5229] hover:text-[#126B38] p-1 cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
          </AnimatedBindingBox>

          {showDropdown && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#DCE2DA] rounded-xl shadow-xl z-50 overflow-hidden">
              {/* AI Voice Announcement Bar */}
              <div className="px-3.5 py-2 bg-gradient-to-r from-[#0B5229]/10 via-[#E5BC4A]/15 to-[#16B753]/10 border-b border-[#DCE5DC] flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                      aiSpeaking
                        ? 'bg-[#0B5229] text-[#E5BC4A] animate-pulse'
                        : 'bg-[#E5F2E8] text-[#0B5229]'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                  </span>
                  <span className="text-[#14271C] truncate">
                    <strong className="text-[#0B5229]">AI Voice:</strong>{' '}
                    &ldquo;{aiAnnouncement?.query === trimmedQuery
                      ? aiAnnouncement.text
                      : matchedProducts.length > 0
                        ? `Searching for ${trimmedQuery}. Available on Karar Matab.`
                        : `Searching for ${trimmedQuery}. Not available right now.`}&rdquo;
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (debounceTimerRef.current) {
                      window.clearTimeout(debounceTimerRef.current);
                      debounceTimerRef.current = null;
                    }
                    speakQueryWithAI(trimmedQuery, matchedProducts, true);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-[#CED9CF] hover:border-[#0B5229] text-[#0B5229] text-[11px] font-bold shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-3 h-3" />
                  {aiSpeaking ? 'Speaking...' : 'Speak'}
                </button>
              </div>

              {matchedProducts.length > 0 ? (
                <>
                  <div className="px-3.5 py-2 bg-[#F5F8F5] border-b border-[#E7ECE8] flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0B5229]">
                      Available ({matchedProducts.length}{' '}
                      {matchedProducts.length === 1 ? 'item' : 'items'} found)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onSearchSubmit();
                      }}
                      className="inline-flex items-center gap-1 font-bold text-[#0B5229] hover:underline cursor-pointer"
                    >
                      View all results <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-[#F0F2EF]">
                    {matchedProducts.slice(0, 6).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[#F7FAF7] transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setDropdownOpen(false);
                            onSelectProduct(item);
                          }}
                          className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="w-11 h-11 rounded-lg bg-[#F7F7F5] border border-[#EAEAE5] overflow-hidden shrink-0">
                            <ProductVisual
                              visual={item.visual}
                              customImage={item.customImage}
                              label={item.name}
                              className="w-full h-full"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs sm:text-sm font-bold text-[#15241B] truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] text-[#5B6B60] flex items-center gap-1.5 truncate">
                              <span className="text-[#0B6633] font-semibold">Available</span>
                              <span>&middot;</span>
                              <span>{item.packSize}</span>
                            </div>
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-[#113A24] tabular-nums shrink-0">
                            {formatPKR(item.price)}
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onAddToCart(item, 1)}
                          aria-label={`Add ${item.name} to cart`}
                          className="px-2.5 py-1.5 rounded-md bg-[#0B4624] hover:bg-[#125A31] text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Add
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="px-4 py-6 text-center">
                  <div className="w-10 h-10 rounded-full bg-[#FDF0EE] text-[#C93B2B] mx-auto flex items-center justify-center mb-2">
                    <PackageX className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-bold text-[#15241B]">Not Available</div>
                  <p className="text-xs text-[#5E6D62] mt-1">
                    No herbal product found for &ldquo;{trimmedQuery}&rdquo;. This item is not available right now.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onSearchChange('');
                      setDropdownOpen(false);
                      onNavigate('remedies');
                    }}
                    className="mt-3 px-4 py-1.5 rounded-md bg-[#0B4624] hover:bg-[#125A31] text-white text-xs font-semibold cursor-pointer"
                  >
                    Browse Available Remedies
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Wishlist, Cart, Theme Toggle & Bright Emerald Order on WhatsApp Button */}
        <div className="order-2 md:order-3 flex items-center gap-2 sm:gap-3 shrink-0">
          <motion.button
            type="button"
            onClick={onToggleDarkMode}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            aria-label={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className={`relative w-[66px] h-[32px] rounded-full cursor-pointer overflow-hidden transition-all duration-500 flex items-center shrink-0 ${
              isDarkMode
                ? 'bg-[#050811] border border-[#8CB4FF]/65 shadow-[0_0_16px_rgba(120,170,255,0.55)]'
                : 'bg-gradient-to-r from-[#FFF9E8] via-[#F7E6B7] to-[#EED492] border border-[#DFBD69]/85 shadow-[0_0_14px_rgba(229,188,74,0.45)]'
            }`}
          >
            {/* Dark Mode Celestial Moon Pill Image */}
            <motion.div
              initial={false}
              animate={{
                opacity: isDarkMode ? 1 : 0,
                scale: isDarkMode ? 1 : 0.9,
              }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 pointer-events-none"
            >
              <img
                src="/assets/aistudio/image_36b30eb7.png"
                alt="Dark Mode Moon"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-[1.85]"
                style={{ objectPosition: '47% 45%' }}
              />
            </motion.div>

            {/* Light Mode Sunlit Celestial Sphere Knob */}
            <motion.div
              initial={false}
              animate={{
                opacity: isDarkMode ? 0 : 1,
                x: isDarkMode ? 34 : 3,
                rotate: isDarkMode ? 180 : 0,
                scale: isDarkMode ? 0.65 : 1,
              }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-[26px] h-[26px] rounded-full overflow-hidden shadow-[0_0_10px_rgba(229,188,74,0.75)] border border-white/80 pointer-events-none"
            >
              <img
                src="/assets/aistudio/image_a94209bc.png"
                alt="Light Mode Celestial Sphere"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-full scale-[1.15]"
              />
            </motion.div>
          </motion.button>

          <button
            type="button"
            onClick={() => onNavigate('wishlist')}
            aria-label={`Open saved wishlist with ${wishlistCount} items`}
            title="Saved Wishlist"
            className={`relative p-1.5 rounded-md transition-colors cursor-pointer ${
              currentPage === 'wishlist'
                ? 'bg-[#EDF5EF] text-[#0B4624]'
                : 'text-[#142D1E] hover:bg-[#F3F6F3]'
            }`}
          >
            <Heart className={`w-5 h-5 stroke-[1.85] ${wishlistCount > 0 ? 'fill-[#C94A33] text-[#C94A33]' : ''}`} />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#C94A33] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>

          <motion.button
            id="header-cart-target"
            type="button"
            onClick={onOpenCart}
            key={cartPulseKey > 0 ? `cart-btn-${cartPulseKey}` : 'cart-btn-idle'}
            initial={cartPulseKey > 0 ? { scale: 1 } : false}
            animate={
              cartPulseKey > 0
                ? { scale: [1, 1.32, 0.88, 1.12, 1], rotate: [0, -14, 10, -5, 0] }
                : undefined
            }
            transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
            aria-label={`Open shopping cart with ${cartCount} items`}
            className="relative p-1.5 text-[#142D1E] hover:bg-[#F3F6F3] rounded-md transition-colors cursor-pointer"
          >
            <AnimatePresence>
              {cartPulseKey > 0 && (
                <>
                  <motion.span
                    key={`ripple-gold-${cartPulseKey}`}
                    aria-hidden="true"
                    initial={{ scale: 0.5, opacity: 0.95 }}
                    animate={{ scale: 2.4, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#E5BC4A] bg-[#E5BC4A]/20"
                  />
                  <motion.span
                    key={`ripple-green-${cartPulseKey}`}
                    aria-hidden="true"
                    initial={{ scale: 0.6, opacity: 0.8 }}
                    animate={{ scale: 2.9, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.72, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute inset-0 rounded-full border border-[#16B753]"
                  />
                  <motion.span
                    key={`plus-one-${cartPulseKey}`}
                    aria-hidden="true"
                    initial={{ y: 2, opacity: 1, scale: 0.65 }}
                    animate={{ y: -26, opacity: 0, scale: 1.1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-[#E5BC4A] text-[#0B4624] text-[10px] font-extrabold shadow-sm whitespace-nowrap"
                  >
                    +1
                  </motion.span>
                </>
              )}
            </AnimatePresence>
            <ShoppingCart className="w-6 h-6 stroke-[1.75]" />
            <motion.span
              key={`badge-shell-${cartPulseKey}`}
              initial={cartPulseKey > 0 ? { scale: 0.75 } : false}
              animate={cartPulseKey > 0 ? { scale: [0.85, 1.3, 0.92, 1] } : { scale: 1 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -top-1 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0E4423] text-white text-[10px] font-bold flex items-center justify-center tabular-nums overflow-hidden"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={cartCount}
                  initial={{ y: 8, opacity: 0, scale: 0.75 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -8, opacity: 0, scale: 0.75 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-block"
                >
                  {cartCount}
                </motion.span>
              </AnimatePresence>
            </motion.span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenWhatsAppOrder}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            className="group relative overflow-hidden px-4 py-2 rounded-md bg-[#16B753] hover:bg-[#129A45] text-white text-xs sm:text-[13px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[130%] -skew-x-20 bg-gradient-to-r from-transparent via-white/30 to-transparent group-hover:translate-x-[260%] transition-transform duration-600"
            />
            <span className="relative z-10">Order on WhatsApp</span>
          </motion.button>
        </div>
      </div>

      {/* Sub-Navbar with thin gold bottom border matching image_81fbb711.png */}
      <AnimatedBindingBox targetId="navbar" bindings={animationBindings}>
        <nav
          aria-label="Primary pages"
          className="bg-[#054224] border-b border-[#C6A246]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-stretch justify-start md:justify-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const isActive = currentPage === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onNavigate(item.key)}
                  className={`relative px-3.5 py-2 text-xs sm:text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ${
                    item.highlight
                      ? isActive
                        ? 'bg-[#ECC864] text-[#112A1C]'
                        : 'bg-[#E5BC4A] text-[#112A1C] hover:bg-[#ECC864]'
                      : isActive
                        ? 'bg-[#0C5A32] text-white'
                        : 'text-white hover:bg-[#0A522D]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.tag && (
                    <span
                      className={`text-[11px] font-bold ${
                        item.highlight ? 'text-[#182E1B]' : 'text-[#E5BC4A]'
                      }`}
                    >
                      {item.tag}
                    </span>
                  )}
                  {isActive && !item.highlight && (
                    <motion.span
                      layoutId="header-nav-underline"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute bottom-0 inset-x-1 h-[2px] rounded-full bg-[#E5BC4A]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </AnimatedBindingBox>
    </header>
  );
}
