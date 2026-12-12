import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Coins,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Leaf,
  Link2,
  List,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Package,
  Palette,
  Phone,
  Play,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sliders,
  Sparkles,
  Stethoscope,
  Trash2,
  Truck,
  User,
  Users,
  Video,
  Wand2,
  X,
} from 'lucide-react';
import type {
  AnimationBinding,
  AnimationPresetId,
  AnimationScope,
  AnimationSpeed,
  BlogArticle,
  CategoryId,
  ConsultationRecord,
  CustomBasketPreset,
  HeroSlide,
  NewsletterSubscriber,
  OrderRecord,
  Product,
  RoomLayoutTheme,
  StoreRoom,
  StoreSettings,
  StoreVideo,
  StorefrontData,
  VisualStyle,
} from '../data/catalog';
import {
  ANIMATION_PRESET_OPTIONS,
  ANIMATION_TARGET_OPTIONS,
  formatPKR,
  getDefaultTrackingLocation,
  getOrderPaymentStatus,
  getPaymentMethodLabel,
} from '../data/catalog';
import { KararLogoMark, ProductVisual, StarburstBadge } from './ApothecaryArt';
import {
  AnimatedBindingBox,
  AnimatedWordText,
  VideoPlayerFrame,
  resolveAnimationFromLink,
} from './StoreAnimations';
import { downloadOrderReceipt } from './OrderTrackingReceipt';

const VISUAL_OPTIONS: { value: VisualStyle; label: string }[] = [
  { value: 'qurs', label: 'Qurs Bottle' },
  { value: 'majoon', label: 'Majoon Jar' },
  { value: 'jawarish', label: 'Jawarish Jar' },
  { value: 'oil', label: 'Roghani Pain Oil' },
  { value: 'tonic', label: 'Herbal Tonic Bottle' },
  { value: 'husk', label: 'Ispaghul Husk Scoop' },
  { value: 'pouch-dark', label: 'Kalonji Dark Pouch' },
  { value: 'pouch-sage', label: 'Organic Unani Pouch' },
  { value: 'pouch-kraft', label: 'Ashwagandha Kraft Pouch' },
  { value: 'pouch-ochre', label: 'Raw Herbs Pouch' },
  { value: 'shilajit', label: 'Shilajit Gold Resin' },
  { value: 'basket-gut', label: 'Gut Care Basket' },
  { value: 'basket-immunity', label: 'Immunity Basket' },
  { value: 'basket-vitality', label: 'Vitality Basket' },
];

const CATEGORY_OPTIONS: { value: Exclude<CategoryId, 'all'>; label: string }[] = [
  { value: 'piles-gut', label: 'Piles & Gut Care' },
  { value: 'joint-pain', label: 'Joint & Pain Relief' },
  { value: 'mens-vitality', label: "Men's Vitality" },
  { value: 'immunity-stamina', label: 'Immunity & Stamina' },
  { value: 'raw-herbs', label: 'Pure Raw Herbs' },
  { value: 'herbal-oils', label: 'Herbal Oils' },
];

const ORDER_STATUSES: OrderRecord['status'][] = [
  'Order Placed',
  'Hakeem Verified & Packed',
  'Dispatched via Courier',
  'Delivered',
];

function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

function downloadCsv(filename: string, rows: (string | number | undefined)[][]) {
  const escapeCell = (cell: string | number | undefined) => {
    const text = String(cell ?? '').replace(/"/g, '""');
    return `"${text}"`;
  };
  const csv = rows.map((row) => row.map(escapeCell).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function BotanicalLeafBackdrop({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 180"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M220 12C172 28 138 66 126 118C178 106 212 66 220 12Z"
        fill="url(#leafGradA)"
      />
      <path
        d="M214 18C184 54 156 86 130 114"
        stroke="#4ADE80"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M150 6C116 32 98 70 100 114C138 96 156 54 150 6Z"
        fill="url(#leafGradB)"
      />
      <path
        d="M234 78C190 84 158 106 144 148C188 144 222 118 234 78Z"
        fill="url(#leafGradB)"
      />
      <defs>
        <linearGradient id="leafGradA" x1="220" y1="12" x2="126" y2="118" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4ADE80" stopOpacity="0.32" />
          <stop offset="1" stopColor="#0D3B1F" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id="leafGradB" x1="180" y1="10" x2="110" y2="140" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22C55E" stopOpacity="0.24" />
          <stop offset="1" stopColor="#092615" stopOpacity="0.04" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function MiniSparkline({
  values,
  strokeColor,
  gradientId,
}: {
  values: number[];
  strokeColor: string;
  gradientId: string;
}) {
  const safeVals = values.length >= 2 ? values : [2, 4, 3, 6, 5, 8];
  const min = Math.min(...safeVals);
  const max = Math.max(...safeVals);
  const span = Math.max(1, max - min);
  const pts = safeVals.map((v, i) => {
    const x = (i / Math.max(1, safeVals.length - 1)) * 96 + 2;
    const y = 34 - ((v - min) / span) * 24;
    return [x, y] as const;
  });
  const linePath = pts
    .map(([x, y], i) => (i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`))
    .join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1][0]} 40 L ${pts[0][0]} 40 Z`;

  return (
    <svg viewBox="0 0 100 42" className="w-24 h-10 shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.4" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function getOrderStatusStyle(status: OrderRecord['status']): string {
  switch (status) {
    case 'Delivered':
      return 'bg-[#124B29] text-[#5EEAD4] border-[#227645]';
    case 'Dispatched via Courier':
      return 'bg-[#123557] text-[#7DD3FC] border-[#215B91]';
    case 'Hakeem Verified & Packed':
      return 'bg-[#2C1A4D] text-[#D8B4FE] border-[#51318C]';
    default:
      return 'bg-[#422B0D] text-[#FCD34D] border-[#785119]';
  }
}

/* ============================================================================
   1. ADMIN LOGIN PORTAL (MATCHING DEEP EMERALD & GOLD BOTANICAL DESIGN)
   ============================================================================ */
interface AdminGateScreenProps {
  requiresSetup: boolean;
  strictPrivateStorefront: boolean;
  brandName: string;
  onAuthenticated: (token: string, username?: string) => void;
  onEnterPublicStorefront: () => void;
}

export function AdminGateScreen({
  requiresSetup,
  strictPrivateStorefront,
  brandName,
  onAuthenticated,
  onEnterPublicStorefront,
}: AdminGateScreenProps) {
  const [username, setUsername] = useState<string>(() => {
    try {
      return window.localStorage.getItem('karar_matab_admin_user') || '';
    } catch {
      return '';
    }
  });
  const [rememberMe, setRememberMe] = useState<boolean>(() => {
    try {
      return Boolean(window.localStorage.getItem('karar_matab_admin_user'));
    } catch {
      return true;
    }
  });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotNote, setShowForgotNote] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loginAnimPhase, setLoginAnimPhase] = useState<'idle' | 'verifying' | 'unlocked' | 'error'>('idle');

  const brandFirstWord = brandName.split(' ').slice(0, 1).join(' ') || 'Karar';
  const brandRestWords = brandName.split(' ').slice(1).join(' ') || 'Matab';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (requiresSetup && password.trim().length < 4) {
      setError('Password must be at least 4 characters long.');
      setLoginAnimPhase('error');
      window.setTimeout(() => setLoginAnimPhase('idle'), 500);
      return;
    }

    if (requiresSetup && password !== confirmPassword) {
      setError('Passwords do not match.');
      setLoginAnimPhase('error');
      window.setTimeout(() => setLoginAnimPhase('idle'), 500);
      return;
    }

    setSubmitting(true);
    setLoginAnimPhase('verifying');
    try {
      const endpoint = requiresSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Incorrect admin credentials.');
        setLoginAnimPhase('error');
        setSubmitting(false);
        window.setTimeout(() => setLoginAnimPhase('idle'), 520);
        return;
      }

      const cleanUser = username.trim() || 'Administrator';
      try {
        if (rememberMe && username.trim()) {
          window.localStorage.setItem('karar_matab_admin_user', username.trim());
        } else {
          window.localStorage.removeItem('karar_matab_admin_user');
        }
      } catch {
        // ignore storage errors
      }

      setLoginAnimPhase('unlocked');
      window.setTimeout(() => {
        setPassword('');
        setConfirmPassword('');
        setSubmitting(false);
        onAuthenticated(data.token, cleanUser);
      }, 680);
    } catch {
      setError('Unable to reach server. Please try again.');
      setLoginAnimPhase('error');
      setSubmitting(false);
      window.setTimeout(() => setLoginAnimPhase('idle'), 520);
    }
  };

  return (
    <div className="min-h-screen bg-[#04190C] text-[#EEF5EF] relative overflow-hidden flex items-center justify-center p-4 sm:p-8 lg:p-10">
      {/* Diagonal Deep Forest Emerald Lighting Beams */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 15% 20%, rgba(24,132,68,0.34), transparent 62%), radial-gradient(ellipse 55% 60% at 80% 78%, rgba(16,96,48,0.28), transparent 65%), linear-gradient(125deg, #03150A 0%, #072915 48%, #04170C 100%)',
        }}
      />
      <BotanicalLeafBackdrop className="pointer-events-none absolute -top-4 -left-8 w-64 h-48 -scale-x-100 opacity-55" />
      <BotanicalLeafBackdrop className="pointer-events-none absolute -top-2 -right-6 w-72 h-56 opacity-60" />
      <BotanicalLeafBackdrop className="pointer-events-none absolute -bottom-6 -right-8 w-64 h-48 rotate-90 opacity-50" />

      {/* Main 2-Column Content Container */}
      <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
        {/* Left Showcase Column */}
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 flex flex-col justify-between space-y-6"
        >
          {/* Top Brand + Cash on Delivery Header */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2.5">
                <KararLogoMark className="w-11 h-11 shrink-0" />
                <div className="text-2xl font-extrabold text-white leading-[1.02] tracking-tight">
                  {brandFirstWord}
                  <br />
                  {brandRestWords}
                </div>
              </div>

              <div className="hidden sm:block w-px h-10 bg-[#D7AC47]/65" aria-hidden="true" />

              <div className="flex items-center gap-2.5 text-sm font-medium text-[#EBF4EC]">
                <Truck className="w-5 h-5 text-[#ECC45E] shrink-0" />
                <span>Cash on Delivery Nationwide</span>
              </div>
            </div>

            <div className="h-px w-full max-w-xl bg-gradient-to-r from-[#ECC45E]/85 via-[#D8AD48]/45 to-transparent" />
          </div>

          {/* Welcome Back Headline */}
          <div className="space-y-2 max-w-xl">
            <AnimatedWordText
              as="h1"
              text="Welcome Back!"
              highlightWords={['Back!']}
              highlightClassName="text-[#ECC45E]"
              stagger={0.12}
              className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.05] text-white"
            />
            <AnimatedWordText
              as="div"
              text="Admin Panel"
              delay={0.22}
              stagger={0.1}
              className="text-2xl sm:text-[32px] font-normal text-white/95 tracking-tight"
            />
            <p className="text-sm sm:text-[15px] text-[#CBE0CF] leading-relaxed max-w-md pt-1">
              Manage your store, products, orders and customers from one powerful panel.
            </p>
          </div>

          {/* 4 Feature Icon Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 max-w-xl">
            {[
              { icon: <BarChart3 className="w-7 h-7 text-[#ECC45E]" />, top: 'Track', bottom: 'Sales' },
              { icon: <Package className="w-7 h-7 text-[#ECC45E]" />, top: 'Manage', bottom: 'Products' },
              { icon: <ShoppingCart className="w-7 h-7 text-[#ECC45E]" />, top: 'View', bottom: 'Orders' },
              { icon: <Users className="w-7 h-7 text-[#ECC45E]" />, top: 'Customers', bottom: '' },
            ].map((feat, idx) => (
              <motion.div
                key={feat.top}
                initial={{ opacity: 0, y: 16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, delay: 0.28 + idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ y: -3 }}
                className="rounded-2xl bg-[#072614]/80 border border-[#527F5C]/45 px-3 py-4 flex flex-col items-center justify-center text-center gap-2.5 backdrop-blur-xs shadow-[0_10px_26px_rgba(0,0,0,0.32)]"
              >
                {feat.icon}
                <div className="text-xs sm:text-[13px] font-medium text-[#EBF4EC] leading-tight">
                  {feat.top}
                  {feat.bottom && (
                    <>
                      <br />
                      {feat.bottom}
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Bottom-Left Blended Apothecary Botanical Composition */}
          <div className="hidden sm:block relative pt-1 max-w-xl">
            <div className="relative flex items-end justify-start overflow-hidden rounded-2xl">
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-14 z-0 rounded-b-2xl"
                style={{
                  background:
                    'radial-gradient(ellipse 85% 90% at 45% 100%, rgba(124,78,34,0.45), rgba(7,35,19,0) 75%)',
                }}
              />
              <img
                src="/assets/extracted/hero_products.png"
                alt="Karar Matab Pure Unani Formulations"
                referrerPolicy="no-referrer"
                className="relative z-10 h-44 lg:h-48 w-auto object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]"
                style={{
                  maskImage: 'radial-gradient(ellipse 92% 90% at 50% 52%, black 62%, transparent 100%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 92% 90% at 50% 52%, black 62%, transparent 100%)',
                }}
              />
            </div>
          </div>
        </motion.div>

        {/* Right Gold-Framed Admin Login Card */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 26 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[440px] rounded-[24px] bg-gradient-to-b from-[#072213]/95 via-[#04180D]/95 to-[#062012]/95 border border-[#D4A743]/85 p-7 sm:p-9 relative overflow-hidden"
          >
            {/* Rotating Subtle Glowing Border Beam */}
            <motion.div
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute -inset-[45%] opacity-55"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0%, rgba(246,216,130,0.45) 12%, rgba(74,222,128,0.22) 22%, transparent 36%, transparent 100%)',
                WebkitMask:
                  'radial-gradient(farthest-side, transparent calc(100% - 2px), black calc(100% - 1px))',
              }}
            />

            {/* Subtle Animated Glowing Border Halo */}
            <motion.div
              aria-hidden="true"
              animate={{
                boxShadow: [
                  'inset 0 0 24px rgba(229,188,74,0.16), 0 0 42px rgba(229,188,74,0.2), 0 24px 60px rgba(0,0,0,0.68)',
                  'inset 0 0 34px rgba(229,188,74,0.28), 0 0 64px rgba(229,188,74,0.34), 0 24px 60px rgba(0,0,0,0.68)',
                  'inset 0 0 24px rgba(229,188,74,0.16), 0 0 42px rgba(229,188,74,0.2), 0 24px 60px rgba(0,0,0,0.68)',
                ],
              }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-0 rounded-[24px]"
            />

            {/* Subtle Top Gold Glint */}
            <div
              className="pointer-events-none absolute top-0 inset-x-10 h-px"
              style={{
                background:
                  'linear-gradient(90deg, transparent, rgba(246,216,130,0.95), transparent)',
              }}
            />

            {/* Card Header */}
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="flex items-center gap-3">
                <KararLogoMark className="w-12 h-12 shrink-0" />
                <div className="text-[26px] font-extrabold text-white leading-[1.02] tracking-tight text-left">
                  {brandFirstWord}
                  <br />
                  {brandRestWords}
                </div>
              </div>

              <div className="w-full flex items-center gap-3 pt-0.5">
                <div className="flex-1 h-px bg-[#C89B3C]/60" />
                <span className="text-xs font-medium text-[#ECC45E] whitespace-nowrap">
                  Natural Healing, Better Life
                </span>
                <div className="flex-1 h-px bg-[#C89B3C]/60" />
              </div>

              <div className="pt-1 space-y-1">
                <h2 className="text-2xl sm:text-[30px] font-extrabold tracking-tight leading-tight">
                  <span className="text-white">{requiresSetup ? 'Admin ' : 'Admin '}</span>
                  <span className="text-[#ECC45E]">{requiresSetup ? 'Setup' : 'Login'}</span>
                </h2>
                <p className="text-xs sm:text-[13px] text-[#D2E2D5]">
                  {requiresSetup
                    ? 'Set your master password once to activate admin controls'
                    : 'Enter your credentials to access admin panel'}
                </p>
              </div>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {/* Username Input */}
              <div className="rounded-xl bg-[#072112]/90 border border-[#3E6A49]/65 focus-within:border-[#ECC45E] flex items-center transition-colors">
                <div className="pl-3.5 pr-3 flex items-center gap-3 shrink-0">
                  <User className="w-4 h-4 text-[#ECC45E]" />
                  <div className="w-px h-5 bg-[#3E6A49]/65" aria-hidden="true" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter admin username"
                  aria-label="Admin username"
                  className="w-full py-3.5 pr-4 bg-transparent text-sm text-white placeholder-[#7EA087] focus:outline-none"
                />
              </div>

              {/* Password Input */}
              <div className="rounded-xl bg-[#072112]/90 border border-[#3E6A49]/65 focus-within:border-[#ECC45E] flex items-center transition-colors">
                <div className="pl-3.5 pr-3 flex items-center gap-3 shrink-0">
                  <Lock className="w-4 h-4 text-[#ECC45E]" />
                  <div className="w-px h-5 bg-[#3E6A49]/65" aria-hidden="true" />
                </div>
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={requiresSetup ? 'Create master password' : 'Enter password'}
                  aria-label="Admin password"
                  autoFocus
                  className="flex-1 min-w-0 py-3.5 bg-transparent text-sm text-white placeholder-[#7EA087] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="px-3.5 py-2 text-[#ECC45E] hover:text-[#F6D882] transition-colors cursor-pointer shrink-0"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Setup Confirm Password */}
              {requiresSetup && (
                <div className="rounded-xl bg-[#072112]/90 border border-[#3E6A49]/65 focus-within:border-[#ECC45E] flex items-center transition-colors">
                  <div className="pl-3.5 pr-3 flex items-center gap-3 shrink-0">
                    <Lock className="w-4 h-4 text-[#ECC45E]" />
                    <div className="w-px h-5 bg-[#3E6A49]/65" aria-hidden="true" />
                  </div>
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm master password"
                    aria-label="Confirm master password"
                    className="w-full py-3.5 pr-4 bg-transparent text-sm text-white placeholder-[#7EA087] focus:outline-none"
                  />
                </div>
              )}

              {/* Remember me & Forgot Password */}
              <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
                <button
                  type="button"
                  onClick={() => setRememberMe((r) => !r)}
                  className="inline-flex items-center gap-2 text-[#E4EFE6] cursor-pointer select-none"
                >
                  <span
                    className={`w-4 h-4 rounded-[4px] flex items-center justify-center transition-colors ${
                      rememberMe
                        ? 'bg-[#ECC45E] text-[#081A0E]'
                        : 'bg-[#072112] border border-[#4D7B57]'
                    }`}
                  >
                    {rememberMe && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span>Remember me</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowForgotNote((v) => !v)}
                  className="font-medium text-[#ECC45E] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              {showForgotNote && (
                <div className="p-3 rounded-xl bg-[#0A2917] border border-[#2C613F] text-[11px] text-[#C6DEC9] leading-relaxed">
                  Admin passcode is verified securely on the server. Update it via your{' '}
                  <span className="font-semibold text-[#ECC45E]">ADMIN_PASSCODE</span> environment
                  secret or inside Admin Settings once signed in. Page refresh always locks the panel again.
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-[#2D1313] border border-[#682727] text-xs font-semibold text-[#FCA5A5] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Primary Gold Gradient Animated Login Button */}
              <motion.button
                type="submit"
                disabled={submitting}
                whileHover={!submitting ? { scale: 1.02, boxShadow: '0 14px 34px rgba(229,188,74,0.42)' } : undefined}
                whileTap={!submitting ? { scale: 0.97 } : undefined}
                style={{
                  backgroundSize: '240% 100%',
                  backgroundImage:
                    loginAnimPhase === 'unlocked'
                      ? 'linear-gradient(110deg, #22C55E 0%, #16A34A 45%, #E5BC4A 100%)'
                      : 'linear-gradient(110deg, #F5D576 0%, #D9A736 35%, #FCE38A 55%, #C8942B 85%, #F0CA65 100%)',
                }}
                animate={
                  loginAnimPhase === 'error'
                    ? { x: [0, -9, 9, -6, 6, -3, 3, 0] }
                    : loginAnimPhase === 'unlocked'
                      ? {
                          scale: [1, 1.04, 1],
                          backgroundPosition: ['0% 50%', '100% 50%'],
                          boxShadow: [
                            '0 10px 28px rgba(229,188,74,0.28)',
                            '0 0 42px rgba(74,222,128,0.68)',
                            '0 12px 30px rgba(229,188,74,0.4)',
                          ],
                        }
                      : {
                          x: 0,
                          backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                        }
                }
                transition={
                  loginAnimPhase === 'error'
                    ? { duration: 0.42 }
                    : loginAnimPhase === 'unlocked'
                      ? { duration: 0.45 }
                      : { backgroundPosition: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' } }
                }
                className={`group relative overflow-hidden w-full py-3.5 rounded-xl text-sm sm:text-[15px] font-bold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer ${
                  loginAnimPhase === 'unlocked'
                    ? 'text-white'
                    : 'text-[#081A0E] shadow-[0_10px_28px_rgba(229,188,74,0.3)]'
                } ${submitting && loginAnimPhase !== 'unlocked' ? 'opacity-95' : ''}`}
              >
                {/* Subtle Ambient Moving Shine Across Button */}
                <motion.span
                  aria-hidden="true"
                  initial={{ x: '-140%' }}
                  animate={{ x: ['-140%', '260%'] }}
                  transition={
                    loginAnimPhase === 'verifying'
                      ? { repeat: Infinity, duration: 0.9, ease: 'linear' }
                      : { repeat: Infinity, repeatDelay: 2.6, duration: 1.25, ease: 'easeInOut' }
                  }
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-20 bg-gradient-to-r from-transparent via-white/38 to-transparent"
                />

                {/* Smooth Hover Light Sweep */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[140%] -skew-x-20 bg-gradient-to-r from-transparent via-white/50 to-transparent group-hover:translate-x-[260%] transition-transform duration-700 ease-out"
                />

                {/* Unlock Burst Wave */}
                <AnimatePresence>
                  {loginAnimPhase === 'unlocked' && (
                    <motion.span
                      key="unlock-burst"
                      aria-hidden="true"
                      initial={{ scale: 0.2, opacity: 0.7 }}
                      animate={{ scale: 3.2, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                      className="pointer-events-none absolute w-24 h-24 rounded-full bg-white/40"
                    />
                  )}
                </AnimatePresence>

                <span className="relative z-10 inline-flex items-center gap-2.5">
                  <AnimatePresence mode="wait" initial={false}>
                    {loginAnimPhase === 'verifying' ? (
                      <motion.span
                        key="icon-verifying"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1, rotate: 360 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={{
                          rotate: { repeat: Infinity, duration: 0.9, ease: 'linear' },
                          duration: 0.2,
                        }}
                        className="w-5 h-5 rounded-full border-2 border-[#081A0E]/30 border-t-[#081A0E] inline-block"
                      />
                    ) : loginAnimPhase === 'unlocked' ? (
                      <motion.span
                        key="icon-unlocked"
                        initial={{ opacity: 0, scale: 0.4, rotate: -30 }}
                        animate={{ opacity: 1, scale: [0.4, 1.25, 1], rotate: 0 }}
                        transition={{ duration: 0.35 }}
                        className="inline-flex items-center"
                      >
                        <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="icon-idle"
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 4 }}
                        className="inline-flex items-center"
                      >
                        <LogIn className="w-4 h-4 stroke-[2.3]" />
                      </motion.span>
                    )}
                  </AnimatePresence>

                  <span>
                    {loginAnimPhase === 'verifying'
                      ? 'Unlocking Admin Vault...'
                      : loginAnimPhase === 'unlocked'
                        ? 'Access Granted · Opening...'
                        : requiresSetup
                          ? 'Activate & Login'
                          : 'Login to Dashboard'}
                  </span>
                </span>
              </motion.button>
            </form>

            {/* Back to Public Website */}
            {!strictPrivateStorefront && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={onEnterPublicStorefront}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9EC1A8] hover:text-[#ECC45E] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to {brandName} Store</span>
                </button>
              </div>
            )}

            {/* Bottom Gold Leaf Divider & Copyright */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-[#C89B3C]/45" />
                <Leaf className="w-3.5 h-3.5 text-[#ECC45E]" />
                <div className="flex-1 h-px bg-[#C89B3C]/45" />
              </div>
              <div className="text-center text-xs text-[#D2E2D5]">
                &copy; {new Date().getFullYear()} {brandName}{' '}
                <span className="text-[#5C7E65] mx-1">|</span>{' '}
                <span className="text-[#ECC45E] font-medium">Admin Panel</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. EMERALD & GOLD UNANI ADMIN DASHBOARD
   ============================================================================ */
interface AdminDashboardProps {
  token: string;
  adminUsername?: string;
  onLogout: () => void;
  onPreviewStorefront: () => void;
  onStorefrontUpdated: (data: StorefrontData) => void;
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'hero'
  | 'rooms'
  | 'videos'
  | 'animations'
  | 'orders'
  | 'consults'
  | 'blog'
  | 'settings';

export function AdminDashboard({
  token,
  adminUsername = 'Administrator',
  onLogout,
  onPreviewStorefront,
  onStorefrontUpdated,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [storefront, setStorefront] = useState<StorefrontData | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [newsletter, setNewsletter] = useState<NewsletterSubscriber[]>([]);
  const [usingEnvPasscode, setUsingEnvPasscode] = useState(false);

  // Header search & notifications dropdown
  const [commandSearch, setCommandSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  // Chart mode & hover index
  const [chartMode, setChartMode] = useState<'catalog' | 'orders'>('catalog');
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);

  // Products filters & slide-over drawer
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>('all');
  const [productSectionFilter, setProductSectionFilter] = useState<string>('all');
  const [productViewMode, setProductViewMode] = useState<'table' | 'grid'>('table');
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Orders filters & expansion
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderRecord['status']>('all');
  const [expandedOrderRef, setExpandedOrderRef] = useState<string | null>(null);
  const [locationDrafts, setLocationDrafts] = useState<Record<string, string>>({});

  // Consultations & newsletter filters
  const [consultFilter, setConsultFilter] = useState<'all' | 'Pending' | 'Reviewed'>('all');
  const [subscriberSearch, setSubscriberSearch] = useState('');

  // Hero / Presets / Upcoming state
  const [activeHeroIdx, setActiveHeroIdx] = useState(0);
  const [heroSlidesDraft, setHeroSlidesDraft] = useState<HeroSlide[]>([]);
  const [presetsDraft, setPresetsDraft] = useState<CustomBasketPreset[]>([]);
  const [upcomingDraft, setUpcomingDraft] = useState<
    { id: string; name: string; visual: VisualStyle }[]
  >([]);

  // Rooms Builder state
  const [roomsList, setRoomsList] = useState<StoreRoom[]>([]);
  const [editingRoom, setEditingRoom] = useState<Partial<StoreRoom> | null>(null);
  const [isNewRoom, setIsNewRoom] = useState(false);

  // Videos Manager state
  const [videosList, setVideosList] = useState<StoreVideo[]>([]);
  const [editingVideo, setEditingVideo] = useState<Partial<StoreVideo> | null>(null);
  const [isNewVideo, setIsNewVideo] = useState(false);

  // Universal Animation Link Studio state
  const [animationsList, setAnimationsList] = useState<AnimationBinding[]>([]);
  const [animForm, setAnimForm] = useState<{
    id?: string;
    target: string;
    customLineMatch: string;
    sourceUrl: string;
    preset: AnimationPresetId;
    scope: AnimationScope;
    speed: AnimationSpeed;
    glowColor: string;
    enabled: boolean;
  }>({
    target: 'logo',
    customLineMatch: '',
    sourceUrl: '',
    preset: 'neon-glow-pulse',
    scope: 'letter',
    speed: 'normal',
    glowColor: '#ffffff',
    enabled: true,
  });
  const [analyzingLink, setAnalyzingLink] = useState(false);
  const [previewReplayKey, setPreviewReplayKey] = useState(0);

  // Blog split editor state
  const [blogDraft, setBlogDraft] = useState<BlogArticle[]>([]);
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [confirmDeleteBlogId, setConfirmDeleteBlogId] = useState<string | null>(null);

  // Store settings & password change
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showSecurityPasswords, setShowSecurityPasswords] = useState(false);

  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  });

  const flashSuccess = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
    setTimeout(() => {
      setStatusMsg((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const flashError = (msg: string) => {
    setStatusMsg(null);
    setErrorMsg(msg);
  };

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const data = await res.json();
      setStorefront(data.storefront);
      setOrders(data.orders || []);
      setConsultations(data.consultations || []);
      setNewsletter(data.newsletter || []);
      setUsingEnvPasscode(Boolean(data.usingEnvPasscode));
      setHeroSlidesDraft(data.storefront.heroSlides || []);
      setPresetsDraft(data.storefront.presets || []);
      setUpcomingDraft(data.storefront.upcoming || []);
      setRoomsList(data.storefront.rooms || []);
      setVideosList(data.storefront.videos || []);
      setAnimationsList(data.storefront.animationBindings || []);
      const loadedBlog: BlogArticle[] = data.storefront.blogArticles || [];
      setBlogDraft(loadedBlog);
      setActiveArticleId((prev) =>
        prev && loadedBlog.some((a) => a.id === prev) ? prev : loadedBlog[0]?.id || null
      );
      setSettingsDraft(data.storefront.settings);
      onStorefrontUpdated(data.storefront);
    } catch {
      flashError('Failed to load backend dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [token]);

  /* -------- Computed Real Metrics, Sparklines & Chart Series -------- */
  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const activeOrders = orders.filter((o) => o.status !== 'Delivered').length;
    const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;
    const pendingConsults = consultations.filter((c) => c.status === 'Pending').length;
    const productsList = storefront?.products || [];
    const totalUnitsSold = productsList.reduce((sum, p) => sum + (Number(p.soldCount) || 0), 0);
    const catalogSoldValue = productsList.reduce(
      (sum, p) => sum + (Number(p.soldCount) || 0) * (Number(p.price) || 0),
      0
    );
    const avgOrderValue = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;
    const totalAlerts = activeOrders + pendingConsults;

    return {
      totalRevenue,
      activeOrders,
      deliveredOrders,
      pendingConsults,
      totalProducts: productsList.length,
      totalUnitsSold,
      catalogSoldValue,
      avgOrderValue,
      totalAlerts,
    };
  }, [orders, consultations, storefront]);

  const topSellingProducts = useMemo(() => {
    return [...(storefront?.products || [])]
      .sort((a, b) => (Number(b.soldCount) || 0) - (Number(a.soldCount) || 0))
      .slice(0, 3);
  }, [storefront?.products]);

  const chartSeries = useMemo(() => {
    if (chartMode === 'orders' && orders.length > 0) {
      // Group real orders into chronological points (last 6 orders or monthly totals)
      const now = new Date();
      const months: { label: string; key: string; value: number; subtitle: string }[] = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = d.toLocaleDateString('en-US', { month: 'short' });
        months.push({ label, key, value: 0, subtitle: '0 orders' });
      }
      for (const o of orders) {
        const d = new Date(o.createdAt);
        if (Number.isNaN(d.getTime())) continue;
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const bucket = months.find((m) => m.key === key);
        if (bucket) {
          bucket.value += Number(o.total) || 0;
        }
      }
      for (const m of months) {
        const count = orders.filter((o) => {
          const d = new Date(o.createdAt);
          if (Number.isNaN(d.getTime())) return false;
          const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          return k === m.key;
        }).length;
        m.subtitle = `${count} ${count === 1 ? 'order' : 'orders'}`;
      }
      return months.map((m) => ({
        label: m.label,
        value: m.value,
        caption: `${m.label} · ${m.subtitle}`,
      }));
    }

    // Catalog Performance Curve: real top 6 formulations' cumulative sales value
    const topSix = [...(storefront?.products || [])]
      .sort((a, b) => (Number(b.soldCount) || 0) - (Number(a.soldCount) || 0))
      .slice(0, 6);
    if (topSix.length === 0) {
      return [];
    }
    return topSix.map((p) => ({
      label: p.name.split('(')[0].trim().split(' ').slice(0, 2).join(' '),
      value: (Number(p.soldCount) || 0) * (Number(p.price) || 0),
      caption: `${p.name} (${p.soldCount} sold)`,
    }));
  }, [chartMode, orders, storefront?.products]);

  const sparklines = useMemo(() => {
    const prods = storefront?.products || [];
    const salesPts = prods.slice(0, 6).map((p) => Number(p.soldCount) || 1);
    const revPts = prods.slice(0, 6).map((p) => (Number(p.soldCount) || 1) * (Number(p.price) || 1));
    const orderPts =
      orders.length >= 2
        ? orders.slice(0, 6).reverse().map((o) => Number(o.total) || 1)
        : [1, 2, 1, 3, 2, Math.max(2, orders.length + 1)];
    const communityPts = [
      Math.max(1, consultations.length),
      Math.max(2, newsletter.length),
      Math.max(2, consultations.length + 1),
      Math.max(3, newsletter.length + 2),
      Math.max(2, consultations.length + newsletter.length),
    ];
    return { salesPts, revPts, orderPts, communityPts };
  }, [storefront?.products, orders, consultations.length, newsletter.length]);

  const filteredProducts = useMemo(() => {
    const list = storefront?.products || [];
    const q = productSearch.trim().toLowerCase();
    return list.filter((p) => {
      if (productCategoryFilter !== 'all' && p.category !== productCategoryFilter) return false;
      if (productSectionFilter !== 'all' && (p.section || 'bestseller') !== productSectionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [storefront?.products, productSearch, productCategoryFilter, productSectionFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (!q) return true;
      return (
        o.orderRef.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredConsults = useMemo(() => {
    return consultations.filter((c) => {
      if (consultFilter === 'all') return true;
      return c.status === consultFilter;
    });
  }, [consultations, consultFilter]);

  const filteredSubscribers = useMemo(() => {
    const q = subscriberSearch.trim().toLowerCase();
    if (!q) return newsletter;
    return newsletter.filter((s) => s.email.toLowerCase().includes(q));
  }, [newsletter, subscriberSearch]);

  const activeArticle = useMemo(() => {
    return blogDraft.find((a) => a.id === activeArticleId) || blogDraft[0] || null;
  }, [blogDraft, activeArticleId]);

  const quickSearchResults = useMemo(() => {
    const q = commandSearch.trim().toLowerCase();
    if (!q) return null;
    const matchedProducts = (storefront?.products || [])
      .filter((p) => p.name.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q))
      .slice(0, 4);
    const matchedOrders = orders
      .filter(
        (o) =>
          o.orderRef.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.phone.toLowerCase().includes(q)
      )
      .slice(0, 3);
    const matchedConsults = consultations
      .filter((c) => c.name.toLowerCase().includes(q) || c.concern.toLowerCase().includes(q))
      .slice(0, 3);
    return { matchedProducts, matchedOrders, matchedConsults };
  }, [commandSearch, storefront?.products, orders, consultations]);

  /* -------- Actions -------- */
  const openNewProduct = () => {
    setIsNewProduct(true);
    setEditingProduct({
      name: '',
      subtitle: '',
      category: 'piles-gut',
      price: 950,
      originalPrice: 1200,
      packSize: '60 Tablets / Bottle',
      visual: 'qurs',
      customImage: '',
      section: 'bestseller',
      badge: 'New',
      benefits: '',
      ingredients: ['Pure Unani Herbs'],
      dosage: '1 dose twice daily with lukewarm water.',
    });
  };

  const openEditProduct = (p: Product) => {
    setIsNewProduct(false);
    setEditingProduct({ ...p });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSaving(true);
    try {
      const catLabel =
        CATEGORY_OPTIONS.find((c) => c.value === editingProduct.category)?.label ||
        'Herbal Remedy';
      const payload = {
        ...editingProduct,
        categoryLabel: catLabel,
        price: Number(editingProduct.price) || 100,
        originalPrice: editingProduct.originalPrice
          ? Number(editingProduct.originalPrice)
          : undefined,
      };
      const url = isNewProduct
        ? '/api/admin/products'
        : `/api/admin/products/${editingProduct.id}`;
      const method = isNewProduct ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not save product.');
        return;
      }
      setStorefront(data.storefront);
      onStorefrontUpdated(data.storefront);
      setEditingProduct(null);
      flashSuccess(isNewProduct ? 'New formulation published to storefront.' : 'Product saved.');
    } catch {
      flashError('Network error saving product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not delete product.');
        return;
      }
      setConfirmDeleteId(null);
      setStorefront(data.storefront);
      onStorefrontUpdated(data.storefront);
      flashSuccess('Product removed from catalog.');
    } catch {
      flashError('Network error removing product.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveHeroSlides = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/hero', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ heroSlides: heroSlidesDraft }),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not save hero slides.');
        return;
      }
      setStorefront(data.storefront);
      onStorefrontUpdated(data.storefront);
      flashSuccess('Hero banner slides synced live.');
    } catch {
      flashError('Network error saving hero slides.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePresets = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/presets', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ presets: presetsDraft }),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not save basket deals.');
        return;
      }
      setStorefront(data.storefront);
      onStorefrontUpdated(data.storefront);
      flashSuccess('Basket deal presets updated.');
    } catch {
      flashError('Network error saving basket deals.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveUpcoming = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/upcoming', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ upcoming: upcomingDraft }),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not save upcoming formulations.');
        return;
      }
      setStorefront(data.storefront);
      onStorefrontUpdated(data.storefront);
      flashSuccess('Upcoming formulations updated.');
    } catch {
      flashError('Network error saving upcoming list.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBlog = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/blog', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ blogArticles: blogDraft }),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not save blog articles.');
        return;
      }
      setStorefront(data.storefront);
      onStorefrontUpdated(data.storefront);
      flashSuccess('Hikmat Journal articles updated.');
    } catch {
      flashError('Network error saving blog.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(settingsDraft),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not save settings.');
        return;
      }
      setStorefront(data.storefront);
      setSettingsDraft(data.storefront.settings);
      onStorefrontUpdated(data.storefront);
      flashSuccess('Storefront & gate settings saved.');
    } catch {
      flashError('Network error saving settings.');
    } finally {
      setSaving(false);
    }
  };

  /* -------- Rooms Builder Handlers -------- */
  const openNewRoom = () => {
    setIsNewRoom(true);
    setEditingRoom({
      title: '',
      subtitle: '',
      description: '',
      badge: 'Featured Room',
      imageUrl: '',
      videoUrl: '',
      ctaLabel: 'Explore Remedies',
      ctaPage: 'remedies',
      layoutTheme: 'emerald',
      animationLink: '',
      animationPreset: 'neon-glow-pulse',
      animationScope: 'letter',
      glowColor: '#ffffff',
      visible: true,
    });
  };

  const openEditRoom = (room: StoreRoom) => {
    setIsNewRoom(false);
    setEditingRoom({ ...room });
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom || !editingRoom.title?.trim()) {
      flashError('Room title is required.');
      return;
    }
    setSaving(true);
    try {
      const url = isNewRoom ? '/api/admin/rooms' : `/api/admin/rooms/${editingRoom.id}`;
      const method = isNewRoom ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(editingRoom),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not save room.');
        return;
      }
      if (data.storefront) {
        setStorefront(data.storefront);
        setRoomsList(data.storefront.rooms || []);
        onStorefrontUpdated(data.storefront);
      }
      setEditingRoom(null);
      flashSuccess(isNewRoom ? 'New Room added to website!' : 'Room updated live.');
    } catch {
      flashError('Network error saving room.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRoom = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/rooms/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not delete room.');
        return;
      }
      if (data.storefront) {
        setStorefront(data.storefront);
        setRoomsList(data.storefront.rooms || []);
        setAnimationsList(data.storefront.animationBindings || []);
        onStorefrontUpdated(data.storefront);
      }
      flashSuccess('Room deleted.');
    } catch {
      flashError('Network error deleting room.');
    } finally {
      setSaving(false);
    }
  };

  /* -------- Videos Manager Handlers -------- */
  const openNewVideo = () => {
    setIsNewVideo(true);
    setEditingVideo({
      title: '',
      caption: '',
      videoUrl: '',
      posterUrl: '',
      roomId: 'gallery',
      autoplayMuted: false,
      animationLink: '',
      animationPreset: 'gold-border-beam',
      glowColor: '#ffffff',
      visible: true,
    });
  };

  const openEditVideo = (video: StoreVideo) => {
    setIsNewVideo(false);
    setEditingVideo({ ...video });
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVideo || !editingVideo.title?.trim() || !editingVideo.videoUrl?.trim()) {
      flashError('Video title and URL are required.');
      return;
    }
    setSaving(true);
    try {
      const url = isNewVideo ? '/api/admin/videos' : `/api/admin/videos/${editingVideo.id}`;
      const method = isNewVideo ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(editingVideo),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not save video.');
        return;
      }
      if (data.storefront) {
        setStorefront(data.storefront);
        setVideosList(data.storefront.videos || []);
        onStorefrontUpdated(data.storefront);
      }
      setEditingVideo(null);
      flashSuccess(isNewVideo ? 'Video published to storefront!' : 'Video updated.');
    } catch {
      flashError('Network error saving video.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVideo = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/videos/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not delete video.');
        return;
      }
      if (data.storefront) {
        setStorefront(data.storefront);
        setVideosList(data.storefront.videos || []);
        onStorefrontUpdated(data.storefront);
      }
      flashSuccess('Video removed.');
    } catch {
      flashError('Network error deleting video.');
    } finally {
      setSaving(false);
    }
  };

  /* -------- Universal Animation-by-Link Studio Handlers -------- */
  const handleAnalyzeAnimationLink = async (linkOverride?: string, targetOverride?: string) => {
    const link = (linkOverride ?? animForm.sourceUrl).trim();
    const tgt = targetOverride ?? animForm.target;
    if (!link) {
      flashError('Paste an animation link first (e.g. https://pin.it/...).');
      return;
    }
    // Instant client resolution first for zero-wait responsiveness
    const instant = resolveAnimationFromLink(link, tgt);
    setAnimForm((prev) => ({
      ...prev,
      preset: instant.preset,
      scope: instant.scope,
      speed: instant.speed,
      glowColor: instant.glowColor,
    }));
    setPreviewReplayKey((k) => k + 1);

    setAnalyzingLink(true);
    try {
      const res = await fetch('/api/admin/animations/analyze', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ sourceUrl: link, target: tgt }),
      });
      if (res.ok) {
        const analyzed = await res.json();
        setAnimForm((prev) => ({
          ...prev,
          preset: analyzed.preset || prev.preset,
          scope: analyzed.scope || prev.scope,
          speed: analyzed.speed || prev.speed,
          glowColor: analyzed.glowColor || prev.glowColor,
        }));
        setPreviewReplayKey((k) => k + 1);
      }
    } catch {
      // instant local mapping already applied cleanly
    } finally {
      setAnalyzingLink(false);
    }
  };

  const handleSaveAnimationBinding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!animForm.sourceUrl.trim()) {
      flashError('Please paste the animation link you want to apply.');
      return;
    }
    if (animForm.target === 'custom-line' && !animForm.customLineMatch.trim()) {
      flashError('Enter the website line or words where this animation should apply.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/animations', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(animForm),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not apply animation binding.');
        return;
      }
      if (data.storefront) {
        setStorefront(data.storefront);
        setAnimationsList(data.storefront.animationBindings || []);
        onStorefrontUpdated(data.storefront);
      }
      setAnimForm((prev) => ({ ...prev, id: undefined }));
      flashSuccess('Animation link applied to website words/logo/page cleanly!');
    } catch {
      flashError('Network error saving animation binding.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAnimationEnabled = async (binding: AnimationBinding) => {
    try {
      const res = await fetch('/api/admin/animations', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ ...binding, enabled: !binding.enabled }),
      });
      const data = await res.json();
      if (res.ok && data.storefront) {
        setStorefront(data.storefront);
        setAnimationsList(data.storefront.animationBindings || []);
        onStorefrontUpdated(data.storefront);
      }
    } catch {
      flashError('Could not toggle animation state.');
    }
  };

  const handleDeleteAnimationBinding = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/animations/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (res.ok && data.storefront) {
        setStorefront(data.storefront);
        setAnimationsList(data.storefront.animationBindings || []);
        onStorefrontUpdated(data.storefront);
        flashSuccess('Animation binding removed.');
      }
    } catch {
      flashError('Could not remove animation.');
    }
  };

  const handleOrderUpdate = async (
    orderRef: string,
    updates: {
      status?: OrderRecord['status'];
      paymentStatus?: 'Paid' | 'Pending';
      trackingLocation?: string;
    },
    successText?: string
  ) => {
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderRef)}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not update order.');
        return;
      }
      if (data.order) {
        setOrders((prev) => prev.map((o) => (o.orderRef === orderRef ? data.order : o)));
        setLocationDrafts((prev) => ({
          ...prev,
          [orderRef]: data.order.trackingLocation || '',
        }));
      }
      flashSuccess(successText || `Order #${orderRef} updated.`);
    } catch {
      flashError('Failed to update order.');
    }
  };

  const handleConsultStatus = async (id: string, status: 'Pending' | 'Reviewed') => {
    try {
      const res = await fetch(`/api/admin/consultations/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not update consultation.');
        return;
      }
      if (data.consultation) {
        setConsultations((prev) => prev.map((c) => (c.id === id ? data.consultation : c)));
      }
      flashSuccess(`Consultation marked as ${status}.`);
    } catch {
      flashError('Failed to update consultation.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 4) {
      flashError('New password must be at least 4 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      flashError('New passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Password update failed.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      flashSuccess('Admin master passcode updated.');
    } catch {
      flashError('Failed to update passcode.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportOrdersCsv = () => {
    const rows: (string | number | undefined)[][] = [
      ['Order Ref', 'Date', 'Status', 'Customer', 'Phone', 'City', 'Address', 'Payment', 'Total (PKR)', 'Items'],
      ...filteredOrders.map((o) => [
        o.orderRef,
        formatShortDate(o.createdAt),
        o.status,
        o.customerName,
        o.phone,
        o.city,
        o.address,
        o.paymentMethod.toUpperCase(),
        o.total,
        o.items.map((i) => `${i.name} x${i.quantity}`).join(' | '),
      ]),
    ];
    downloadCsv(`karar-orders-${new Date().toISOString().slice(0, 10)}.csv`, rows);
  };

  const handleExportSubscribersCsv = () => {
    const rows: (string | number | undefined)[][] = [
      ['Email', 'Subscribed At'],
      ...filteredSubscribers.map((s) => [s.email, formatShortDate(s.subscribedAt)]),
    ];
    downloadCsv(`karar-subscribers-${new Date().toISOString().slice(0, 10)}.csv`, rows);
  };

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badgeCount?: number;
  }[] = [
    { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { id: 'hero', label: 'Hero & Deals', icon: <Sparkles className="w-4 h-4" /> },
    {
      id: 'rooms',
      label: 'Rooms Builder',
      icon: <Layers className="w-4 h-4" />,
      badgeCount: roomsList.length,
    },
    {
      id: 'videos',
      label: 'Videos Manager',
      icon: <Video className="w-4 h-4" />,
      badgeCount: videosList.length,
    },
    {
      id: 'animations',
      label: 'Animation Studio',
      icon: <Wand2 className="w-4 h-4" />,
      badgeCount: animationsList.filter((a) => a.enabled).length,
    },
    {
      id: 'orders',
      label: 'Orders',
      icon: <ShoppingBag className="w-4 h-4" />,
      badgeCount: metrics.activeOrders,
    },
    {
      id: 'consults',
      label: 'Customers & Consults',
      icon: <Stethoscope className="w-4 h-4" />,
      badgeCount: metrics.pendingConsults,
    },
    { id: 'blog', label: 'Hikmat Blog', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Sliders className="w-4 h-4" /> },
  ];

  const switchTab = (next: AdminTab) => {
    setTab(next);
    setMobileMenuOpen(false);
    setCommandSearch('');
    setNotifOpen(false);
  };

  // Compute SVG line/area curve coordinates for the Sales Overview chart
  const chartGeometry = useMemo(() => {
    const vals = chartSeries.map((c) => c.value);
    const maxVal = Math.max(1000, ...vals);
    const stepTop = Math.ceil(maxVal / 4);
    const yMax = stepTop * 4;
    const width = 640;
    const height = 220;
    const padX = 48;
    const padRight = 24;
    const padTop = 24;
    const padBottom = 34;
    const plotW = width - padX - padRight;
    const plotH = height - padTop - padBottom;

    const points = chartSeries.map((item, idx) => {
      const x =
        chartSeries.length === 1
          ? padX + plotW / 2
          : padX + (idx / (chartSeries.length - 1)) * plotW;
      const y = padTop + plotH - (item.value / Math.max(1, yMax)) * plotH;
      return { ...item, x, y, idx };
    });

    // Build smooth cubic bezier SVG path
    let lineD = '';
    if (points.length > 0) {
      lineD = `M ${points[0].x} ${points[0].y}`;
      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i];
        const p1 = points[i + 1];
        const cx = (p0.x + p1.x) / 2;
        lineD += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
      }
    }
    const areaD =
      points.length > 0
        ? `${lineD} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${
            padTop + plotH
          } Z`
        : '';

    const yTicks = [0, stepTop, stepTop * 2, stepTop * 3, stepTop * 4].map((val) => ({
      val,
      label: val >= 1000 ? `${Math.round(val / 1000)}k` : String(val),
      y: padTop + plotH - (val / Math.max(1, yMax)) * plotH,
    }));

    const peakIdx =
      points.length > 0
        ? points.reduce((best, p, idx) => (p.value > points[best].value ? idx : best), 0)
        : 0;

    return { width, height, padX, plotW, padTop, plotH, points, lineD, areaD, yTicks, peakIdx };
  }, [chartSeries]);

  const activeHighlightIdx = hoveredPointIdx ?? chartGeometry.peakIdx;
  const activeHighlightPoint = chartGeometry.points[activeHighlightIdx] || null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#06180D] via-[#04120A] to-[#081F12] text-[#EDF4EE] flex relative overflow-x-hidden">
      {/* Subtle Background Botanical Leaf Accents */}
      <BotanicalLeafBackdrop className="fixed top-0 right-6 w-80 h-60 opacity-40 z-0" />

      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Deep Emerald Botanical Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-[#092213] via-[#06180D] to-[#04120A] border-r border-[#163B23] flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 overflow-hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <BotanicalLeafBackdrop className="absolute -bottom-8 -left-10 w-56 h-44 rotate-180 opacity-45" />

        {/* Brand Block */}
        <div className="relative z-10 flex flex-col flex-1 min-h-0">
          <div className="px-5 pt-6 pb-5 border-b border-[#14351F] flex items-center justify-between gap-2">
            <div className="flex flex-col items-center text-center w-full">
              <div className="w-12 h-12 rounded-2xl bg-[#0D2E1A] border border-[#235837] flex items-center justify-center shadow-[0_6px_20px_rgba(34,197,94,0.16)]">
                <KararLogoMark className="w-8 h-8" />
              </div>
              <div className="text-xl font-bold tracking-tight text-[#E5BC4A] mt-2">
                {storefront?.settings.brandName || 'Karar Matab'}
              </div>
              <div className="text-[11px] font-medium text-[#A2C1AC]">
                Unani Store · Natural Healing
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden absolute right-3 top-3 p-1.5 rounded-lg text-[#92B59D] hover:bg-[#11311D] cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1.5">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-r from-[#E8BE54] via-[#D8A83B] to-[#C28E27] text-[#081A0E] font-bold shadow-[0_6px_18px_rgba(229,188,74,0.25)]'
                      : 'text-[#C2DAC9] hover:bg-[#0D2B19] hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <span className={active ? 'text-[#081A0E]' : 'text-[#E5BC4A]'}>{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                    <span
                      className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold inline-flex items-center justify-center tabular-nums ${
                        active
                          ? 'bg-[#081A0E] text-[#E5BC4A]'
                          : 'bg-[#DC2626] text-white'
                      }`}
                    >
                      {item.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="pt-2 mt-2 border-t border-[#14351F] space-y-1">
              <button
                type="button"
                onClick={onPreviewStorefront}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#C2DAC9] hover:bg-[#0D2B19] hover:text-white flex items-center justify-between gap-2 cursor-pointer whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Eye className="w-4 h-4 text-[#4ADE80]" />
                  <span>Website Control</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-[#7CA289]" />
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#FCA5A5] hover:bg-[#2A1313] flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </nav>

          {/* Bottom Brand Card */}
          <div className="p-3.5 shrink-0">
            <div className="rounded-xl border border-[#245232] bg-[#082012]/90 px-3.5 py-2.5 text-center">
              <div className="text-[11px] font-semibold text-[#E5BC4A]">
                {storefront?.settings.brandName || 'Karar Matab'}
              </div>
              <div className="text-[10px] text-[#8EB098] mt-0.5">
                Protected Admin Portal
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Right Workspace */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Top Search & Profile Bar */}
        <header className="h-18 bg-[#06180D]/80 backdrop-blur-md border-b border-[#163B23] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#1E4B2E] bg-[#0A2314] text-white cursor-pointer shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Quick Search Input */}
            <div className="relative flex-1 max-w-lg">
              <Search className="w-4 h-4 text-[#789F86] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={commandSearch}
                onChange={(e) => setCommandSearch(e.target.value)}
                placeholder="Search products, orders..."
                className="w-full pl-10 pr-8 py-2.5 text-xs sm:text-sm rounded-xl bg-[#0A2213]/90 border border-[#1F4A2E] text-white placeholder-[#73977F] focus:outline-none focus:border-[#E5BC4A]"
              />
              {commandSearch && (
                <button
                  type="button"
                  onClick={() => setCommandSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#789F86] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {quickSearchResults && (
                <div className="absolute left-0 right-0 top-full mt-2 rounded-xl bg-[#092012] border border-[#245636] shadow-2xl overflow-hidden z-50">
                  {quickSearchResults.matchedProducts.length === 0 &&
                  quickSearchResults.matchedOrders.length === 0 &&
                  quickSearchResults.matchedConsults.length === 0 ? (
                    <div className="p-4 text-xs text-[#8EB098] text-center">
                      No matching products, orders, or inquiries.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#153922] max-h-80 overflow-y-auto text-xs">
                      {quickSearchResults.matchedProducts.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setCommandSearch('');
                            setTab('products');
                            openEditProduct(p);
                          }}
                          className="w-full px-4 py-2.5 text-left hover:bg-[#10301C] flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate">{p.name}</div>
                            <div className="text-[11px] text-[#8EB098]">
                              Product · {p.categoryLabel}
                            </div>
                          </div>
                          <span className="font-bold text-[#E5BC4A] tabular-nums shrink-0">
                            {formatPKR(p.price)}
                          </span>
                        </button>
                      ))}
                      {quickSearchResults.matchedOrders.map((o) => (
                        <button
                          key={o.orderRef}
                          type="button"
                          onClick={() => {
                            setCommandSearch('');
                            setOrderSearch(o.orderRef);
                            setExpandedOrderRef(o.orderRef);
                            setTab('orders');
                          }}
                          className="w-full px-4 py-2.5 text-left hover:bg-[#10301C] flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate">
                              {o.orderRef} · {o.customerName}
                            </div>
                            <div className="text-[11px] text-[#8EB098]">Order · {o.status}</div>
                          </div>
                          <span className="font-bold text-[#4ADE80] tabular-nums shrink-0">
                            {formatPKR(o.total)}
                          </span>
                        </button>
                      ))}
                      {quickSearchResults.matchedConsults.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setCommandSearch('');
                            setTab('consults');
                          }}
                          className="w-full px-4 py-2.5 text-left hover:bg-[#10301C] flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate">{c.name}</div>
                            <div className="text-[11px] text-[#8EB098]">
                              Consult · {c.concern}
                            </div>
                          </div>
                          <span className="text-[11px] font-semibold text-[#E5BC4A] shrink-0">
                            {c.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Header Controls: Refresh, Notifications Bell, Profile */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={loadDashboard}
              title="Refresh data"
              className="p-2 rounded-xl border border-[#1E4A2D] bg-[#0A2213] hover:bg-[#11331E] text-[#A2C1AC] hover:text-white cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl border border-[#245636] bg-[#0A2213] hover:bg-[#11331E] text-white cursor-pointer shadow-sm transition-transform active:scale-95"
                aria-label="Notifications"
                title={`${metrics.totalAlerts} pending store activities (orders & consults)`}
              >
                <Bell className={`w-4 h-4 text-[#E5BC4A] ${metrics.totalAlerts > 0 ? 'animate-bounce' : ''}`} />
                {metrics.totalAlerts > 0 && (
                  <>
                    <span className="absolute -top-1 -right-1 flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-[#DC2626]" />
                    </span>
                    <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 text-[10px] font-bold text-white flex items-center justify-center tabular-nums pointer-events-none">
                      {metrics.totalAlerts}
                    </span>
                  </>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 rounded-xl bg-[#092012] border border-[#245636] shadow-2xl overflow-hidden z-50">
                  <div className="px-4 py-2.5 border-b border-[#163A23] flex items-center justify-between text-xs font-bold text-white">
                    <span>Pending Store Activity</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[#8EB098] hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="divide-y divide-[#153922] text-xs">
                    <button
                      type="button"
                      onClick={() => switchTab('orders')}
                      className="w-full px-4 py-3 text-left hover:bg-[#10301C] flex items-center justify-between cursor-pointer"
                    >
                      <span className="text-[#CBE0D1]">Active Customer Orders</span>
                      <span className="font-bold text-[#E5BC4A] tabular-nums">
                        {metrics.activeOrders}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => switchTab('consults')}
                      className="w-full px-4 py-3 text-left hover:bg-[#10301C] flex items-center justify-between cursor-pointer"
                    >
                      <span className="text-[#CBE0D1]">Pending Hakeem Consults</span>
                      <span className="font-bold text-[#4ADE80] tabular-nums">
                        {metrics.pendingConsults}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => switchTab('settings')}
              className="hidden sm:flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-[#1E4A2D] bg-[#0A2213]/90 hover:bg-[#11331E] cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-[#133A22] border border-[#2D7046] flex items-center justify-center shrink-0">
                <KararLogoMark className="w-5 h-5" />
              </div>
              <div className="text-left leading-tight">
                <div className="text-xs font-bold text-white">
                  {adminUsername || storefront?.settings.brandName || 'Karar Matab'}
                </div>
                <div className="text-[10px] text-[#92B59D]">Administrator</div>
              </div>
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {/* Status Notifications */}
          {statusMsg && (
            <div className="px-4 py-3 rounded-xl bg-[#0F321D] border border-[#2A7547] text-xs font-semibold text-[#6EE7B7] flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </span>
              <button
                type="button"
                onClick={() => setStatusMsg(null)}
                className="p-0.5 hover:opacity-75 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="px-4 py-3 rounded-xl bg-[#2E1313] border border-[#6E2929] text-xs font-semibold text-[#FCA5A5] flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </span>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="p-0.5 hover:opacity-75 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Loading Skeleton */}
          {loading || !storefront ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-28 rounded-2xl bg-[#092012] border border-[#173B24] p-5 animate-pulse"
                  >
                    <div className="h-3 w-24 bg-[#143520] rounded" />
                    <div className="h-7 w-32 bg-[#1B472B] rounded mt-4" />
                  </div>
                ))}
              </div>
              <div className="h-72 rounded-2xl bg-[#092012] border border-[#173B24] p-6 animate-pulse" />
            </div>
          ) : (
            <>
              {/* ============== 1. DASHBOARD OVERVIEW ============== */}
              {tab === 'overview' && (
                <div className="space-y-6">
                  {/* Hero Greeting & Live Date */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                        Welcome Back, {adminUsername === 'Administrator' ? 'Admin' : adminUsername}!
                      </h1>
                      <p className="text-xs sm:text-sm text-[#98B9A3] mt-1">
                        Here&apos;s what&apos;s happening with{' '}
                        {storefront.settings.brandName || 'Karar Matab'} today.
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#1F4A2E] bg-[#0A2213] text-xs font-semibold text-[#D6E8DC] tabular-nums whitespace-nowrap">
                        <Calendar className="w-3.5 h-3.5 text-[#E5BC4A]" />
                        <span>{todayFormatted}</span>
                      </div>
                      <button
                        type="button"
                        onClick={openNewProduct}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] text-[#081A0E] text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Product</span>
                      </button>
                    </div>
                  </div>

                  {/* 4 Luminous Multi-Tone Gradient KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {/* Card 1: Emerald - Total Units Sold */}
                    <div className="rounded-2xl p-4 sm:p-5 border border-[#24663C] bg-gradient-to-br from-[#0F3B20] via-[#0B2916] to-[#071A0E] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-2xl bg-[#165930] border border-[#2E9456]/50 flex items-center justify-center shrink-0">
                          <ShoppingBag className="w-6 h-6 text-[#4ADE80]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-2xl font-bold text-white tabular-nums leading-none">
                            {metrics.totalUnitsSold.toLocaleString('en-PK')}
                          </div>
                          <div className="text-xs font-medium text-[#CBE0D1] mt-1">
                            Total Units Sold
                          </div>
                          <div className="text-[11px] font-semibold text-[#4ADE80] mt-1 tabular-nums">
                            {metrics.totalProducts} active remedies
                          </div>
                        </div>
                      </div>
                      <MiniSparkline
                        values={sparklines.salesPts}
                        strokeColor="#4ADE80"
                        gradientId="sparkGreen"
                      />
                    </div>

                    {/* Card 2: Burnished Gold - Revenue */}
                    <div className="rounded-2xl p-4 sm:p-5 border border-[#6E551C] bg-gradient-to-br from-[#34280B] via-[#1F1A0A] to-[#091A0F] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-2xl bg-[#4F3B0E] border border-[#C69A32]/50 flex items-center justify-center shrink-0">
                          <Coins className="w-6 h-6 text-[#F2C95C]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xl sm:text-2xl font-bold text-white tabular-nums leading-none truncate">
                            {formatPKR(
                              metrics.totalRevenue > 0
                                ? metrics.totalRevenue
                                : metrics.catalogSoldValue
                            )}
                          </div>
                          <div className="text-xs font-medium text-[#EFE3C2] mt-1">
                            {metrics.totalRevenue > 0 ? 'Order Revenue' : 'Catalog Sales Value'}
                          </div>
                          <div className="text-[11px] font-semibold text-[#F2C95C] mt-1 tabular-nums">
                            {metrics.totalRevenue > 0
                              ? `Avg. ${formatPKR(metrics.avgOrderValue)}`
                              : `${orders.length} checkout orders`}
                          </div>
                        </div>
                      </div>
                      <MiniSparkline
                        values={sparklines.revPts}
                        strokeColor="#F2C95C"
                        gradientId="sparkGold"
                      />
                    </div>

                    {/* Card 3: Deep Violet - Orders */}
                    <div className="rounded-2xl p-4 sm:p-5 border border-[#4E317D] bg-gradient-to-br from-[#23143D] via-[#170F29] to-[#0A1811] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-2xl bg-[#3B2266] border border-[#8B5CF6]/45 flex items-center justify-center shrink-0">
                          <Package className="w-6 h-6 text-[#C4B5FD]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-2xl font-bold text-white tabular-nums leading-none">
                            {orders.length}
                          </div>
                          <div className="text-xs font-medium text-[#DDD6FE] mt-1">
                            Total Orders
                          </div>
                          <div className="text-[11px] font-semibold text-[#A78BFA] mt-1 tabular-nums">
                            {metrics.activeOrders} active · {metrics.deliveredOrders} done
                          </div>
                        </div>
                      </div>
                      <MiniSparkline
                        values={sparklines.orderPts}
                        strokeColor="#A78BFA"
                        gradientId="sparkViolet"
                      />
                    </div>

                    {/* Card 4: Deep Sapphire Blue - Patients & Subscribers */}
                    <div className="rounded-2xl p-4 sm:p-5 border border-[#1E5678] bg-gradient-to-br from-[#0E2B3E] via-[#0B1F2D] to-[#071812] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-2xl bg-[#13415E] border border-[#38BDF8]/45 flex items-center justify-center shrink-0">
                          <Users className="w-6 h-6 text-[#7DD3FC]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-2xl font-bold text-white tabular-nums leading-none">
                            {consultations.length + newsletter.length}
                          </div>
                          <div className="text-xs font-medium text-[#D1ECFA] mt-1">
                            Patients &amp; Subscribers
                          </div>
                          <div className="text-[11px] font-semibold text-[#38BDF8] mt-1 tabular-nums">
                            {metrics.pendingConsults} pending consults
                          </div>
                        </div>
                      </div>
                      <MiniSparkline
                        values={sparklines.communityPts}
                        strokeColor="#38BDF8"
                        gradientId="sparkBlue"
                      />
                    </div>
                  </div>

                  {/* Middle Row: Glowing Sales Overview Curve + Top Selling Products */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    {/* Glowing Sales Overview Curve */}
                    <section className="lg:col-span-8 rounded-2xl border border-[#1A4228] bg-gradient-to-b from-[#0A2515] to-[#07190E] p-5 flex flex-col justify-between">
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-[#164026] border border-[#2C6B43] flex items-center justify-center text-[#E5BC4A] text-xs font-bold">
                            ₨
                          </span>
                          <div>
                            <h2 className="text-base font-bold text-white">Sales Overview</h2>
                          </div>
                        </div>

                        <div className="inline-flex rounded-xl border border-[#1F4B2F] bg-[#06160C] p-0.5 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              setChartMode('catalog');
                              setHoveredPointIdx(null);
                            }}
                            className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer whitespace-nowrap ${
                              chartMode === 'catalog'
                                ? 'bg-[#174228] text-[#E5BC4A]'
                                : 'text-[#8EB098] hover:text-white'
                            }`}
                          >
                            Top Formulations
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setChartMode('orders');
                              setHoveredPointIdx(null);
                            }}
                            className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer whitespace-nowrap ${
                              chartMode === 'orders'
                                ? 'bg-[#174228] text-[#E5BC4A]'
                                : 'text-[#8EB098] hover:text-white'
                            }`}
                          >
                            Last 6 Months
                          </button>
                        </div>
                      </div>

                      {/* Responsive SVG Smooth Glow Chart */}
                      <div className="relative w-full">
                        {activeHighlightPoint && (
                          <div className="mb-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#05140B] border border-[#2A6841] text-xs shadow-lg tabular-nums">
                            <span className="font-bold text-white">
                              {formatPKR(activeHighlightPoint.value)}
                            </span>
                            <span className="text-[#8EB098]">{activeHighlightPoint.caption}</span>
                          </div>
                        )}

                        <svg
                          viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                          className="w-full h-56 overflow-visible"
                        >
                          <defs>
                            <linearGradient id="overviewArea" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.38" />
                              <stop offset="100%" stopColor="#082012" stopOpacity="0" />
                            </linearGradient>
                            <filter id="glowLine" x="-20%" y="-20%" width="140%" height="140%">
                              <feGaussianBlur stdDeviation="3" result="blur" />
                              <feMerge>
                                <feMergeNode in="blur" />
                                <feMergeNode in="SourceGraphic" />
                              </feMerge>
                            </filter>
                          </defs>

                          {/* Horizontal Grid Lines & Y Labels */}
                          {chartGeometry.yTicks.map((t) => (
                            <g key={t.val}>
                              <line
                                x1={chartGeometry.padX}
                                y1={t.y}
                                x2={chartGeometry.width - 20}
                                y2={t.y}
                                stroke="#163923"
                                strokeWidth="1"
                              />
                              <text
                                x={chartGeometry.padX - 10}
                                y={t.y + 4}
                                textAnchor="end"
                                className="fill-[#7FA48B] text-[10px] tabular-nums"
                              >
                                {t.label}
                              </text>
                            </g>
                          ))}

                          {/* Vertical Guide Line on Active Point */}
                          {activeHighlightPoint && (
                            <line
                              x1={activeHighlightPoint.x}
                              y1={chartGeometry.padTop}
                              x2={activeHighlightPoint.x}
                              y2={chartGeometry.padTop + chartGeometry.plotH}
                              stroke="#E5BC4A"
                              strokeOpacity="0.35"
                              strokeDasharray="3 3"
                            />
                          )}

                          {/* Glowing Area & Curve */}
                          {chartGeometry.areaD && (
                            <path d={chartGeometry.areaD} fill="url(#overviewArea)" />
                          )}
                          {chartGeometry.lineD && (
                            <path
                              d={chartGeometry.lineD}
                              fill="none"
                              stroke="#5CE68D"
                              strokeWidth="3"
                              strokeLinecap="round"
                              filter="url(#glowLine)"
                            />
                          )}

                          {/* Interactive Data Nodes & X Labels */}
                          {chartGeometry.points.map((pt) => {
                            const isHot = activeHighlightIdx === pt.idx;
                            return (
                              <g
                                key={`${pt.label}-${pt.idx}`}
                                className="cursor-pointer"
                                onMouseEnter={() => setHoveredPointIdx(pt.idx)}
                              >
                                <circle
                                  cx={pt.x}
                                  cy={pt.y}
                                  r={isHot ? 9 : 6}
                                  fill="#4ADE80"
                                  fillOpacity={isHot ? 0.3 : 0.16}
                                />
                                <circle
                                  cx={pt.x}
                                  cy={pt.y}
                                  r={isHot ? 4.5 : 3.5}
                                  fill={isHot ? '#E5BC4A' : '#FFFFFF'}
                                  stroke="#22C55E"
                                  strokeWidth="2"
                                />
                                <text
                                  x={pt.x}
                                  y={chartGeometry.height - 8}
                                  textAnchor="middle"
                                  className={`text-[10px] font-semibold ${
                                    isHot ? 'fill-[#E5BC4A]' : 'fill-[#94B69F]'
                                  }`}
                                >
                                  {pt.label}
                                </text>
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    </section>

                    {/* Top Selling Products */}
                    <section className="lg:col-span-4 rounded-2xl border border-[#1A4228] bg-gradient-to-b from-[#0A2515] to-[#07190E] p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <h2 className="text-base font-bold text-white inline-flex items-center gap-2">
                          <Flame className="w-4 h-4 text-[#E5BC4A]" />
                          <span>Top Selling Products</span>
                        </h2>
                        <button
                          type="button"
                          onClick={() => switchTab('products')}
                          className="text-xs font-semibold text-[#E5BC4A] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <span>View All</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-3 flex-1 flex flex-col justify-center">
                        {topSellingProducts.map((product, idx) => {
                          const rankColors = [
                            'bg-[#D8A83B] text-[#081A0E]',
                            'bg-[#9CA3AF] text-[#081A0E]',
                            'bg-[#B4703E] text-white',
                          ];
                          return (
                            <button
                              key={product.id}
                              type="button"
                              onClick={() => openEditProduct(product)}
                              className="w-full text-left p-2.5 rounded-xl border border-[#173B24] bg-[#071B0F] hover:border-[#2E6E46] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-12 h-12 rounded-xl bg-[#FAF8F4] border border-[#245034] flex items-center justify-center shrink-0 overflow-hidden p-1">
                                  {product.customImage ? (
                                    <img
                                      src={product.customImage}
                                      alt={product.name}
                                      className="w-full h-full object-contain"
                                    />
                                  ) : (
                                    <ProductVisual visual={product.visual} className="w-10 h-10" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-white truncate">
                                    {product.name}
                                  </div>
                                  <div className="text-[11px] font-semibold text-[#4ADE80] mt-0.5 tabular-nums">
                                    {product.soldCount} sold · {formatPKR(product.price)}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`w-6 h-6 rounded-full text-xs font-extrabold inline-flex items-center justify-center shrink-0 tabular-nums ${
                                  rankColors[idx] || rankColors[2]
                                }`}
                              >
                                {idx + 1}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  </div>

                  {/* Bottom Row: Recent Orders Table + Pure Unani Medicines Promo Card */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    {/* Recent Orders Table */}
                    <section className="lg:col-span-8 rounded-2xl border border-[#1A4228] bg-gradient-to-b from-[#0A2515] to-[#07190E] overflow-hidden flex flex-col">
                      <div className="px-5 py-4 border-b border-[#163A23] flex items-center justify-between gap-3">
                        <h2 className="text-base font-bold text-white inline-flex items-center gap-2">
                          <ShoppingBag className="w-4 h-4 text-[#E5BC4A]" />
                          <span>Recent Orders</span>
                        </h2>
                        <button
                          type="button"
                          onClick={() => switchTab('orders')}
                          className="text-xs font-semibold text-[#E5BC4A] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <span>View All</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {orders.length === 0 ? (
                        <div className="p-8 text-center flex-1 flex flex-col items-center justify-center">
                          <p className="text-sm font-semibold text-white">No customer orders yet</p>
                          <p className="text-xs text-[#8EB098] mt-1">
                            Orders submitted from your storefront checkout will appear here immediately.
                          </p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-[#163A23] text-[11px] font-semibold text-[#8EB098]">
                                <th className="py-3 px-4">Order ID</th>
                                <th className="py-3 px-4">Customer</th>
                                <th className="py-3 px-4">Amount</th>
                                <th className="py-3 px-4">Status</th>
                                <th className="py-3 px-4">Date</th>
                                <th className="py-3 px-4 text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#12301D] text-xs">
                              {orders.slice(0, 5).map((order) => (
                                <tr key={order.orderRef} className="hover:bg-[#0D2B19]">
                                  <td className="py-3 px-4 font-bold text-white tabular-nums whitespace-nowrap">
                                    #{order.orderRef}
                                  </td>
                                  <td className="py-3 px-4 text-[#DCEAE0] whitespace-nowrap">
                                    {order.customerName}
                                  </td>
                                  <td className="py-3 px-4 font-bold text-white tabular-nums whitespace-nowrap">
                                    {formatPKR(order.total)}
                                  </td>
                                  <td className="py-3 px-4 whitespace-nowrap">
                                    <span
                                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getOrderStatusStyle(
                                        order.status
                                      )}`}
                                    >
                                      {order.status}
                                    </span>
                                  </td>
                                  <td className="py-3 px-4 text-[#A2C1AC] tabular-nums whitespace-nowrap">
                                    {formatShortDate(order.createdAt)}
                                  </td>
                                  <td className="py-3 px-4 text-right whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setExpandedOrderRef(order.orderRef);
                                        switchTab('orders');
                                      }}
                                      className="p-1.5 rounded-lg text-[#E5BC4A] hover:bg-[#164026] cursor-pointer"
                                      title="Inspect order"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </section>

                    {/* Botanical Apothecary Banner Card */}
                    <section className="lg:col-span-4 rounded-2xl border border-[#245937] bg-gradient-to-br from-[#0F3920] via-[#092414] to-[#06180E] p-5 sm:p-6 relative overflow-hidden flex flex-col justify-between">
                      <BotanicalLeafBackdrop className="absolute -top-4 -right-6 w-48 h-36 opacity-50" />
                      <div className="relative z-10 space-y-2 max-w-[230px]">
                        <h3 className="text-xl font-bold leading-snug text-[#F5D67B]">
                          Pure &amp; Natural Unani Medicines
                        </h3>
                        <p className="text-xs text-[#C7DDD0]">
                          Health is Wealth · Manage formulations, prices &amp; seasonal bundles live.
                        </p>
                      </div>

                      <div className="relative z-10 mt-5 flex items-end justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => switchTab('products')}
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C6932B] hover:brightness-105 text-[#081A0E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-[0_6px_18px_rgba(229,188,74,0.25)]"
                        >
                          <span>Manage Products</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <img
                          src="/assets/extracted/hero_products.png"
                          alt="Karar Matab Herbs"
                          className="w-32 h-24 object-contain shrink-0 -mr-2 -mb-2"
                        />
                      </div>
                    </section>
                  </div>
                </div>
              )}

              {/* ============== 2. PRODUCTS STUDIO ============== */}
              {tab === 'products' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-xl font-bold text-white">Products &amp; Herbal Catalog</h1>
                      <p className="text-xs text-[#8EB098] mt-0.5 tabular-nums">
                        Showing {filteredProducts.length} of {storefront.products.length} formulations
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="inline-flex rounded-xl border border-[#1F4A2E] bg-[#0A2213] p-0.5">
                        <button
                          type="button"
                          onClick={() => setProductViewMode('table')}
                          className={`p-1.5 rounded-lg cursor-pointer ${
                            productViewMode === 'table'
                              ? 'bg-[#E5BC4A] text-[#081A0E]'
                              : 'text-[#8EB098] hover:text-white'
                          }`}
                          title="Table view"
                        >
                          <List className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setProductViewMode('grid')}
                          className={`p-1.5 rounded-lg cursor-pointer ${
                            productViewMode === 'grid'
                              ? 'bg-[#E5BC4A] text-[#081A0E]'
                              : 'text-[#8EB098] hover:text-white'
                          }`}
                          title="Grid view"
                        >
                          <LayoutGrid className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={openNewProduct}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] text-[#081A0E] text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Product</span>
                      </button>
                    </div>
                  </div>

                  {/* Filters */}
                  <div className="bg-[#0A2213] border border-[#1A4228] rounded-2xl p-3.5 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-[#789F86] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder="Search by remedy name, subtitle, or ID..."
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#1F4A2E] bg-[#05140B] text-white placeholder-[#5B7E68] focus:outline-none focus:border-[#E5BC4A]"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={productCategoryFilter}
                        onChange={(e) => setProductCategoryFilter(e.target.value)}
                        className="px-3 py-2 text-xs font-semibold rounded-xl border border-[#1F4A2E] bg-[#05140B] text-white focus:outline-none focus:border-[#E5BC4A]"
                      >
                        <option value="all">All Categories</option>
                        {CATEGORY_OPTIONS.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </select>

                      <select
                        value={productSectionFilter}
                        onChange={(e) => setProductSectionFilter(e.target.value)}
                        className="px-3 py-2 text-xs font-semibold rounded-xl border border-[#1F4A2E] bg-[#05140B] text-white focus:outline-none focus:border-[#E5BC4A]"
                      >
                        <option value="all">All Sections</option>
                        <option value="bestseller">Bestsellers</option>
                        <option value="bundle">Bundles</option>
                        <option value="bulk">Bulk Herbs</option>
                        <option value="refill">Refills</option>
                      </select>
                    </div>
                  </div>

                  {filteredProducts.length === 0 ? (
                    <div className="bg-[#0A2213] border border-[#1A4228] rounded-2xl p-10 text-center space-y-3">
                      <p className="text-sm font-bold text-white">No matching products found</p>
                      <button
                        type="button"
                        onClick={() => {
                          setProductSearch('');
                          setProductCategoryFilter('all');
                          setProductSectionFilter('all');
                        }}
                        className="px-4 py-2 rounded-xl border border-[#245636] text-xs font-semibold text-white hover:bg-[#11311D] cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : productViewMode === 'table' ? (
                    <div className="bg-[#0A2213] border border-[#1A4228] rounded-2xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#163A23] bg-[#071A0E] text-[11px] font-semibold uppercase tracking-wider text-[#8EB098]">
                              <th className="py-3 px-4">Product</th>
                              <th className="py-3 px-4">Category · Section</th>
                              <th className="py-3 px-4">Pack</th>
                              <th className="py-3 px-4 text-right">Price</th>
                              <th className="py-3 px-4 text-right">Sold</th>
                              <th className="py-3 px-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#13331F] text-xs">
                            {filteredProducts.map((product) => (
                              <tr key={product.id} className="hover:bg-[#0E2B19]">
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-3 min-w-[230px]">
                                    <div className="w-11 h-11 rounded-lg bg-[#FAF8F4] border border-[#245636] flex items-center justify-center shrink-0 overflow-hidden">
                                      {product.customImage ? (
                                        <img
                                          src={product.customImage}
                                          alt={product.name}
                                          className="w-full h-full object-contain"
                                        />
                                      ) : (
                                        <ProductVisual
                                          visual={product.visual}
                                          className="w-9 h-9"
                                        />
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <div className="font-bold text-white truncate">
                                        {product.name}
                                      </div>
                                      <div className="text-[11px] text-[#8EB098] truncate">
                                        {product.subtitle}
                                        {product.badge ? ` · ${product.badge}` : ''}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-4 whitespace-nowrap">
                                  <span className="font-semibold text-[#E3EFE6]">
                                    {product.categoryLabel}
                                  </span>
                                  {' · '}
                                  <span className="capitalize text-[#8EB098]">
                                    {product.section || 'bestseller'}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-[#B4D0BE] whitespace-nowrap">
                                  {product.packSize}
                                </td>
                                <td className="py-3 px-4 text-right whitespace-nowrap tabular-nums">
                                  <div className="font-bold text-[#E5BC4A]">
                                    {formatPKR(product.price)}
                                  </div>
                                  {product.originalPrice && product.originalPrice > product.price && (
                                    <div className="text-[11px] text-[#7D9E88]">
                                      <span className="line-through">
                                        {formatPKR(product.originalPrice)}
                                      </span>
                                      {product.discountPercent ? ` (-${product.discountPercent}%)` : ''}
                                    </div>
                                  )}
                                </td>
                                <td className="py-3 px-4 text-right font-semibold text-[#4ADE80] tabular-nums whitespace-nowrap">
                                  {product.soldCount}
                                </td>
                                <td className="py-3 px-4 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => openEditProduct(product)}
                                      className="px-2.5 py-1.5 rounded-lg border border-[#245636] bg-[#0D2B19] hover:bg-[#143E24] text-[11px] font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Edit3 className="w-3 h-3 text-[#E5BC4A]" />
                                      <span>Edit</span>
                                    </button>
                                    {confirmDeleteId === product.id ? (
                                      <div className="inline-flex items-center gap-1">
                                        <button
                                          type="button"
                                          disabled={saving}
                                          onClick={() => handleDeleteProduct(product.id)}
                                          className="px-2 py-1.5 rounded-lg bg-[#DC2626] text-white text-[11px] font-bold cursor-pointer"
                                        >
                                          Confirm
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteId(null)}
                                          className="px-2 py-1.5 rounded-lg border border-[#245636] text-[11px] font-semibold text-[#A2C1AC] cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(product.id)}
                                        className="p-1.5 rounded-lg border border-[#612727] bg-[#2B1212] hover:bg-[#3F1919] text-[#FCA5A5] cursor-pointer"
                                        title="Delete product"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {filteredProducts.map((product) => (
                        <div
                          key={product.id}
                          className="bg-[#0A2213] border border-[#1A4228] rounded-2xl p-4 flex gap-3.5 items-start"
                        >
                          <div className="w-20 h-24 rounded-xl bg-[#FAF8F4] border border-[#245636] flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                            {product.customImage ? (
                              <img
                                src={product.customImage}
                                alt={product.name}
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <ProductVisual visual={product.visual} className="w-16 h-20" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[11px] font-semibold text-[#8EB098]">
                              {product.categoryLabel} · {product.section || 'bestseller'}
                            </div>
                            <h3 className="text-sm font-bold text-white truncate mt-0.5">
                              {product.name}
                            </h3>
                            <p className="text-xs text-[#8EB098] truncate">{product.subtitle}</p>
                            <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                              <span className="text-sm font-bold text-[#E5BC4A]">
                                {formatPKR(product.price)}
                              </span>
                              {product.originalPrice && product.originalPrice > product.price && (
                                <span className="text-xs line-through text-[#6E8E78]">
                                  {formatPKR(product.originalPrice)}
                                </span>
                              )}
                            </div>
                            <div className="mt-3 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditProduct(product)}
                                className="px-2.5 py-1.5 rounded-lg border border-[#245636] bg-[#0D2B19] hover:bg-[#143E24] text-[11px] font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3 text-[#E5BC4A]" />
                                <span>Edit</span>
                              </button>
                              {confirmDeleteId === product.id ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => handleDeleteProduct(product.id)}
                                    className="px-2 py-1.5 rounded-lg bg-[#DC2626] text-white text-[11px] font-bold cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-2 py-1.5 rounded-lg border border-[#245636] text-[11px] font-semibold text-[#A2C1AC] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(product.id)}
                                  className="px-2.5 py-1.5 rounded-lg border border-[#612727] bg-[#2B1212] hover:bg-[#3F1919] text-[#FCA5A5] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Delete</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ============== 3. HERO, DEALS & UPCOMING ============== */}
              {tab === 'hero' && (
                <div className="space-y-6">
                  <section className="bg-[#0A2213] border border-[#1A4228] rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#163A23] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-white">Hero Banner Slides</h2>
                        <p className="text-xs text-[#8EB098]">
                          Customize storefront headlines, starburst discount badge, and CTA labels
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleSaveHeroSlides}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] disabled:opacity-60 text-[#081A0E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Hero Slides</span>
                      </button>
                    </div>

                    <div className="p-5 space-y-5">
                      <div className="flex flex-wrap gap-2">
                        {heroSlidesDraft.map((slide, idx) => (
                          <button
                            key={slide.id}
                            type="button"
                            onClick={() => setActiveHeroIdx(idx)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                              activeHeroIdx === idx
                                ? 'bg-[#E5BC4A] text-[#081A0E] border-[#E5BC4A]'
                                : 'bg-[#05140B] text-[#A2C1AC] border-[#1F4A2E] hover:text-white'
                            }`}
                          >
                            Slide {idx + 1} · {slide.id}
                          </button>
                        ))}
                      </div>

                      {heroSlidesDraft[activeHeroIdx] && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                          <div className="lg:col-span-7 space-y-4">
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1.5">
                                Headline (use line break for 2 lines)
                              </label>
                              <textarea
                                rows={2}
                                value={heroSlidesDraft[activeHeroIdx].title}
                                onChange={(e) => {
                                  const next = [...heroSlidesDraft];
                                  next[activeHeroIdx] = {
                                    ...next[activeHeroIdx],
                                    title: e.target.value,
                                  };
                                  setHeroSlidesDraft(next);
                                }}
                                className="w-full px-3 py-2.5 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              />
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-[#CBE0D1] mb-1.5">
                                  Badge Top
                                </label>
                                <input
                                  value={heroSlidesDraft[activeHeroIdx].badgeTop}
                                  onChange={(e) => {
                                    const next = [...heroSlidesDraft];
                                    next[activeHeroIdx] = {
                                      ...next[activeHeroIdx],
                                      badgeTop: e.target.value,
                                    };
                                    setHeroSlidesDraft(next);
                                  }}
                                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#CBE0D1] mb-1.5">
                                  Badge Highlight
                                </label>
                                <input
                                  value={heroSlidesDraft[activeHeroIdx].badgeMain}
                                  onChange={(e) => {
                                    const next = [...heroSlidesDraft];
                                    next[activeHeroIdx] = {
                                      ...next[activeHeroIdx],
                                      badgeMain: e.target.value,
                                    };
                                    setHeroSlidesDraft(next);
                                  }}
                                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#CBE0D1] mb-1.5">
                                  Badge Bottom
                                </label>
                                <input
                                  value={heroSlidesDraft[activeHeroIdx].badgeBottom}
                                  onChange={(e) => {
                                    const next = [...heroSlidesDraft];
                                    next[activeHeroIdx] = {
                                      ...next[activeHeroIdx],
                                      badgeBottom: e.target.value,
                                    };
                                    setHeroSlidesDraft(next);
                                  }}
                                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-[#CBE0D1] mb-1.5">
                                  Primary CTA Button
                                </label>
                                <input
                                  value={heroSlidesDraft[activeHeroIdx].primaryCta}
                                  onChange={(e) => {
                                    const next = [...heroSlidesDraft];
                                    next[activeHeroIdx] = {
                                      ...next[activeHeroIdx],
                                      primaryCta: e.target.value,
                                    };
                                    setHeroSlidesDraft(next);
                                  }}
                                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#CBE0D1] mb-1.5">
                                  Secondary CTA Button
                                </label>
                                <input
                                  value={heroSlidesDraft[activeHeroIdx].secondaryCta}
                                  onChange={(e) => {
                                    const next = [...heroSlidesDraft];
                                    next[activeHeroIdx] = {
                                      ...next[activeHeroIdx],
                                      secondaryCta: e.target.value,
                                    };
                                    setHeroSlidesDraft(next);
                                  }}
                                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Live Storefront Banner Preview */}
                          <div className="lg:col-span-5 rounded-2xl bg-[#014024] text-white p-5 border border-[#286B43]">
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-3 min-w-0">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-[#E5BC4A]">
                                  Live Storefront Preview
                                </span>
                                <h3 className="text-xl font-bold leading-tight whitespace-pre-line text-white">
                                  {heroSlidesDraft[activeHeroIdx].title}
                                </h3>
                                <div className="flex flex-wrap gap-2 pt-1">
                                  <span className="px-3 py-1.5 rounded-full bg-[#E5BC4A] text-[#0B3D1F] text-[11px] font-bold">
                                    {heroSlidesDraft[activeHeroIdx].primaryCta}
                                  </span>
                                  <span className="px-3 py-1.5 rounded-full border border-white/30 text-white text-[11px] font-semibold">
                                    {heroSlidesDraft[activeHeroIdx].secondaryCta}
                                  </span>
                                </div>
                              </div>
                              <StarburstBadge
                                topText={heroSlidesDraft[activeHeroIdx].badgeTop}
                                mainText={heroSlidesDraft[activeHeroIdx].badgeMain}
                                bottomText={heroSlidesDraft[activeHeroIdx].badgeBottom}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </section>

                  <section className="bg-[#0A2213] border border-[#1A4228] rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#163A23] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-white">
                          Custom Remedy Basket Presets
                        </h2>
                        <p className="text-xs text-[#8EB098]">
                          Set bundle names, fixed basket prices, and default formulations
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleSavePresets}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] disabled:opacity-60 text-[#081A0E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Save Basket Deals</span>
                      </button>
                    </div>

                    <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                      {presetsDraft.map((preset, idx) => (
                        <div
                          key={preset.id}
                          className="p-4 rounded-xl border border-[#193F27] bg-[#06160C] space-y-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-[#FAF8F4] border border-[#245636] flex items-center justify-center shrink-0">
                              <ProductVisual visual={preset.visual} className="w-10 h-10" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-semibold text-[#E5BC4A]">
                                Preset #{idx + 1}
                              </div>
                              <div className="text-xs font-bold text-white truncate">
                                {preset.name}
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#CBE0D1] mb-1">
                              Basket Name
                            </label>
                            <input
                              value={preset.name}
                              onChange={(e) => {
                                const next = [...presetsDraft];
                                next[idx] = { ...next[idx], name: e.target.value };
                                setPresetsDraft(next);
                              }}
                              className="w-full px-3 py-2 text-xs rounded-lg bg-[#0B2314] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-semibold text-[#CBE0D1] mb-1">
                                Price (PKR)
                              </label>
                              <input
                                type="number"
                                min={100}
                                value={preset.price}
                                onChange={(e) => {
                                  const next = [...presetsDraft];
                                  next[idx] = {
                                    ...next[idx],
                                    price: Number(e.target.value) || 0,
                                  };
                                  setPresetsDraft(next);
                                }}
                                className="w-full px-3 py-2 text-xs rounded-lg bg-[#0B2314] border border-[#1F4A2E] text-white tabular-nums focus:outline-none focus:border-[#E5BC4A]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#CBE0D1] mb-1">
                                Visual Style
                              </label>
                              <select
                                value={preset.visual}
                                onChange={(e) => {
                                  const next = [...presetsDraft];
                                  next[idx] = {
                                    ...next[idx],
                                    visual: e.target.value as VisualStyle,
                                  };
                                  setPresetsDraft(next);
                                }}
                                className="w-full px-2.5 py-2 text-xs rounded-lg bg-[#0B2314] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              >
                                {VISUAL_OPTIONS.map((v) => (
                                  <option key={v.value} value={v.value}>
                                    {v.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <div className="text-[11px] font-semibold text-[#CBE0D1] mb-1.5">
                              Default Remedies ({preset.defaultProductIds.length} selected)
                            </div>
                            <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                              {storefront.products.slice(0, 12).map((p) => {
                                const selected = preset.defaultProductIds.includes(p.id);
                                return (
                                  <label
                                    key={p.id}
                                    className="flex items-center gap-2 text-[11px] text-[#A2C1AC] cursor-pointer hover:text-white"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={selected}
                                      onChange={(e) => {
                                        const next = [...presetsDraft];
                                        const currentIds = next[idx].defaultProductIds;
                                        next[idx] = {
                                          ...next[idx],
                                          defaultProductIds: e.target.checked
                                            ? [...currentIds, p.id]
                                            : currentIds.filter((id) => id !== p.id),
                                        };
                                        setPresetsDraft(next);
                                      }}
                                      className="accent-[#E5BC4A]"
                                    />
                                    <span className="truncate">{p.name}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="bg-[#0A2213] border border-[#1A4228] rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#163A23] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-white">Upcoming Formulations</h2>
                        <p className="text-xs text-[#8EB098]">
                          Items showcased in the Coming Soon section
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setUpcomingDraft((prev) => [
                              ...prev,
                              {
                                id: `upcoming-${Date.now()}`,
                                name: 'New Herbal Formulation',
                                visual: 'qurs',
                              },
                            ])
                          }
                          className="px-3 py-2 rounded-xl border border-[#1F4A2E] bg-[#05140B] hover:bg-[#0D2B19] text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#E5BC4A]" />
                          <span>Add Slot</span>
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={handleSaveUpcoming}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] disabled:opacity-60 text-[#081A0E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save Upcoming</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {upcomingDraft.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl border border-[#193F27] bg-[#06160C] space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#E5BC4A]">
                              Slot #{idx + 1}
                            </span>
                            {upcomingDraft.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setUpcomingDraft((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="text-[#FCA5A5] hover:opacity-80 cursor-pointer"
                                title="Remove slot"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <input
                            value={item.name}
                            onChange={(e) => {
                              const next = [...upcomingDraft];
                              next[idx] = { ...next[idx], name: e.target.value };
                              setUpcomingDraft(next);
                            }}
                            className="w-full px-3 py-2 text-xs rounded-lg bg-[#0B2314] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                          />
                          <select
                            value={item.visual}
                            onChange={(e) => {
                              const next = [...upcomingDraft];
                              next[idx] = {
                                ...next[idx],
                                visual: e.target.value as VisualStyle,
                              };
                              setUpcomingDraft(next);
                            }}
                            className="w-full px-3 py-2 text-xs rounded-lg bg-[#0B2314] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                          >
                            {VISUAL_OPTIONS.map((v) => (
                              <option key={v.value} value={v.value}>
                                {v.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {/* ============== 4. ORDERS & COURIER ============== */}
              {tab === 'orders' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-xl font-bold text-white">
                        Customer Orders &amp; Courier Dispatch
                      </h1>
                      <p className="text-xs text-[#8EB098] mt-0.5 tabular-nums">
                        {filteredOrders.length} orders displayed · Total{' '}
                        {formatPKR(
                          filteredOrders.reduce((s, o) => s + (Number(o.total) || 0), 0)
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={filteredOrders.length === 0}
                      onClick={handleExportOrdersCsv}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#245636] bg-[#0A2213] hover:bg-[#11311D] disabled:opacity-50 text-xs font-semibold text-white cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5 text-[#E5BC4A]" />
                      <span>Export Orders CSV</span>
                    </button>
                  </div>

                  <div className="bg-[#0A2213] border border-[#1A4228] rounded-2xl p-3.5 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', ...ORDER_STATUSES] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setOrderStatusFilter(status)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                            orderStatusFilter === status
                              ? 'bg-[#E5BC4A] text-[#081A0E] border-[#E5BC4A]'
                              : 'bg-[#05140B] text-[#A2C1AC] border-[#1F4A2E] hover:text-white'
                          }`}
                        >
                          {status === 'all' ? 'All Orders' : status}
                        </button>
                      ))}
                    </div>
                    <div className="relative w-full lg:w-72">
                      <Search className="w-4 h-4 text-[#789F86] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search ref, customer, phone, city..."
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#1F4A2E] bg-[#05140B] text-white placeholder-[#5B7E68] focus:outline-none focus:border-[#E5BC4A]"
                      />
                    </div>
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="bg-[#0A2213] border border-[#1A4228] rounded-2xl p-10 text-center space-y-2">
                      <p className="text-sm font-bold text-white">No matching orders</p>
                      <p className="text-xs text-[#8EB098]">
                        Orders placed on the public storefront will appear here for courier dispatch.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-[#0A2213] border border-[#1A4228] rounded-2xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#163A23] bg-[#071A0E] text-[11px] font-semibold uppercase tracking-wider text-[#8EB098]">
                              <th className="py-3 px-4">Order Ref</th>
                              <th className="py-3 px-4">Customer &amp; Contact</th>
                              <th className="py-3 px-4">Payment</th>
                              <th className="py-3 px-4 text-right">Total</th>
                              <th className="py-3 px-4">Order Progress</th>
                              <th className="py-3 px-4 text-right">Receipt</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#13331F] text-xs">
                            {filteredOrders.map((order) => {
                              const expanded = expandedOrderRef === order.orderRef;
                              const paymentStatus = getOrderPaymentStatus(order);
                              const isPaid = paymentStatus === 'Paid';
                              const currentLocation =
                                order.trackingLocation ||
                                getDefaultTrackingLocation(order.status, order.city);
                              const draftLoc =
                                locationDrafts[order.orderRef] ?? currentLocation;

                              return (
                                <React.Fragment key={order.orderRef}>
                                  <tr className="hover:bg-[#0E2B19]">
                                    <td className="py-3.5 px-4 tabular-nums whitespace-nowrap">
                                      <div className="font-bold text-[#E5BC4A]">#{order.orderRef}</div>
                                      <div className="text-[11px] text-[#8EB098]">
                                        {formatShortDate(order.createdAt)}
                                      </div>
                                    </td>
                                    <td className="py-3.5 px-4">
                                      <div className="font-bold text-white">{order.customerName}</div>
                                      <div className="text-[11px] text-[#8EB098] tabular-nums">
                                        {order.phone} · {order.city}
                                      </div>
                                    </td>
                                    <td className="py-3.5 px-4 whitespace-nowrap">
                                      <div className="flex items-center gap-2">
                                        <span className="text-[11px] text-[#B4D0BE] capitalize">
                                          {order.deliveryMethod} · {order.paymentMethod.toUpperCase()}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleOrderUpdate(
                                              order.orderRef,
                                              { paymentStatus: isPaid ? 'Pending' : 'Paid' },
                                              `Order #${order.orderRef} payment marked ${isPaid ? 'Pending' : 'Paid'}.`
                                            )
                                          }
                                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                                            isPaid
                                              ? 'bg-[#175B32] text-[#86EFAC] hover:bg-[#1E7541]'
                                              : 'bg-[#4B370E] text-[#FCD34D] hover:bg-[#664A12]'
                                          }`}
                                          title="Click to toggle Paid / Pending"
                                        >
                                          {isPaid ? 'Paid' : 'Pending'}
                                        </button>
                                      </div>
                                    </td>
                                    <td className="py-3.5 px-4 text-right font-bold text-white tabular-nums whitespace-nowrap">
                                      {formatPKR(order.total)}
                                      <div className="text-[11px] font-normal text-[#8EB098]">
                                        {order.items.length} item(s)
                                      </div>
                                    </td>
                                    <td className="py-3.5 px-4">
                                      <select
                                        value={order.status}
                                        onChange={(e) =>
                                          handleOrderUpdate(
                                            order.orderRef,
                                            { status: e.target.value as OrderRecord['status'] },
                                            `Order #${order.orderRef} marked ${e.target.value}.`
                                          )
                                        }
                                        className="px-2.5 py-1.5 rounded-lg border border-[#1F4A2E] bg-[#05140B] text-xs font-semibold text-white focus:outline-none focus:border-[#E5BC4A] cursor-pointer"
                                      >
                                        {ORDER_STATUSES.map((st) => (
                                          <option key={st} value={st}>
                                            {st}
                                          </option>
                                        ))}
                                      </select>
                                    </td>
                                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setExpandedOrderRef(expanded ? null : order.orderRef)
                                        }
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#245636] bg-[#0D2B19] hover:bg-[#143E24] text-[11px] font-semibold text-white cursor-pointer"
                                      >
                                        <span>{expanded ? 'Close' : 'Inspect'}</span>
                                        {expanded ? (
                                          <ChevronUp className="w-3.5 h-3.5" />
                                        ) : (
                                          <ChevronDown className="w-3.5 h-3.5" />
                                        )}
                                      </button>
                                    </td>
                                  </tr>

                                  {expanded && (
                                    <tr className="bg-[#06160C]">
                                      <td colSpan={6} className="p-4 border-t border-[#163A23]">
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                          <div className="md:col-span-5 space-y-3 text-xs">
                                            <div className="space-y-1">
                                              <div className="font-bold text-[#E5BC4A] flex items-center gap-1.5">
                                                <MapPin className="w-3.5 h-3.5" />
                                                <span>Shipping Address &amp; ETA</span>
                                              </div>
                                              <p className="text-[#E3EFE6]">
                                                {order.address}, {order.city}
                                                {order.postalCode ? ` (${order.postalCode})` : ''}
                                              </p>
                                              {order.email && (
                                                <p className="text-[#8EB098]">Email: {order.email}</p>
                                              )}
                                              {order.notes && (
                                                <p className="text-[#D1E3D7] bg-[#0B2314] p-2.5 rounded-lg border border-[#1B4229]">
                                                  Note: {order.notes}
                                                </p>
                                              )}
                                              <p className="text-[#8EB098]">
                                                ETA: {order.estimatedDelivery} &middot;{' '}
                                                {getPaymentMethodLabel(order.paymentMethod)} (
                                                <strong className={isPaid ? 'text-[#4ADE80]' : 'text-[#FCD34D]'}>
                                                  {isPaid ? 'PAID' : 'NOT PAID YET'}
                                                </strong>
                                                )
                                              </p>
                                            </div>

                                            {/* Live Courier Location Editor */}
                                            <div className="bg-[#0B2314] border border-[#1B4229] rounded-xl p-3 space-y-2">
                                              <div className="font-bold text-white flex items-center gap-1.5">
                                                <Truck className="w-3.5 h-3.5 text-[#E5BC4A]" />
                                                <span>Live Parcel Checkpoint / Location</span>
                                              </div>
                                              <div className="flex gap-2">
                                                <input
                                                  type="text"
                                                  value={draftLoc}
                                                  onChange={(e) =>
                                                    setLocationDrafts((prev) => ({
                                                      ...prev,
                                                      [order.orderRef]: e.target.value,
                                                    }))
                                                  }
                                                  placeholder="e.g. Dispatched via TCS Lahore Hub"
                                                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#1F4A2E] bg-[#05140B] text-xs text-white focus:outline-none focus:border-[#E5BC4A]"
                                                />
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    handleOrderUpdate(
                                                      order.orderRef,
                                                      { trackingLocation: draftLoc },
                                                      `Location updated for #${order.orderRef}.`
                                                    )
                                                  }
                                                  className="px-3 py-1.5 rounded-lg bg-[#E5BC4A] hover:bg-[#D4AA3A] text-[#082213] text-[11px] font-bold cursor-pointer shrink-0"
                                                >
                                                  Save
                                                </button>
                                              </div>
                                            </div>
                                          </div>

                                          <div className="md:col-span-7 space-y-2 text-xs">
                                            <div className="flex items-center justify-between gap-2">
                                              <span className="font-bold text-white">
                                                Itemized Receipt ({order.items.reduce((s, i) => s + i.quantity, 0)} units)
                                              </span>
                                              <button
                                                type="button"
                                                onClick={() => downloadOrderReceipt(order)}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#245636] bg-[#0D2B19] hover:bg-[#143E24] text-[11px] font-semibold text-[#E5BC4A] cursor-pointer"
                                              >
                                                <Download className="w-3 h-3" />
                                                <span>Download Receipt</span>
                                              </button>
                                            </div>
                                            <div className="bg-[#0B2314] border border-[#1B4229] rounded-xl divide-y divide-[#153922]">
                                              {order.items.map((item, idx) => (
                                                <div
                                                  key={`${item.id}-${idx}`}
                                                  className="px-3 py-2 flex items-center justify-between gap-2"
                                                >
                                                  <div>
                                                    <span className="font-semibold text-white">
                                                      {item.name}
                                                    </span>{' '}
                                                    <span className="text-[#8EB098] tabular-nums">
                                                      × {item.quantity} ({formatPKR(item.price)})
                                                    </span>
                                                  </div>
                                                  <div className="font-bold text-[#E5BC4A] tabular-nums">
                                                    {formatPKR(item.price * item.quantity)}
                                                  </div>
                                                </div>
                                              ))}
                                              <div className="px-3 py-2.5 bg-[#071A0E] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8EB098] tabular-nums">
                                                <span>
                                                  Subtotal: {formatPKR(order.subtotal)} · Discount:{' '}
                                                  {formatPKR(order.discountAmount)} · Delivery:{' '}
                                                  {formatPKR(order.deliveryFee)}
                                                </span>
                                                <span className="text-xs font-bold text-[#4ADE80]">
                                                  Total: {formatPKR(order.total)} ({isPaid ? 'PAID' : 'DUE ON DELIVERY'})
                                                </span>
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </td>
                                    </tr>
                                  )}
                                </React.Fragment>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ============== 5. CONSULTS & SUBSCRIBERS ============== */}
              {tab === 'consults' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <section className="lg:col-span-7 bg-[#0A2213] border border-[#1A4228] rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#163A23] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-white">
                          Hakeem Consultations ({filteredConsults.length})
                        </h2>
                        <p className="text-xs text-[#8EB098]">
                          Patient inquiries submitted from Remedy Session forms
                        </p>
                      </div>
                      <div className="inline-flex rounded-xl border border-[#1F4A2E] bg-[#05140B] p-0.5 shrink-0">
                        {(['all', 'Pending', 'Reviewed'] as const).map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setConsultFilter(status)}
                            className={`px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                              consultFilter === status
                                ? 'bg-[#E5BC4A] text-[#081A0E]'
                                : 'text-[#8EB098] hover:text-white'
                            }`}
                          >
                            {status === 'all' ? 'All' : status}
                          </button>
                        ))}
                      </div>
                    </div>

                    {filteredConsults.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#8EB098]">
                        No Hakeem consultations in this view.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#13331F]">
                        {filteredConsults.map((c) => (
                          <div key={c.id} className="p-5 space-y-2.5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="text-sm font-bold text-white">{c.name}</div>
                                <div className="text-xs text-[#8EB098] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                                  <span className="font-semibold text-[#E5BC4A]">{c.concern}</span>
                                  <span>·</span>
                                  <a
                                    href={`tel:${c.phone}`}
                                    className="inline-flex items-center gap-1 tabular-nums hover:text-white"
                                  >
                                    <Phone className="w-3 h-3" />
                                    {c.phone}
                                  </a>
                                  <span>·</span>
                                  <span className="inline-flex items-center gap-1 tabular-nums">
                                    <Clock className="w-3 h-3" />
                                    {formatShortDate(c.createdAt)}
                                  </span>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  handleConsultStatus(
                                    c.id,
                                    c.status === 'Pending' ? 'Reviewed' : 'Pending'
                                  )
                                }
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
                                  c.status === 'Pending'
                                    ? 'border-[#785119] bg-[#422B0D] text-[#FCD34D] hover:bg-[#573912]'
                                    : 'border-[#227645] bg-[#124B29] text-[#5EEAD4] hover:bg-[#175D34]'
                                }`}
                              >
                                {c.status === 'Pending' ? 'Mark Reviewed' : 'Reviewed · Reopen'}
                              </button>
                            </div>
                            {c.notes && (
                              <p className="text-xs text-[#D1E3D7] bg-[#06160C] border border-[#193F27] rounded-xl p-3 leading-relaxed">
                                {c.notes}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  <section className="lg:col-span-5 bg-[#0A2213] border border-[#1A4228] rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#163A23] flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-white inline-flex items-center gap-2">
                          <Mail className="w-4 h-4 text-[#E5BC4A]" />
                          <span>Subscribers ({filteredSubscribers.length})</span>
                        </h2>
                        <p className="text-xs text-[#8EB098]">Newsletter signups</p>
                      </div>
                      <button
                        type="button"
                        disabled={filteredSubscribers.length === 0}
                        onClick={handleExportSubscribersCsv}
                        className="px-3 py-1.5 rounded-xl border border-[#245636] bg-[#05140B] hover:bg-[#0D2B19] disabled:opacity-50 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Download className="w-3.5 h-3.5 text-[#E5BC4A]" />
                        <span>CSV</span>
                      </button>
                    </div>

                    <div className="p-3 border-b border-[#13331F]">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-[#789F86] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={subscriberSearch}
                          onChange={(e) => setSubscriberSearch(e.target.value)}
                          placeholder="Filter by email..."
                          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#1F4A2E] bg-[#05140B] text-white placeholder-[#5B7E68] focus:outline-none focus:border-[#E5BC4A]"
                        />
                      </div>
                    </div>

                    {filteredSubscribers.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#8EB098]">
                        No newsletter subscribers recorded yet.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#13331F] max-h-[480px] overflow-y-auto">
                        {filteredSubscribers.map((sub) => (
                          <div
                            key={sub.email}
                            className="px-5 py-3 flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="font-semibold text-white truncate">{sub.email}</span>
                            <span className="text-[11px] text-[#8EB098] tabular-nums whitespace-nowrap shrink-0">
                              {formatShortDate(sub.subscribedAt)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* ============== 6. HIKMAT BLOG STUDIO ============== */}
              {tab === 'blog' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h1 className="text-xl font-bold text-white">Hikmat Journal Studio</h1>
                      <p className="text-xs text-[#8EB098]">
                        Write Unani educational guides linked to catalog formulations
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const created: BlogArticle = {
                            id: `article-${Date.now()}`,
                            title: 'New Unani Wellness Guide',
                            category: 'Hikmat Insights',
                            readTime: '4 min read',
                            body: [
                              'Write your Unani educational introduction and traditional formulation overview here.',
                              'Add a second paragraph separated by a blank line.',
                            ],
                            recommendedProductId: storefront.products[0]?.id || '',
                          };
                          setBlogDraft((prev) => [...prev, created]);
                          setActiveArticleId(created.id);
                        }}
                        className="px-3.5 py-2 rounded-xl border border-[#245636] bg-[#0A2213] hover:bg-[#11311D] text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#E5BC4A]" />
                        <span>New Article</span>
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleSaveBlog}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] disabled:opacity-60 text-[#081A0E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Publish Articles</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div className="lg:col-span-4 bg-[#0A2213] border border-[#1A4228] rounded-2xl overflow-hidden">
                      <div className="px-4 py-3 border-b border-[#163A23] text-xs font-bold text-white">
                        Articles ({blogDraft.length})
                      </div>
                      {blogDraft.length === 0 ? (
                        <div className="p-6 text-center text-xs text-[#8EB098]">
                          No articles yet. Create your first article.
                        </div>
                      ) : (
                        <div className="divide-y divide-[#13331F]">
                          {blogDraft.map((article) => {
                            const selected = activeArticle?.id === article.id;
                            return (
                              <button
                                key={article.id}
                                type="button"
                                onClick={() => {
                                  setActiveArticleId(article.id);
                                  setConfirmDeleteBlogId(null);
                                }}
                                className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                                  selected ? 'bg-[#133B22]' : 'hover:bg-[#0E2B19]'
                                }`}
                              >
                                <div className="text-[11px] font-semibold text-[#E5BC4A]">
                                  {article.category} · {article.readTime}
                                </div>
                                <div className="text-xs font-bold text-white mt-0.5 line-clamp-2">
                                  {article.title}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-8 bg-[#0A2213] border border-[#1A4228] rounded-2xl p-5 sm:p-6">
                      {!activeArticle ? (
                        <div className="p-8 text-center text-xs text-[#8EB098]">
                          Select an article from the list or create a new one.
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#163A23]">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#E5BC4A]">
                              Editing Article
                            </span>
                            {confirmDeleteBlogId === activeArticle.id ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const remaining = blogDraft.filter(
                                      (a) => a.id !== activeArticle.id
                                    );
                                    setBlogDraft(remaining);
                                    setActiveArticleId(remaining[0]?.id || null);
                                    setConfirmDeleteBlogId(null);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteBlogId(null)}
                                  className="px-2.5 py-1 rounded-lg border border-[#245636] text-xs font-semibold text-[#A2C1AC] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteBlogId(activeArticle.id)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#FCA5A5] hover:underline cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete Article</span>
                              </button>
                            )}
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                              Article Title
                            </label>
                            <input
                              value={activeArticle.title}
                              onChange={(e) =>
                                setBlogDraft((prev) =>
                                  prev.map((a) =>
                                    a.id === activeArticle.id
                                      ? { ...a, title: e.target.value }
                                      : a
                                  )
                                )
                              }
                              className="w-full px-3 py-2 text-sm font-semibold rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                                Category
                              </label>
                              <input
                                value={activeArticle.category}
                                onChange={(e) =>
                                  setBlogDraft((prev) =>
                                    prev.map((a) =>
                                      a.id === activeArticle.id
                                        ? { ...a, category: e.target.value }
                                        : a
                                    )
                                  )
                                }
                                className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                                Read Time
                              </label>
                              <input
                                value={activeArticle.readTime}
                                onChange={(e) =>
                                  setBlogDraft((prev) =>
                                    prev.map((a) =>
                                      a.id === activeArticle.id
                                        ? { ...a, readTime: e.target.value }
                                        : a
                                    )
                                  )
                                }
                                className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                                Recommended Product
                              </label>
                              <select
                                value={activeArticle.recommendedProductId}
                                onChange={(e) =>
                                  setBlogDraft((prev) =>
                                    prev.map((a) =>
                                      a.id === activeArticle.id
                                        ? { ...a, recommendedProductId: e.target.value }
                                        : a
                                    )
                                  )
                                }
                                className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              >
                                {storefront.products.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                              Article Paragraphs (separate paragraphs with a blank line)
                            </label>
                            <textarea
                              rows={10}
                              value={activeArticle.body.join('\n\n')}
                              onChange={(e) =>
                                setBlogDraft((prev) =>
                                  prev.map((a) =>
                                    a.id === activeArticle.id
                                      ? {
                                          ...a,
                                          body: e.target.value.split(/\n\s*\n/),
                                        }
                                      : a
                                  )
                                )
                              }
                              className="w-full px-3 py-2.5 text-xs leading-relaxed rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ============== 3B. ROOMS BUILDER (ADD / EDIT / ANIMATE ROOMS) ============== */}
              {tab === 'rooms' && (
                <div className="space-y-6">
                  <div className="bg-[#0A2213] border border-[#1A4228] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-white flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[#E5BC4A]" />
                        <span>Dynamic Website Rooms Builder</span>
                      </h2>
                      <p className="text-xs text-[#8EB098] mt-1">
                        Add custom rooms or showcase sections anywhere on your website with images, embedded videos, CTAs, and per-room animation links.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openNewRoom}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] text-[#081A0E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Room</span>
                    </button>
                  </div>

                  {roomsList.length === 0 ? (
                    <div className="bg-[#0A2213] border border-dashed border-[#245636] rounded-2xl p-10 text-center">
                      <Layers className="w-10 h-10 text-[#E5BC4A] mx-auto mb-3 opacity-80" />
                      <h3 className="text-sm font-bold text-white">No Custom Rooms Added Yet</h3>
                      <p className="text-xs text-[#8EB098] max-w-md mx-auto mt-1">
                        Create showcase rooms such as Hakeem Consultation Hall, Pure Shilajit Lab, Herbal Oils Corner, or Seasonal Remedy Room.
                      </p>
                      <button
                        type="button"
                        onClick={openNewRoom}
                        className="mt-4 px-4 py-2 rounded-xl bg-[#113A24] hover:bg-[#195234] text-[#E5BC4A] border border-[#2C6B43] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create First Room</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {roomsList.map((room) => (
                        <div
                          key={room.id}
                          className="bg-[#0A2213] border border-[#1A4228] rounded-2xl p-4 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  {room.badge && (
                                    <span className="px-2 py-0.5 rounded-md bg-[#E5BC4A]/15 text-[#E5BC4A] border border-[#E5BC4A]/35 text-[10px] font-bold">
                                      {room.badge}
                                    </span>
                                  )}
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                      room.visible
                                        ? 'bg-[#16B753]/20 text-[#4ADE80]'
                                        : 'bg-[#3F1D1D] text-[#FCA5A5]'
                                    }`}
                                  >
                                    {room.visible ? 'Live on Website' : 'Hidden'}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-[#05140B] border border-[#1F4A2E] text-[10px] text-[#9BC0A7] capitalize">
                                    {room.layoutTheme} Theme
                                  </span>
                                </div>
                                <h3 className="text-sm font-bold text-white mt-1.5 truncate">
                                  {room.title}
                                </h3>
                                <p className="text-xs text-[#9BBCA6] truncate">{room.subtitle}</p>
                              </div>
                            </div>

                            {room.imageUrl && (
                              <div className="w-full h-36 rounded-xl overflow-hidden bg-[#05140B] border border-[#193F27]">
                                <img
                                  src={room.imageUrl}
                                  alt={room.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}

                            {room.videoUrl && (
                              <VideoPlayerFrame
                                videoUrl={room.videoUrl}
                                title={room.title}
                                posterUrl={room.imageUrl}
                                className="w-full aspect-video rounded-xl overflow-hidden bg-black border border-[#193F27]"
                              />
                            )}

                            {room.description && (
                              <p className="text-xs text-[#CBE0D1] line-clamp-2">{room.description}</p>
                            )}

                            {room.animationLink && (
                              <div className="px-3 py-2 rounded-xl bg-[#05140B] border border-[#1F4A2E] flex items-center gap-2 text-[11px] text-[#E5BC4A]">
                                <Wand2 className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">
                                  Animation: {room.animationPreset || 'neon-glow-pulse'} ({room.animationLink})
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="pt-3 border-t border-[#163A23] flex items-center justify-between gap-2">
                            <span className="text-[11px] text-[#8EB098]">
                              ID: <code className="text-[#CBE0D1]">{room.id}</code>
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditRoom(room)}
                                className="px-3 py-1.5 rounded-lg bg-[#113A24] hover:bg-[#195234] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteRoom(room.id)}
                                className="px-3 py-1.5 rounded-lg bg-[#3B1717] hover:bg-[#521F1F] text-[#FCA5A5] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Room Create/Edit Form Drawer */}
                  {editingRoom && (
                    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-[2px]">
                      <div className="w-full max-w-xl bg-[#071A0E] border-l border-[#1C472C] h-full flex flex-col shadow-2xl">
                        <div className="px-6 py-4 bg-[#0B2415] border-b border-[#1A4228] flex items-center justify-between gap-3">
                          <div>
                            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E5BC4A]">
                              {isNewRoom ? 'Create Showcase Room' : 'Edit Room'}
                            </div>
                            <h3 className="text-base font-bold text-white truncate">
                              {editingRoom.title || 'New Website Room'}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => setEditingRoom(null)}
                            className="p-2 rounded-lg border border-[#245636] text-[#A2C1AC] hover:text-white cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <form onSubmit={handleSaveRoom} className="flex-1 overflow-y-auto p-6 space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                                Room Title *
                              </label>
                              <input
                                required
                                value={editingRoom.title || ''}
                                onChange={(e) => setEditingRoom({ ...editingRoom, title: e.target.value })}
                                placeholder="e.g. Royal Hikmat Consultation Hall"
                                className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                                Subtitle / Tagline
                              </label>
                              <input
                                value={editingRoom.subtitle || ''}
                                onChange={(e) => setEditingRoom({ ...editingRoom, subtitle: e.target.value })}
                                placeholder="e.g. Authentic Sun-Dried Jari Bootiyan"
                                className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                              Room Description
                            </label>
                            <textarea
                              rows={3}
                              value={editingRoom.description || ''}
                              onChange={(e) =>
                                setEditingRoom({ ...editingRoom, description: e.target.value })
                              }
                              placeholder="Describe what visitors experience inside this room..."
                              className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                                Theme Style
                              </label>
                              <select
                                value={editingRoom.layoutTheme || 'emerald'}
                                onChange={(e) =>
                                  setEditingRoom({
                                    ...editingRoom,
                                    layoutTheme: e.target.value as RoomLayoutTheme,
                                  })
                                }
                                className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              >
                                <option value="emerald">Deep Emerald</option>
                                <option value="cream">Warm Cream</option>
                                <option value="gold">Royal Gold</option>
                                <option value="obsidian">Obsidian Dark</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                                Badge Tag
                              </label>
                              <input
                                value={editingRoom.badge || ''}
                                onChange={(e) => setEditingRoom({ ...editingRoom, badge: e.target.value })}
                                placeholder="e.g. VIP Room"
                                className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              />
                            </div>
                            <div className="flex items-end pb-2">
                              <label className="inline-flex items-center gap-2 text-xs font-semibold text-white cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={editingRoom.visible !== false}
                                  onChange={(e) =>
                                    setEditingRoom({ ...editingRoom, visible: e.target.checked })
                                  }
                                  className="rounded accent-[#E5BC4A]"
                                />
                                <span>Visible on Store</span>
                              </label>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                                Room Image URL
                              </label>
                              <input
                                value={editingRoom.imageUrl || ''}
                                onChange={(e) => setEditingRoom({ ...editingRoom, imageUrl: e.target.value })}
                                placeholder="https://... or /assets/..."
                                className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                                Room Video URL (MP4 / YouTube / Vimeo)
                              </label>
                              <input
                                value={editingRoom.videoUrl || ''}
                                onChange={(e) => setEditingRoom({ ...editingRoom, videoUrl: e.target.value })}
                                placeholder="https://youtube.com/... or .mp4"
                                className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                                Button Label
                              </label>
                              <input
                                value={editingRoom.ctaLabel || ''}
                                onChange={(e) => setEditingRoom({ ...editingRoom, ctaLabel: e.target.value })}
                                placeholder="Explore Remedies"
                                className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                                Button Opens Page
                              </label>
                              <select
                                value={editingRoom.ctaPage || 'remedies'}
                                onChange={(e) =>
                                  setEditingRoom({
                                    ...editingRoom,
                                    ctaPage: e.target.value as StoreRoom['ctaPage'],
                                  })
                                }
                                className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              >
                                <option value="remedies">Herbal Remedies</option>
                                <option value="herbs">Jari Bootiyan</option>
                                <option value="baskets">Custom Baskets</option>
                                <option value="deals">Combo Deals</option>
                                <option value="consult">Hakeem Consult</option>
                                <option value="blog">Hikmat Blog</option>
                                <option value="about">About &amp; Support</option>
                              </select>
                            </div>
                          </div>

                          {/* Per-Room Animation Link Box */}
                          <div className="p-4 rounded-xl bg-[#05140B] border border-[#245636] space-y-3">
                            <div className="text-xs font-bold text-[#E5BC4A] flex items-center gap-1.5">
                              <Wand2 className="w-3.5 h-3.5" />
                              <span>Room Animation Link (Your Room Words &amp; Letters Stay Intact)</span>
                            </div>
                            <input
                              value={editingRoom.animationLink || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                const resolved = val.trim() ? resolveAnimationFromLink(val, 'room') : null;
                                setEditingRoom({
                                  ...editingRoom,
                                  animationLink: val,
                                  animationPreset: resolved?.preset || editingRoom.animationPreset,
                                  glowColor: resolved?.glowColor || editingRoom.glowColor,
                                });
                              }}
                              placeholder="Paste animation URL e.g. https://pin.it/..."
                              className="w-full px-3 py-2 text-xs rounded-xl bg-[#092012] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                            />
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[11px] text-[#9BBCA6] mb-1">
                                  Motion Effect Style
                                </label>
                                <select
                                  value={editingRoom.animationPreset || 'neon-glow-pulse'}
                                  onChange={(e) =>
                                    setEditingRoom({
                                      ...editingRoom,
                                      animationPreset: e.target.value as AnimationPresetId,
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-[#092012] border border-[#1F4A2E] text-white"
                                >
                                  {ANIMATION_PRESET_OPTIONS.map((opt) => (
                                    <option key={opt.id} value={opt.id}>
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-[11px] text-[#9BBCA6] mb-1">
                                  Title Text Scope
                                </label>
                                <select
                                  value={editingRoom.animationScope || 'letter'}
                                  onChange={(e) =>
                                    setEditingRoom({
                                      ...editingRoom,
                                      animationScope: e.target.value as AnimationScope,
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-[#092012] border border-[#1F4A2E] text-white"
                                >
                                  <option value="letter">Letter by Letter</option>
                                  <option value="word">Word by Word</option>
                                  <option value="line">Line by Line</option>
                                  <option value="element">Entire Room Card</option>
                                </select>
                              </div>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-[#163A23] flex justify-end gap-2.5">
                            <button
                              type="button"
                              onClick={() => setEditingRoom(null)}
                              className="px-4 py-2 rounded-xl border border-[#245636] text-xs font-semibold text-[#A2C1AC] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={saving}
                              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] text-[#081A0E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{saving ? 'Saving...' : isNewRoom ? 'Create Room' : 'Save Room'}</span>
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ============== 3C. VIDEOS MANAGER (ADD / EMBED / ASSIGN VIDEOS) ============== */}
              {tab === 'videos' && (
                <div className="space-y-6">
                  <div className="bg-[#0A2213] border border-[#1A4228] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-base font-bold text-white flex items-center gap-2">
                        <Video className="w-4 h-4 text-[#E5BC4A]" />
                        <span>Storefront &amp; Room Videos Manager</span>
                      </h2>
                      <p className="text-xs text-[#8EB098] mt-1">
                        Add MP4/WebM videos, YouTube links, or Vimeo links directly to the storefront Video Showcase or inside any custom Room.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openNewVideo}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] text-[#081A0E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Video</span>
                    </button>
                  </div>

                  {videosList.length === 0 ? (
                    <div className="bg-[#0A2213] border border-dashed border-[#245636] rounded-2xl p-10 text-center">
                      <Video className="w-10 h-10 text-[#E5BC4A] mx-auto mb-3 opacity-80" />
                      <h3 className="text-sm font-bold text-white">No Videos Added Yet</h3>
                      <p className="text-xs text-[#8EB098] max-w-md mx-auto mt-1">
                        Paste any YouTube, Vimeo, or direct `.mp4` video link to showcase herbal preparation, customer stories, or clinic tours.
                      </p>
                      <button
                        type="button"
                        onClick={openNewVideo}
                        className="mt-4 px-4 py-2 rounded-xl bg-[#113A24] hover:bg-[#195234] text-[#E5BC4A] border border-[#2C6B43] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add First Video</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {videosList.map((vid) => {
                        const roomName =
                          vid.roomId && vid.roomId !== 'gallery'
                            ? roomsList.find((r) => r.id === vid.roomId)?.title || 'Custom Room'
                            : 'Main Video Showcase';
                        return (
                          <div
                            key={vid.id}
                            className="bg-[#0A2213] border border-[#1A4228] rounded-2xl p-4 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="px-2 py-0.5 rounded-md bg-[#E5BC4A]/15 text-[#E5BC4A] text-[10px] font-bold">
                                  {roomName}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                    vid.visible
                                      ? 'bg-[#16B753]/20 text-[#4ADE80]'
                                      : 'bg-[#3F1D1D] text-[#FCA5A5]'
                                  }`}
                                >
                                  {vid.visible ? 'Visible' : 'Hidden'}
                                </span>
                              </div>
                              <VideoPlayerFrame
                                videoUrl={vid.videoUrl}
                                title={vid.title}
                                posterUrl={vid.posterUrl}
                                className="w-full aspect-video rounded-xl overflow-hidden bg-black border border-[#193F27]"
                              />
                              <div>
                                <h3 className="text-sm font-bold text-white truncate">{vid.title}</h3>
                                {vid.caption && (
                                  <p className="text-xs text-[#9BBCA6] line-clamp-2 mt-0.5">{vid.caption}</p>
                                )}
                              </div>
                            </div>
                            <div className="pt-3 border-t border-[#163A23] flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openEditVideo(vid)}
                                className="px-3 py-1.5 rounded-lg bg-[#113A24] hover:bg-[#195234] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteVideo(vid.id)}
                                className="px-3 py-1.5 rounded-lg bg-[#3B1717] hover:bg-[#521F1F] text-[#FCA5A5] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {editingVideo && (
                    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-[2px]">
                      <div className="w-full max-w-lg bg-[#071A0E] border-l border-[#1C472C] h-full flex flex-col shadow-2xl">
                        <div className="px-6 py-4 bg-[#0B2415] border-b border-[#1A4228] flex items-center justify-between gap-3">
                          <h3 className="text-base font-bold text-white">
                            {isNewVideo ? 'Add New Video' : 'Edit Video'}
                          </h3>
                          <button
                            type="button"
                            onClick={() => setEditingVideo(null)}
                            className="p-2 rounded-lg border border-[#245636] text-[#A2C1AC] hover:text-white cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <form onSubmit={handleSaveVideo} className="flex-1 overflow-y-auto p-6 space-y-4">
                          <div>
                            <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                              Video Title *
                            </label>
                            <input
                              required
                              value={editingVideo.title || ''}
                              onChange={(e) => setEditingVideo({ ...editingVideo, title: e.target.value })}
                              placeholder="e.g. Pure Unani Extraction Process"
                              className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                              Video Link (YouTube, Vimeo, or direct .mp4) *
                            </label>
                            <input
                              required
                              value={editingVideo.videoUrl || ''}
                              onChange={(e) => setEditingVideo({ ...editingVideo, videoUrl: e.target.value })}
                              placeholder="https://youtube.com/watch?v=... or https://.../video.mp4"
                              className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                            />
                          </div>

                          {editingVideo.videoUrl && (
                            <VideoPlayerFrame
                              videoUrl={editingVideo.videoUrl}
                              title={editingVideo.title || 'Preview'}
                              posterUrl={editingVideo.posterUrl}
                              className="w-full aspect-video rounded-xl overflow-hidden bg-black border border-[#1F4A2E]"
                            />
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                                Show Inside
                              </label>
                              <select
                                value={editingVideo.roomId || 'gallery'}
                                onChange={(e) => setEditingVideo({ ...editingVideo, roomId: e.target.value })}
                                className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              >
                                <option value="gallery">Main Website Video Section</option>
                                {roomsList.map((r) => (
                                  <option key={r.id} value={r.id}>
                                    Room: {r.title}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                                Poster Image URL (Optional)
                              </label>
                              <input
                                value={editingVideo.posterUrl || ''}
                                onChange={(e) => setEditingVideo({ ...editingVideo, posterUrl: e.target.value })}
                                placeholder="https://..."
                                className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                              Caption / Description
                            </label>
                            <textarea
                              rows={2}
                              value={editingVideo.caption || ''}
                              onChange={(e) => setEditingVideo({ ...editingVideo, caption: e.target.value })}
                              className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                              Card Animation Link (Optional)
                            </label>
                            <input
                              value={editingVideo.animationLink || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                const resolved = val.trim()
                                  ? resolveAnimationFromLink(val, 'videos-section')
                                  : null;
                                setEditingVideo({
                                  ...editingVideo,
                                  animationLink: val,
                                  animationPreset: resolved?.preset || editingVideo.animationPreset,
                                  glowColor: resolved?.glowColor || editingVideo.glowColor,
                                });
                              }}
                              placeholder="Paste animation URL e.g. https://pin.it/..."
                              className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                            />
                          </div>

                          <div className="flex items-center gap-5 pt-1">
                            <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(editingVideo.autoplayMuted)}
                                onChange={(e) =>
                                  setEditingVideo({ ...editingVideo, autoplayMuted: e.target.checked })
                                }
                                className="accent-[#E5BC4A]"
                              />
                              <span>Autoplay Muted (MP4)</span>
                            </label>
                            <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
                              <input
                                type="checkbox"
                                checked={editingVideo.visible !== false}
                                onChange={(e) =>
                                  setEditingVideo({ ...editingVideo, visible: e.target.checked })
                                }
                                className="accent-[#E5BC4A]"
                              />
                              <span>Visible on Storefront</span>
                            </label>
                          </div>

                          <div className="pt-4 border-t border-[#163A23] flex justify-end gap-2.5">
                            <button
                              type="button"
                              onClick={() => setEditingVideo(null)}
                              className="px-4 py-2 rounded-xl border border-[#245636] text-xs font-semibold text-[#A2C1AC] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={saving}
                              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] text-[#081A0E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{saving ? 'Saving...' : isNewVideo ? 'Publish Video' : 'Save Video'}</span>
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ============== 3D. UNIVERSAL ANIMATION-BY-LINK STUDIO ============== */}
              {tab === 'animations' && (
                <div className="space-y-6">
                  {/* Explanation Banner */}
                  <div className="bg-gradient-to-r from-[#0B2918] via-[#0A2213] to-[#122E1C] border border-[#E5BC4A]/40 rounded-2xl p-5">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#E5BC4A]/15 border border-[#E5BC4A]/45 flex items-center justify-center text-[#E5BC4A] shrink-0">
                        <Wand2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-white">
                          Universal Animation-by-Link Studio
                        </h2>
                        <p className="text-xs text-[#CBE0D1] mt-1 leading-relaxed">
                          Select any <strong className="text-[#E5BC4A]">Logo, Brand Name, Line, Letter, Page, Room, or Section</strong> and paste any animation link. Only the pure motion &amp; glow animation is applied — <strong className="text-white">external words or logos from the link never appear</strong>; your website&apos;s own <strong className="text-[#E5BC4A]">Karar Matab</strong> words, letters, and logo stay animated.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Form Card */}
                    <form
                      onSubmit={handleSaveAnimationBinding}
                      className="lg:col-span-7 bg-[#0A2213] border border-[#1A4228] rounded-2xl p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white">Attach Animation Link</h3>
                        {animForm.id && (
                          <button
                            type="button"
                            onClick={() =>
                              setAnimForm({
                                target: 'logo',
                                customLineMatch: '',
                                sourceUrl: '',
                                preset: 'neon-glow-pulse',
                                scope: 'letter',
                                speed: 'normal',
                                glowColor: '#ffffff',
                                enabled: true,
                              })
                            }
                            className="text-xs text-[#E5BC4A] hover:underline cursor-pointer"
                          >
                            Reset Form
                          </button>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                          1. Choose Website Element (Logo, Line, Letter, Page, or Room)
                        </label>
                        <select
                          value={animForm.target}
                          onChange={(e) => {
                            const nextTarget = e.target.value;
                            const targetMeta = ANIMATION_TARGET_OPTIONS.find((t) => t.id === nextTarget);
                            setAnimForm((prev) => ({
                              ...prev,
                              target: nextTarget,
                              scope: targetMeta?.defaultScope || prev.scope,
                            }));
                            setPreviewReplayKey((k) => k + 1);
                          }}
                          className="w-full px-3 py-2.5 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                        >
                          {ANIMATION_TARGET_OPTIONS.map((t) => (
                            <option key={t.id} value={t.id}>
                              [{t.group}] {t.label}
                            </option>
                          ))}
                          {roomsList.map((r) => (
                            <option key={`room:${r.id}`} value={`room:${r.id}`}>
                              [Custom Room] Room: {r.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      {animForm.target === 'custom-line' && (
                        <div>
                          <label className="block text-xs font-semibold text-[#E5BC4A] mb-1">
                            Website Line / Exact Words to Match *
                          </label>
                          <input
                            required
                            value={animForm.customLineMatch}
                            onChange={(e) =>
                              setAnimForm({ ...animForm, customLineMatch: e.target.value })
                            }
                            placeholder="e.g. Pure Hikmat or Today's Deals or Shop by Health Category"
                            className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#E5BC4A]/60 text-white focus:outline-none focus:border-[#E5BC4A]"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                          2. Paste Animation Link *
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="relative flex-1">
                            <Link2 className="w-4 h-4 text-[#8EB098] absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              required
                              value={animForm.sourceUrl}
                              onChange={(e) => {
                                const val = e.target.value;
                                setAnimForm((prev) => ({ ...prev, sourceUrl: val }));
                                if (val.trim().startsWith('http')) {
                                  const resolved = resolveAnimationFromLink(val, animForm.target);
                                  setAnimForm((prev) => ({
                                    ...prev,
                                    sourceUrl: val,
                                    preset: resolved.preset,
                                    scope: resolved.scope,
                                    glowColor: resolved.glowColor,
                                  }));
                                }
                              }}
                              placeholder="https://pin.it/... or any animation link"
                              className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                            />
                          </div>
                          <button
                            type="button"
                            disabled={analyzingLink}
                            onClick={() => handleAnalyzeAnimationLink()}
                            className="px-4 py-2.5 rounded-xl bg-[#113A24] hover:bg-[#195234] border border-[#2C6B43] text-[#E5BC4A] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>{analyzingLink ? 'Detecting...' : 'Detect Motion'}</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                            Motion Preset
                          </label>
                          <select
                            value={animForm.preset}
                            onChange={(e) => {
                              setAnimForm({
                                ...animForm,
                                preset: e.target.value as AnimationPresetId,
                              });
                              setPreviewReplayKey((k) => k + 1);
                            }}
                            className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                          >
                            {ANIMATION_PRESET_OPTIONS.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                            Animate By
                          </label>
                          <select
                            value={animForm.scope}
                            onChange={(e) => {
                              setAnimForm({
                                ...animForm,
                                scope: e.target.value as AnimationScope,
                              });
                              setPreviewReplayKey((k) => k + 1);
                            }}
                            className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                          >
                            <option value="letter">Letter by Letter</option>
                            <option value="word">Word by Word</option>
                            <option value="line">Line by Line</option>
                            <option value="element">Full Element / Logo / Page</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                            Speed
                          </label>
                          <select
                            value={animForm.speed}
                            onChange={(e) => {
                              setAnimForm({
                                ...animForm,
                                speed: e.target.value as AnimationSpeed,
                              });
                              setPreviewReplayKey((k) => k + 1);
                            }}
                            className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                          >
                            <option value="slow">Slow &amp; Smooth</option>
                            <option value="normal">Balanced</option>
                            <option value="fast">Fast &amp; Snappy</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#CBE0D1] mb-1.5 flex items-center gap-1.5">
                          <Palette className="w-3.5 h-3.5 text-[#E5BC4A]" />
                          <span>Light / Glow Color</span>
                        </label>
                        <div className="flex flex-wrap items-center gap-2">
                          {[
                            { color: '#ffffff', label: 'Pure White' },
                            { color: '#E5BC4A', label: 'Herbal Gold' },
                            { color: '#16B753', label: 'Emerald' },
                            { color: '#8CB4FF', label: 'Moonlight Blue' },
                          ].map((swatch) => (
                            <button
                              key={swatch.color}
                              type="button"
                              onClick={() =>
                                setAnimForm((prev) => ({ ...prev, glowColor: swatch.color }))
                              }
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border inline-flex items-center gap-1.5 cursor-pointer ${
                                animForm.glowColor.toLowerCase() === swatch.color.toLowerCase()
                                  ? 'border-[#E5BC4A] bg-[#113A24] text-white'
                                  : 'border-[#1F4A2E] bg-[#05140B] text-[#9BBCA6]'
                              }`}
                            >
                              <span
                                className="w-3 h-3 rounded-full border border-white/40"
                                style={{ backgroundColor: swatch.color }}
                              />
                              <span>{swatch.label}</span>
                            </button>
                          ))}
                          <input
                            type="color"
                            value={animForm.glowColor}
                            onChange={(e) => setAnimForm({ ...animForm, glowColor: e.target.value })}
                            aria-label="Custom glow color"
                            className="w-8 h-8 rounded-lg bg-transparent border border-[#1F4A2E] cursor-pointer"
                          />
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between gap-3">
                        <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={animForm.enabled}
                            onChange={(e) => setAnimForm({ ...animForm, enabled: e.target.checked })}
                            className="accent-[#E5BC4A]"
                          />
                          <span>Animation Active on Website</span>
                        </label>

                        <button
                          type="submit"
                          disabled={saving}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] text-[#081A0E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{saving ? 'Applying...' : 'Save & Apply to Website'}</span>
                        </button>
                      </div>
                    </form>

                    {/* Live Preview Sandbox (Strictly Website Logo/Letters Only) */}
                    <div className="lg:col-span-5 bg-[#0A2213] border border-[#1A4228] rounded-2xl p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-bold text-white">Live Website Preview</h3>
                          <p className="text-[11px] text-[#8EB098]">
                            Shows ONLY your Karar Matab words, letters &amp; logo
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPreviewReplayKey((k) => k + 1)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#05140B] border border-[#1F4A2E] text-xs text-[#E5BC4A] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          <span>Replay</span>
                        </button>
                      </div>

                      <div
                        key={previewReplayKey}
                        className="rounded-2xl bg-[#041209] border border-[#1B4229] p-6 flex flex-col items-center justify-center text-center gap-4 min-h-[210px]"
                      >
                        <AnimatedBindingBox
                          binding={{
                            id: 'preview',
                            target: animForm.target,
                            sourceUrl: animForm.sourceUrl || 'preview',
                            preset: animForm.preset,
                            scope: animForm.scope,
                            speed: animForm.speed,
                            glowColor: animForm.glowColor,
                            enabled: true,
                          }}
                          className="p-2 rounded-full"
                        >
                          <KararLogoMark className="w-12 h-12" />
                        </AnimatedBindingBox>

                        <AnimatedWordText
                          as="div"
                          text={
                            animForm.target === 'custom-line' && animForm.customLineMatch.trim()
                              ? animForm.customLineMatch
                              : storefront?.settings.brandName || 'Karar Matab'
                          }
                          binding={{
                            id: 'preview-text',
                            target: animForm.target,
                            sourceUrl: animForm.sourceUrl || 'preview',
                            preset: animForm.preset,
                            scope: animForm.scope,
                            speed: animForm.speed,
                            glowColor: animForm.glowColor,
                            enabled: true,
                          }}
                          className="text-2xl font-extrabold text-white tracking-tight"
                        />

                        <span className="text-[11px] text-[#9BBCA6]">
                          Preset: <strong className="text-[#E5BC4A]">{animForm.preset}</strong> · Scope:{' '}
                          <strong className="text-white">{animForm.scope}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Active Animations Registry */}
                  <div className="bg-[#0A2213] border border-[#1A4228] rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#163A23] flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          Active Website Animation Bindings ({animationsList.length})
                        </h3>
                        <p className="text-[11px] text-[#8EB098]">
                          Every element keeps 100% of your website&apos;s own text, letters, and branding
                        </p>
                      </div>
                    </div>

                    {animationsList.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#8EB098]">
                        No custom link animations bound yet. Use the form above to paste any animation link onto Logo, Words, Lines, Letters, Pages, or Rooms!
                      </div>
                    ) : (
                      <div className="divide-y divide-[#143721]">
                        {animationsList.map((b) => {
                          const targetLabel =
                            ANIMATION_TARGET_OPTIONS.find((t) => t.id === b.target)?.label ||
                            (b.target.startsWith('room:')
                              ? `Room: ${roomsList.find((r) => `room:${r.id}` === b.target)?.title || b.target}`
                              : b.target);
                          return (
                            <div
                              key={b.id}
                              className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-bold text-white">{targetLabel}</span>
                                  {b.customLineMatch && (
                                    <span className="px-2 py-0.5 rounded bg-[#E5BC4A]/15 text-[#E5BC4A] text-[10px] font-bold">
                                      &ldquo;{b.customLineMatch}&rdquo;
                                    </span>
                                  )}
                                  <span className="px-2 py-0.5 rounded bg-[#05140B] border border-[#1F4A2E] text-[10px] text-[#CBE0D1]">
                                    {b.preset} · {b.scope}
                                  </span>
                                  <span
                                    className="w-3 h-3 rounded-full border border-white/50 inline-block"
                                    style={{ backgroundColor: b.glowColor }}
                                    title={`Glow ${b.glowColor}`}
                                  />
                                </div>
                                <div className="text-[11px] text-[#8EB098] truncate">
                                  Link: {b.sourceUrl}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleToggleAnimationEnabled(b)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                    b.enabled
                                      ? 'bg-[#16B753]/20 text-[#4ADE80] border border-[#16B753]/40'
                                      : 'bg-[#2B1717] text-[#FCA5A5] border border-[#5B2929]'
                                  }`}
                                >
                                  {b.enabled ? 'Active' : 'Paused'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAnimForm({
                                      id: b.id,
                                      target: b.target,
                                      customLineMatch: b.customLineMatch || '',
                                      sourceUrl: b.sourceUrl,
                                      preset: b.preset,
                                      scope: b.scope,
                                      speed: b.speed,
                                      glowColor: b.glowColor,
                                      enabled: b.enabled,
                                    })
                                  }
                                  className="px-2.5 py-1 rounded-lg bg-[#113A24] text-white text-[11px] font-semibold cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteAnimationBinding(b.id)}
                                  className="px-2.5 py-1 rounded-lg bg-[#3B1717] text-[#FCA5A5] text-[11px] font-semibold cursor-pointer"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ============== 7. SETTINGS & SECURITY ============== */}
              {tab === 'settings' && settingsDraft && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={handleSaveSettings}
                    className="lg:col-span-7 bg-[#0A2213] border border-[#1A4228] rounded-2xl p-5 sm:p-6 space-y-5"
                  >
                    <div>
                      <h2 className="text-base font-bold text-white">
                        Storefront &amp; Delivery Rules
                      </h2>
                      <p className="text-xs text-[#8EB098]">
                        Update brand identity, courier fees, and refresh gate controls
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                          Brand Name
                        </label>
                        <input
                          value={settingsDraft.brandName}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, brandName: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                          WhatsApp Support Number
                        </label>
                        <input
                          value={settingsDraft.whatsappPhone}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              whatsappPhone: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white tabular-nums focus:outline-none focus:border-[#E5BC4A]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                        Top Announcement Strip
                      </label>
                      <input
                        value={settingsDraft.announcementText}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            announcementText: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                          Free Delivery Over (PKR)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={settingsDraft.freeDeliveryThreshold}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              freeDeliveryThreshold: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white tabular-nums focus:outline-none focus:border-[#E5BC4A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                          Standard Delivery (PKR)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={settingsDraft.standardDeliveryFee}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              standardDeliveryFee: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white tabular-nums focus:outline-none focus:border-[#E5BC4A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                          Express Delivery (PKR)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={settingsDraft.expressDeliveryFee}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              expressDeliveryFee: Number(e.target.value) || 0,
                            })
                          }
                          className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white tabular-nums focus:outline-none focus:border-[#E5BC4A]"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#163A23] space-y-3">
                      <div className="text-xs font-bold text-[#E5BC4A]">
                        Vault Access &amp; Privacy Controls
                      </div>

                      <div className="flex items-start justify-between gap-4 p-3.5 rounded-xl border border-[#193F27] bg-[#06160C]">
                        <div>
                          <div className="text-xs font-bold text-white">
                            Require Passcode Gate on Every Refresh
                          </div>
                          <p className="text-[11px] text-[#8EB098] mt-0.5">
                            Displays the Admin Login Gate before entering the website on every reload.
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settingsDraft.gateEnabled}
                          onClick={() =>
                            setSettingsDraft({
                              ...settingsDraft,
                              gateEnabled: !settingsDraft.gateEnabled,
                            })
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                            settingsDraft.gateEnabled ? 'bg-[#E5BC4A]' : 'bg-[#1D442B]'
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 rounded-full bg-[#071A0E] transition-transform ${
                              settingsDraft.gateEnabled ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-start justify-between gap-4 p-3.5 rounded-xl border border-[#193F27] bg-[#06160C]">
                        <div>
                          <div className="text-xs font-bold text-white">
                            Strict Private Storefront Mode
                          </div>
                          <p className="text-[11px] text-[#8EB098] mt-0.5">
                            Hides the public storefront completely until an administrator logs in.
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={settingsDraft.strictPrivateStorefront}
                          onClick={() =>
                            setSettingsDraft({
                              ...settingsDraft,
                              strictPrivateStorefront: !settingsDraft.strictPrivateStorefront,
                            })
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
                            settingsDraft.strictPrivateStorefront ? 'bg-[#E5BC4A]' : 'bg-[#1D442B]'
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 rounded-full bg-[#071A0E] transition-transform ${
                              settingsDraft.strictPrivateStorefront
                                ? 'translate-x-5'
                                : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={saving}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] disabled:opacity-60 text-[#081A0E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Store Settings</span>
                    </button>
                  </form>

                  <div className="lg:col-span-5 bg-[#0A2213] border border-[#1A4228] rounded-2xl p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className="text-base font-bold text-white">Admin Profile &amp; Security</h2>
                        <p className="text-xs text-[#8EB098]">
                          Master passcode &amp; session control
                        </p>
                      </div>
                      <ShieldCheck className="w-5 h-5 text-[#E5BC4A]" />
                    </div>

                    {usingEnvPasscode ? (
                      <div className="p-4 rounded-xl bg-[#2B220B] border border-[#5B4716] text-xs text-[#F5D67B] leading-relaxed">
                        Passcode is managed via the server{' '}
                        <code className="font-mono font-bold">ADMIN_PASSCODE</code> environment
                        secret. Update it in your environment settings to change credentials.
                      </div>
                    ) : (
                      <form onSubmit={handleChangePassword} className="space-y-3.5">
                        <div>
                          <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                            Current Passcode
                          </label>
                          <input
                            required
                            type={showSecurityPasswords ? 'text' : 'password'}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                            New Passcode
                          </label>
                          <input
                            required
                            type={showSecurityPasswords ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                            Confirm New Passcode
                          </label>
                          <input
                            required
                            type={showSecurityPasswords ? 'text' : 'password'}
                            value={confirmNewPassword}
                            onChange={(e) => setConfirmNewPassword(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowSecurityPasswords((s) => !s)}
                          className="text-[11px] font-semibold text-[#E5BC4A] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          {showSecurityPasswords ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {showSecurityPasswords ? 'Hide passcodes' : 'Show passcodes'}
                          </span>
                        </button>
                        <button
                          type="submit"
                          disabled={saving}
                          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] disabled:opacity-60 text-[#081A0E] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Update Master Passcode</span>
                        </button>
                      </form>
                    )}

                    <div className="pt-4 border-t border-[#163A23]">
                      <button
                        type="button"
                        onClick={onLogout}
                        className="w-full py-2.5 rounded-xl border border-[#612727] bg-[#2B1212] hover:bg-[#3F1919] text-[#FCA5A5] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Lock Admin Session</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Right Slide-Over Drawer for Product Create / Edit */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-[2px]">
          <div className="w-full max-w-xl bg-[#071A0E] border-l border-[#1C472C] h-full flex flex-col shadow-2xl">
            <div className="px-6 py-4 bg-[#0B2415] border-b border-[#1A4228] flex items-center justify-between gap-3 shrink-0">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#E5BC4A]">
                  {isNewProduct ? 'New Catalog Entry' : 'Edit Formulation'}
                </div>
                <h3 className="text-base font-bold text-white truncate">
                  {isNewProduct ? 'Add Herbal Remedy' : editingProduct.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-2 rounded-lg border border-[#245636] text-[#A2C1AC] hover:text-white hover:bg-[#11311D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveProduct}
              className="flex-1 overflow-y-auto p-6 space-y-4"
            >
              {/* Live Preview Card */}
              <div className="p-4 rounded-xl bg-[#05140B] border border-[#1B4229] flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg bg-[#FAF8F4] border border-[#245636] flex items-center justify-center shrink-0 overflow-hidden p-1">
                  {editingProduct.customImage ? (
                    <img
                      src={editingProduct.customImage}
                      alt={editingProduct.name || 'Preview'}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <ProductVisual
                      visual={(editingProduct.visual as VisualStyle) || 'qurs'}
                      className="w-12 h-12"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-[#8EB098]">
                    Live Storefront Preview
                  </div>
                  <div className="text-sm font-bold text-white truncate">
                    {editingProduct.name || 'Untitled Herbal Remedy'}
                  </div>
                  <div className="text-xs text-[#E5BC4A] font-bold tabular-nums mt-0.5">
                    {formatPKR(Number(editingProduct.price) || 0)}
                    {editingProduct.originalPrice &&
                    Number(editingProduct.originalPrice) > Number(editingProduct.price) ? (
                      <span className="ml-2 font-normal text-[#98B9A3]">
                        <span className="line-through">
                          {formatPKR(Number(editingProduct.originalPrice))}
                        </span>{' '}
                        (
                        {Math.round(
                          ((Number(editingProduct.originalPrice) -
                            Number(editingProduct.price || 0)) /
                            Number(editingProduct.originalPrice)) *
                            100
                        )}
                        % off)
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                    Product Name *
                  </label>
                  <input
                    required
                    value={editingProduct.name || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                    Subtitle / Key Benefit *
                  </label>
                  <input
                    required
                    value={editingProduct.subtitle || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, subtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                    Category
                  </label>
                  <select
                    value={editingProduct.category || 'piles-gut'}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as Exclude<CategoryId, 'all'>,
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                    Store Section
                  </label>
                  <select
                    value={editingProduct.section || 'bestseller'}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        section: e.target.value as Product['section'],
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                  >
                    <option value="bestseller">Bestsellers</option>
                    <option value="bundle">Bundle Deal</option>
                    <option value="bulk">Bulk Herb</option>
                    <option value="refill">Refill Pack</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                    Pack Size *
                  </label>
                  <input
                    required
                    value={editingProduct.packSize || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, packSize: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                    Selling Price (PKR) *
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={editingProduct.price ?? 0}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white tabular-nums focus:outline-none focus:border-[#E5BC4A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                    Original Price (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.originalPrice ?? ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        originalPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white tabular-nums focus:outline-none focus:border-[#E5BC4A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                    Highlight Tag
                  </label>
                  <input
                    value={editingProduct.badge || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, badge: e.target.value })
                    }
                    placeholder="e.g. Best Seller"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                    Visual Preset
                  </label>
                  <select
                    value={editingProduct.visual || 'qurs'}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        visual: e.target.value as VisualStyle,
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                  >
                    {VISUAL_OPTIONS.map((v) => (
                      <option key={v.value} value={v.value}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                    Custom Image URL (Optional)
                  </label>
                  <input
                    value={editingProduct.customImage || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        customImage: e.target.value,
                      })
                    }
                    placeholder="https://... or /assets/..."
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                  Benefits Description
                </label>
                <textarea
                  rows={3}
                  value={editingProduct.benefits || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, benefits: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                    Key Ingredients (comma separated)
                  </label>
                  <input
                    value={(editingProduct.ingredients || []).join(', ')}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        ingredients: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#CBE0D1] mb-1">
                    Recommended Dosage
                  </label>
                  <input
                    value={editingProduct.dosage || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, dosage: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-[#05140B] border border-[#1F4A2E] text-white focus:outline-none focus:border-[#E5BC4A]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#163A23] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2.5 rounded-xl border border-[#245636] text-xs font-semibold text-[#A2C1AC] hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E8BE54] to-[#C8962D] disabled:opacity-60 text-[#081A0E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {saving
                      ? 'Saving...'
                      : isNewProduct
                        ? 'Create Remedy'
                        : 'Save Changes'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
