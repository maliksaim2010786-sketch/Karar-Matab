import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  LayoutDashboard,
  LayoutGrid,
  List,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Package,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sliders,
  Sparkles,
  Stethoscope,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import type {
  BlogArticle,
  CategoryId,
  ConsultationRecord,
  CustomBasketPreset,
  HeroSlide,
  NewsletterSubscriber,
  OrderRecord,
  Product,
  StoreSettings,
  StorefrontData,
  VisualStyle,
} from '../data/catalog';
import { formatPKR } from '../data/catalog';
import { KararLogoMark, ProductVisual, StarburstBadge } from './ApothecaryArt';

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
    return d.toLocaleDateString('en-PK', {
      day: '2-digit',
      month: 'short',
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

/* ---------------- ADMIN ENTRY GATE (BEFORE WEBSITE OPENS) ---------------- */
interface AdminGateScreenProps {
  requiresSetup: boolean;
  strictPrivateStorefront: boolean;
  brandName: string;
  onAuthenticated: (token: string) => void;
  onEnterPublicStorefront: () => void;
}

export function AdminGateScreen({
  requiresSetup,
  strictPrivateStorefront,
  brandName,
  onAuthenticated,
  onEnterPublicStorefront,
}: AdminGateScreenProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (requiresSetup && password.trim().length < 4) {
      setError('Password must be at least 4 characters long.');
      return;
    }

    if (requiresSetup && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = requiresSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Authentication failed.');
        setSubmitting(false);
        return;
      }
      setPassword('');
      setConfirmPassword('');
      onAuthenticated(data.token);
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#15241B] lg:grid lg:grid-cols-12">
      {/* Left Brand Showcase Panel */}
      <div className="lg:col-span-6 bg-[#014024] text-white relative overflow-hidden flex flex-col justify-between p-7 sm:p-10 lg:p-12">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 22% 20%, rgba(229,188,74,0.16), transparent 55%), radial-gradient(circle at 85% 85%, rgba(18,90,49,0.7), transparent 60%)',
          }}
        />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <KararLogoMark className="w-11 h-11 shrink-0" />
            <div>
              <div className="text-lg font-bold tracking-tight text-white">{brandName}</div>
              <div className="text-xs text-[#C8DDD0]">Apothecary Backend Console</div>
            </div>
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#E5BC4A] whitespace-nowrap">
            Private Access
          </span>
        </div>

        <div className="relative z-10 my-8 lg:my-0 space-y-6 max-w-lg">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5BC4A]">
              Matab Management Suite
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.15] tracking-tight text-white">
              Complete control over your Unani formulations, pricing, and orders.
            </h1>
            <p className="text-sm text-[#D1E3D7] leading-relaxed">
              Manage live product inventory, hero banners, basket deals, Hakeem consultations, and storefront privacy from one secured workspace.
            </p>
          </div>

          <div className="hidden sm:flex items-center justify-center rounded-2xl border border-white/15 bg-[#084D2B]/70 p-6">
            <img
              src="/assets/extracted/hero_products.png"
              alt="Karar Matab herbal formulations"
              className="h-48 lg:h-56 w-auto object-contain"
            />
          </div>
        </div>

        <div className="relative z-10 pt-6 border-t border-white/15 grid grid-cols-3 gap-4 text-xs">
          <div>
            <div className="font-semibold text-white">Catalog & Deals</div>
            <div className="text-[#B8D2C2] mt-0.5">Live PKR pricing & stock</div>
          </div>
          <div>
            <div className="font-semibold text-white">Order Fulfillment</div>
            <div className="text-[#B8D2C2] mt-0.5">Courier & status tracking</div>
          </div>
          <div>
            <div className="font-semibold text-white">Storefront Gate</div>
            <div className="text-[#B8D2C2] mt-0.5">Server-verified sessions</div>
          </div>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#0B4624]">
              {requiresSetup ? 'Initial Configuration' : 'Admin Verification'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14271C]">
              {requiresSetup ? 'Claim Your Backend Portal' : 'Unlock Admin Dashboard'}
            </h2>
            <p className="text-sm text-[#54655A] leading-relaxed">
              {requiresSetup
                ? 'Set your master password once. It will be salted and hashed on the server before saving.'
                : 'Enter your administrator password to access inventory, customer orders, and storefront settings.'}
            </p>
          </div>

          <div className="rounded-xl border border-[#DFCCA0] bg-[#F7EED8]/70 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#0B4624] shrink-0 mt-0.5" />
            <div className="text-xs text-[#2E4034] leading-relaxed">
              <span className="font-semibold text-[#14271C]">
                {strictPrivateStorefront ? 'Strict Private Mode Active: ' : 'Protected Backend: '}
              </span>
              {strictPrivateStorefront
                ? 'Storefront data remains locked until an administrator signs in.'
                : 'Public visitors only see the storefront. Admin tools remain hidden behind authentication.'}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#14271C] mb-1.5">
                {requiresSetup ? 'Create Master Password' : 'Admin Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6B7A6F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  autoFocus
                  className="w-full pl-10 pr-20 py-3 text-sm rounded-lg bg-white border border-[#CFD8D0] text-[#15241B] focus:outline-none focus:border-[#0B4624] focus:ring-2 focus:ring-[#0B4624]/10 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-xs font-semibold text-[#0B4624] hover:text-[#125A31] cursor-pointer whitespace-nowrap"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showPassword ? 'Hide' : 'Show'}</span>
                </button>
              </div>
            </div>

            {requiresSetup && (
              <div>
                <label className="block text-xs font-bold text-[#14271C] mb-1.5">
                  Confirm Master Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#6B7A6F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-3.5 py-3 text-sm rounded-lg bg-white border border-[#CFD8D0] text-[#15241B] focus:outline-none focus:border-[#0B4624] focus:ring-2 focus:ring-[#0B4624]/10 transition-colors"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-lg bg-[#FDF0EE] border border-[#F2C6BE] text-xs font-semibold text-[#B92B1D] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-lg bg-[#0B4624] hover:bg-[#125A31] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Unlock className="w-4 h-4 text-[#E5BC4A]" />
              <span>
                {submitting
                  ? 'Verifying Credentials...'
                  : requiresSetup
                    ? 'Activate & Open Backend'
                    : 'Sign In to Admin Console'}
              </span>
            </button>
          </form>

          {!strictPrivateStorefront && (
            <div className="pt-5 border-t border-[#E4DDD0] flex items-center justify-between gap-3">
              <span className="text-xs text-[#647569]">Visiting as a customer?</span>
              <button
                type="button"
                onClick={onEnterPublicStorefront}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B4624] hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Open Public Storefront</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- FULL ADMIN BACKEND DASHBOARD ---------------- */
interface AdminDashboardProps {
  token: string;
  onLogout: () => void;
  onPreviewStorefront: () => void;
  onStorefrontUpdated: (data: StorefrontData) => void;
}

type AdminTab =
  | 'overview'
  | 'products'
  | 'hero'
  | 'orders'
  | 'consults'
  | 'blog'
  | 'settings';

export function AdminDashboard({
  token,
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

  // Products filters & editor state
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

  /* -------- Computed Metrics & Filtered Views -------- */
  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const activeOrders = orders.filter((o) => o.status !== 'Delivered').length;
    const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;
    const pendingConsults = consultations.filter((c) => c.status === 'Pending').length;
    const productsList = storefront?.products || [];
    const bestsellersCount = productsList.filter((p) => p.section === 'bestseller').length;
    return {
      totalRevenue,
      activeOrders,
      deliveredOrders,
      pendingConsults,
      totalProducts: productsList.length,
      bestsellersCount,
    };
  }, [orders, consultations, storefront]);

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
      flashSuccess(isNewProduct ? 'New product added to storefront.' : 'Product updated.');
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
      flashSuccess('Hero banner slides updated live.');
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
      flashSuccess('Store settings saved.');
    } catch {
      flashError('Network error saving settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleOrderStatus = async (orderRef: string, status: OrderRecord['status']) => {
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderRef)}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        flashError(data?.error || 'Could not update order status.');
        return;
      }
      setOrders((prev) => prev.map((o) => (o.orderRef === orderRef ? data.order : o)));
      flashSuccess(`Order ${orderRef} marked as ${status}.`);
    } catch {
      flashError('Failed to update order status.');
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
      setConsultations((prev) => prev.map((c) => (c.id === id ? data.consultation : c)));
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
      flashSuccess('Admin password updated securely.');
    } catch {
      flashError('Failed to update password.');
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
    count?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'products',
      label: 'Products',
      icon: <Package className="w-4 h-4" />,
      count: metrics.totalProducts,
    },
    { id: 'hero', label: 'Hero & Deals', icon: <Sparkles className="w-4 h-4" /> },
    {
      id: 'orders',
      label: 'Orders',
      icon: <ShoppingBag className="w-4 h-4" />,
      count: metrics.activeOrders,
    },
    {
      id: 'consults',
      label: 'Consults & Email',
      icon: <Stethoscope className="w-4 h-4" />,
      count: metrics.pendingConsults,
    },
    { id: 'blog', label: 'Hikmat Blog', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings & Security', icon: <Sliders className="w-4 h-4" /> },
  ];

  const activeNavLabel = navItems.find((n) => n.id === tab)?.label || 'Overview';

  const switchTab = (next: AdminTab) => {
    setTab(next);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F6F7F5] text-[#15241B] flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-[#E2E6E2] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-[#E2E6E2] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <KararLogoMark className="w-9 h-9 shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#14271C] truncate">
                {storefront?.settings.brandName || 'Karar Matab'}
              </div>
              <div className="text-[11px] text-[#647569] truncate">Admin Workspace</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-md text-[#54655A] hover:bg-[#F1F3F1] cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className={`w-full px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0B4624] text-white'
                    : 'text-[#3B4C41] hover:bg-[#EFF3EF] hover:text-[#14271C]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <span className={active ? 'text-[#E5BC4A]' : 'text-[#5E7064]'}>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`text-[11px] font-bold tabular-nums ${
                      active ? 'text-[#E5BC4A]' : 'text-[#647569]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E2E6E2] space-y-1.5 shrink-0">
          <button
            type="button"
            onClick={onPreviewStorefront}
            className="w-full px-3 py-2 rounded-lg border border-[#D4DDD5] bg-white hover:bg-[#F5F7F5] text-xs font-semibold text-[#14271C] inline-flex items-center justify-between gap-2 cursor-pointer whitespace-nowrap"
          >
            <span className="inline-flex items-center gap-2">
              <Eye className="w-3.5 h-3.5 text-[#0B4624]" />
              <span>Preview Live Website</span>
            </span>
            <ExternalLink className="w-3 h-3 text-[#647569]" />
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full px-3 py-2 rounded-lg text-xs font-semibold text-[#B92B1D] hover:bg-[#FDF0EE] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock Backend Session</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-[#E2E6E2] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#D8E0D9] text-[#14271C] hover:bg-[#F5F7F5] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-[#6B7A6F] font-medium hidden sm:inline">
                {storefront?.settings.brandName || 'Karar Matab'}
              </span>
              <span className="text-[#B4BFB6] hidden sm:inline">/</span>
              <span className="font-bold text-[#14271C] truncate">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onPreviewStorefront}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DDD5] bg-white hover:bg-[#F5F7F5] text-xs font-semibold text-[#14271C] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5 text-[#0B4624]" />
              <span>View Storefront</span>
            </button>
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B4624] hover:bg-[#125A31] text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-[#E5BC4A]" />
              <span>New Product</span>
            </button>
          </div>
        </header>

        {/* Workspace Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto space-y-6">
          {/* Status Notifications */}
          {statusMsg && (
            <div className="px-4 py-3 rounded-lg bg-[#ECF7F0] border border-[#B7DFC4] text-xs font-semibold text-[#0B4624] flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </span>
              <button
                type="button"
                onClick={() => setStatusMsg(null)}
                className="p-0.5 text-[#0B4624] hover:opacity-70 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="px-4 py-3 rounded-lg bg-[#FDF0EE] border border-[#F2C6BE] text-xs font-semibold text-[#B92B1D] flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </span>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="p-0.5 text-[#B92B1D] hover:opacity-70 cursor-pointer"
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
                    className="h-24 rounded-xl bg-white border border-[#E2E6E2] p-5 animate-pulse"
                  >
                    <div className="h-3 w-24 bg-[#EAEFEA] rounded" />
                    <div className="h-6 w-32 bg-[#E3EAE3] rounded mt-3" />
                  </div>
                ))}
              </div>
              <div className="h-72 rounded-xl bg-white border border-[#E2E6E2] p-6 animate-pulse">
                <div className="h-4 w-44 bg-[#EAEFEA] rounded mb-6" />
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((r) => (
                    <div key={r} className="h-10 bg-[#F2F5F2] rounded" />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* ============== 1. OVERVIEW TAB ============== */}
              {tab === 'overview' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#14271C]">
                        Matab Operations Overview
                      </h1>
                      <p className="text-xs sm:text-sm text-[#5E7064] mt-0.5">
                        Live summary of storefront inventory, incoming orders, and patient inquiries.
                      </p>
                    </div>
                    <div className="text-xs text-[#647569] tabular-nums">
                      Gate: <strong className="text-[#14271C]">{storefront.settings.gateEnabled ? 'Enabled' : 'Disabled'}</strong>
                      {' · '}
                      Storefront:{' '}
                      <strong className="text-[#14271C]">
                        {storefront.settings.strictPrivateStorefront ? 'Private Only' : 'Public'}
                      </strong>
                    </div>
                  </div>

                  {/* Unified 4-Cell Stat Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 bg-white border border-[#E2E6E2] rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#E2E6E2]">
                    <div className="p-5">
                      <div className="text-xs font-semibold text-[#5E7064]">Order Volume</div>
                      <div className="text-2xl font-bold text-[#14271C] mt-1.5 tabular-nums">
                        {formatPKR(metrics.totalRevenue)}
                      </div>
                      <div className="text-xs text-[#647569] mt-1 tabular-nums">
                        Across {orders.length} {orders.length === 1 ? 'order' : 'orders'}
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="text-xs font-semibold text-[#5E7064]">Orders in Queue</div>
                      <div className="text-2xl font-bold text-[#14271C] mt-1.5 tabular-nums">
                        {metrics.activeOrders}
                      </div>
                      <div className="text-xs text-[#647569] mt-1 tabular-nums">
                        {metrics.deliveredOrders} delivered · {orders.length} total
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="text-xs font-semibold text-[#5E7064]">Live Remedies</div>
                      <div className="text-2xl font-bold text-[#14271C] mt-1.5 tabular-nums">
                        {metrics.totalProducts}
                      </div>
                      <div className="text-xs text-[#647569] mt-1 tabular-nums">
                        {storefront.categories.length} categories · {metrics.bestsellersCount} bestsellers
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="text-xs font-semibold text-[#5E7064]">Consults & Email</div>
                      <div className="text-2xl font-bold text-[#14271C] mt-1.5 tabular-nums">
                        {metrics.pendingConsults} pending
                      </div>
                      <div className="text-xs text-[#647569] mt-1 tabular-nums">
                        {consultations.length} consults · {newsletter.length} subscribers
                      </div>
                    </div>
                  </div>

                  {/* Two-Column Operational Split */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Recent Orders Table */}
                    <section className="lg:col-span-7 bg-white border border-[#E2E6E2] rounded-xl overflow-hidden">
                      <div className="px-5 py-4 border-b border-[#E2E6E2] flex items-center justify-between gap-3">
                        <div>
                          <h2 className="text-sm font-bold text-[#14271C]">Recent Customer Orders</h2>
                          <p className="text-xs text-[#647569]">Update fulfillment status inline</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => switchTab('orders')}
                          className="text-xs font-semibold text-[#0B4624] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <span>All Orders</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {orders.length === 0 ? (
                        <div className="p-8 text-center">
                          <p className="text-sm font-semibold text-[#14271C]">No orders placed yet</p>
                          <p className="text-xs text-[#647569] mt-1">
                            Customer checkout orders will appear here in real time.
                          </p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-[#EAEFEA] bg-[#FAFBFA] text-[11px] font-semibold uppercase tracking-wider text-[#647569]">
                                <th className="py-2.5 px-4">Order</th>
                                <th className="py-2.5 px-4">Customer</th>
                                <th className="py-2.5 px-4 text-right">Total</th>
                                <th className="py-2.5 px-4 text-right">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EEF2EE] text-xs">
                              {orders.slice(0, 6).map((order) => (
                                <tr key={order.orderRef} className="hover:bg-[#FAFBFA]">
                                  <td className="py-3 px-4 font-bold text-[#0B4624] tabular-nums whitespace-nowrap">
                                    {order.orderRef}
                                    <div className="text-[11px] font-normal text-[#647569]">
                                      {formatShortDate(order.createdAt)}
                                    </div>
                                  </td>
                                  <td className="py-3 px-4">
                                    <div className="font-semibold text-[#14271C]">{order.customerName}</div>
                                    <div className="text-[11px] text-[#647569]">
                                      {order.city} · {order.items.length} item(s)
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 text-right font-bold text-[#14271C] tabular-nums whitespace-nowrap">
                                    {formatPKR(order.total)}
                                  </td>
                                  <td className="py-3 px-4 text-right">
                                    <select
                                      value={order.status}
                                      onChange={(e) =>
                                        handleOrderStatus(
                                          order.orderRef,
                                          e.target.value as OrderRecord['status']
                                        )
                                      }
                                      className="px-2.5 py-1.5 rounded-md border border-[#CFD8D0] bg-white text-[11px] font-semibold text-[#14271C] focus:outline-none focus:border-[#0B4624] cursor-pointer"
                                    >
                                      {ORDER_STATUSES.map((st) => (
                                        <option key={st} value={st}>
                                          {st}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </section>

                    {/* Right Column: Pending Consults + Store Configuration Summary */}
                    <div className="lg:col-span-5 space-y-6">
                      <section className="bg-white border border-[#E2E6E2] rounded-xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-[#E2E6E2] flex items-center justify-between gap-3">
                          <div>
                            <h2 className="text-sm font-bold text-[#14271C]">Hakeem Consultation Queue</h2>
                            <p className="text-xs text-[#647569]">Patient requests awaiting review</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => switchTab('consults')}
                            className="text-xs font-semibold text-[#0B4624] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <span>Manage</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {consultations.length === 0 ? (
                          <div className="p-6 text-center text-xs text-[#647569]">
                            No Hakeem consultations submitted yet.
                          </div>
                        ) : (
                          <div className="divide-y divide-[#EEF2EE]">
                            {consultations.slice(0, 4).map((c) => (
                              <div key={c.id} className="p-4 flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[#14271C] truncate">
                                    {c.name}
                                  </div>
                                  <div className="text-[11px] text-[#5E7064] mt-0.5">
                                    {c.concern} · {c.phone}
                                  </div>
                                  {c.notes && (
                                    <p className="text-xs text-[#435449] mt-1 line-clamp-2">
                                      {c.notes}
                                    </p>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleConsultStatus(
                                      c.id,
                                      c.status === 'Pending' ? 'Reviewed' : 'Pending'
                                    )
                                  }
                                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer whitespace-nowrap shrink-0 ${
                                    c.status === 'Pending'
                                      ? 'border-[#D97706]/40 bg-[#FEF7E8] text-[#B45309]'
                                      : 'border-[#16A34A]/35 bg-[#ECF7F0] text-[#0B4624]'
                                  }`}
                                >
                                  {c.status}
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>

                      <section className="bg-white border border-[#E2E6E2] rounded-xl p-5 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-sm font-bold text-[#14271C]">Active Store Configuration</h2>
                          <button
                            type="button"
                            onClick={() => switchTab('settings')}
                            className="text-xs font-semibold text-[#0B4624] hover:underline cursor-pointer whitespace-nowrap"
                          >
                            Edit Settings
                          </button>
                        </div>
                        <dl className="divide-y divide-[#EEF2EE] text-xs">
                          <div className="py-2 flex items-center justify-between gap-2">
                            <dt className="text-[#5E7064]">Free Delivery Over</dt>
                            <dd className="font-bold text-[#14271C] tabular-nums">
                              {formatPKR(storefront.settings.freeDeliveryThreshold)}
                            </dd>
                          </div>
                          <div className="py-2 flex items-center justify-between gap-2">
                            <dt className="text-[#5E7064]">Standard / Express Fee</dt>
                            <dd className="font-bold text-[#14271C] tabular-nums">
                              {formatPKR(storefront.settings.standardDeliveryFee)} /{' '}
                              {formatPKR(storefront.settings.expressDeliveryFee)}
                            </dd>
                          </div>
                          <div className="py-2 flex items-center justify-between gap-2">
                            <dt className="text-[#5E7064]">WhatsApp Desk</dt>
                            <dd className="font-semibold text-[#14271C] tabular-nums">
                              {storefront.settings.whatsappPhone}
                            </dd>
                          </div>
                          <div className="py-2 flex items-center justify-between gap-2">
                            <dt className="text-[#5E7064]">Admin Entry Gate</dt>
                            <dd className="font-semibold text-[#0B4624]">
                              {storefront.settings.gateEnabled ? 'Required before storefront' : 'Bypassed'}
                            </dd>
                          </div>
                        </dl>
                      </section>
                    </div>
                  </div>
                </div>
              )}

              {/* ============== 2. PRODUCTS TAB ============== */}
              {tab === 'products' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-xl font-bold text-[#14271C]">
                        Products & Herbal Catalog
                      </h1>
                      <p className="text-xs text-[#5E7064] mt-0.5 tabular-nums">
                        Showing {filteredProducts.length} of {storefront.products.length} formulations
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="inline-flex rounded-lg border border-[#D4DDD5] bg-white p-0.5">
                        <button
                          type="button"
                          onClick={() => setProductViewMode('table')}
                          className={`p-1.5 rounded-md cursor-pointer ${
                            productViewMode === 'table'
                              ? 'bg-[#0B4624] text-white'
                              : 'text-[#5E7064] hover:text-[#14271C]'
                          }`}
                          title="Table view"
                        >
                          <List className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setProductViewMode('grid')}
                          className={`p-1.5 rounded-md cursor-pointer ${
                            productViewMode === 'grid'
                              ? 'bg-[#0B4624] text-white'
                              : 'text-[#5E7064] hover:text-[#14271C]'
                          }`}
                          title="Grid view"
                        >
                          <LayoutGrid className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={openNewProduct}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4624] hover:bg-[#125A31] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-4 h-4 text-[#E5BC4A]" />
                        <span>Add New Product</span>
                      </button>
                    </div>
                  </div>

                  {/* Filter Bar */}
                  <div className="bg-white border border-[#E2E6E2] rounded-xl p-3.5 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                    <div className="relative flex-1 max-w-md">
                      <Search className="w-4 h-4 text-[#6B7A6F] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder="Search by remedy name, subtitle, or ID..."
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#D4DDD5] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#0B4624]"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={productCategoryFilter}
                        onChange={(e) => setProductCategoryFilter(e.target.value)}
                        className="px-3 py-2 text-xs font-semibold rounded-lg border border-[#D4DDD5] bg-white text-[#14271C] focus:outline-none focus:border-[#0B4624]"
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
                        className="px-3 py-2 text-xs font-semibold rounded-lg border border-[#D4DDD5] bg-white text-[#14271C] focus:outline-none focus:border-[#0B4624]"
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
                    <div className="bg-white border border-[#E2E6E2] rounded-xl p-10 text-center space-y-3">
                      <p className="text-sm font-bold text-[#14271C]">No matching products found</p>
                      <p className="text-xs text-[#647569]">
                        Clear your active search filters or add a new herbal formulation.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setProductSearch('');
                          setProductCategoryFilter('all');
                          setProductSectionFilter('all');
                        }}
                        className="px-4 py-2 rounded-lg border border-[#D4DDD5] text-xs font-semibold text-[#14271C] hover:bg-[#F5F7F5] cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    </div>
                  ) : productViewMode === 'table' ? (
                    <div className="bg-white border border-[#E2E6E2] rounded-xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#E2E6E2] bg-[#FAFBFA] text-[11px] font-semibold uppercase tracking-wider text-[#647569]">
                              <th className="py-3 px-4">Product</th>
                              <th className="py-3 px-4">Category · Section</th>
                              <th className="py-3 px-4">Pack Size</th>
                              <th className="py-3 px-4 text-right">Price</th>
                              <th className="py-3 px-4 text-right">Sold</th>
                              <th className="py-3 px-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EEF2EE] text-xs">
                            {filteredProducts.map((product) => (
                              <tr key={product.id} className="hover:bg-[#FAFBFA]">
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-3 min-w-[220px]">
                                    <div className="w-11 h-11 rounded-lg bg-[#F5F6F3] border border-[#E5EAE5] flex items-center justify-center shrink-0 overflow-hidden">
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
                                      <div className="font-bold text-[#14271C] truncate">
                                        {product.name}
                                      </div>
                                      <div className="text-[11px] text-[#647569] truncate">
                                        {product.subtitle}
                                        {product.badge ? ` · ${product.badge}` : ''}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3 px-4 text-[#435449] whitespace-nowrap">
                                  <span className="font-semibold text-[#14271C]">
                                    {product.categoryLabel}
                                  </span>
                                  {' · '}
                                  <span className="capitalize text-[#647569]">
                                    {product.section || 'bestseller'}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-[#435449] whitespace-nowrap">
                                  {product.packSize}
                                </td>
                                <td className="py-3 px-4 text-right whitespace-nowrap tabular-nums">
                                  <div className="font-bold text-[#0B4624]">
                                    {formatPKR(product.price)}
                                  </div>
                                  {product.originalPrice && product.originalPrice > product.price && (
                                    <div className="text-[11px] text-[#7B8B80]">
                                      <span className="line-through">
                                        {formatPKR(product.originalPrice)}
                                      </span>
                                      {product.discountPercent ? ` (-${product.discountPercent}%)` : ''}
                                    </div>
                                  )}
                                </td>
                                <td className="py-3 px-4 text-right font-semibold text-[#14271C] tabular-nums whitespace-nowrap">
                                  {product.soldCount}
                                </td>
                                <td className="py-3 px-4 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => openEditProduct(product)}
                                      className="px-2.5 py-1.5 rounded-md border border-[#D4DDD5] bg-white hover:bg-[#F3F6F3] text-[11px] font-semibold text-[#14271C] inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <Edit3 className="w-3 h-3" />
                                      <span>Edit</span>
                                    </button>
                                    {confirmDeleteId === product.id ? (
                                      <div className="inline-flex items-center gap-1">
                                        <button
                                          type="button"
                                          disabled={saving}
                                          onClick={() => handleDeleteProduct(product.id)}
                                          className="px-2 py-1.5 rounded-md bg-[#B92B1D] text-white text-[11px] font-bold cursor-pointer"
                                        >
                                          Confirm
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteId(null)}
                                          className="px-2 py-1.5 rounded-md border border-[#D4DDD5] text-[11px] font-semibold text-[#54655A] cursor-pointer"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(product.id)}
                                        className="p-1.5 rounded-md border border-[#F2C6BE] bg-[#FDF0EE] hover:bg-[#F9DFDB] text-[#B92B1D] cursor-pointer"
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
                          className="bg-white border border-[#E2E6E2] rounded-xl p-4 flex gap-3.5 items-start"
                        >
                          <div className="w-20 h-24 rounded-lg bg-[#F5F6F3] border border-[#E5EAE5] flex items-center justify-center shrink-0 overflow-hidden p-1.5">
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
                            <div className="text-[11px] font-semibold text-[#5E7064]">
                              {product.categoryLabel} · {product.section || 'bestseller'}
                            </div>
                            <h3 className="text-sm font-bold text-[#14271C] truncate mt-0.5">
                              {product.name}
                            </h3>
                            <p className="text-xs text-[#647569] truncate">{product.subtitle}</p>
                            <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                              <span className="text-sm font-bold text-[#0B4624]">
                                {formatPKR(product.price)}
                              </span>
                              {product.originalPrice && product.originalPrice > product.price && (
                                <span className="text-xs line-through text-[#88948A]">
                                  {formatPKR(product.originalPrice)}
                                </span>
                              )}
                            </div>
                            <div className="mt-3 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditProduct(product)}
                                className="px-2.5 py-1.5 rounded-md border border-[#D4DDD5] bg-white hover:bg-[#F3F6F3] text-[11px] font-semibold text-[#14271C] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Edit</span>
                              </button>
                              {confirmDeleteId === product.id ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => handleDeleteProduct(product.id)}
                                    className="px-2 py-1.5 rounded-md bg-[#B92B1D] text-white text-[11px] font-bold cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-2 py-1.5 rounded-md border border-[#D4DDD5] text-[11px] font-semibold text-[#54655A] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(product.id)}
                                  className="px-2.5 py-1.5 rounded-md border border-[#F2C6BE] bg-[#FDF0EE] hover:bg-[#F9DFDB] text-[#B92B1D] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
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

              {/* ============== 3. HERO, DEALS & UPCOMING TAB ============== */}
              {tab === 'hero' && (
                <div className="space-y-6">
                  {/* Hero Carousel Editor with Live Visual Preview */}
                  <section className="bg-white border border-[#E2E6E2] rounded-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#E2E6E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-[#14271C]">
                          Hero Banner Slides
                        </h2>
                        <p className="text-xs text-[#5E7064]">
                          Edit storefront hero copy, discount badge, and call-to-action buttons
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleSaveHeroSlides}
                        className="px-4 py-2 rounded-lg bg-[#0B4624] hover:bg-[#125A31] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Check className="w-3.5 h-3.5 text-[#E5BC4A]" />
                        <span>Save Hero Slides</span>
                      </button>
                    </div>

                    <div className="p-5 space-y-5">
                      {/* Slide Selector */}
                      <div className="flex flex-wrap gap-2">
                        {heroSlidesDraft.map((slide, idx) => (
                          <button
                            key={slide.id}
                            type="button"
                            onClick={() => setActiveHeroIdx(idx)}
                            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                              activeHeroIdx === idx
                                ? 'bg-[#0B4624] text-white border-[#0B4624]'
                                : 'bg-[#FAFBF9] text-[#3B4C41] border-[#D4DDD5] hover:bg-[#EFF3EF]'
                            }`}
                          >
                            Slide {idx + 1} · {slide.id}
                          </button>
                        ))}
                      </div>

                      {heroSlidesDraft[activeHeroIdx] && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                          {/* Slide Form Fields */}
                          <div className="lg:col-span-7 space-y-4">
                            <div>
                              <label className="block text-xs font-bold text-[#14271C] mb-1.5">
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
                                className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                              />
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                              <div>
                                <label className="block text-xs font-bold text-[#14271C] mb-1.5">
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
                                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-[#14271C] mb-1.5">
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
                                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-[#14271C] mb-1.5">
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
                                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-bold text-[#14271C] mb-1.5">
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
                                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-[#14271C] mb-1.5">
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
                                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Live Storefront Preview */}
                          <div className="lg:col-span-5 rounded-xl bg-[#014024] text-white p-5 relative overflow-hidden border border-[#0B5229]">
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-3 min-w-0">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-[#E5BC4A]">
                                  Live Banner Preview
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

                  {/* Custom Remedy Basket Presets */}
                  <section className="bg-white border border-[#E2E6E2] rounded-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#E2E6E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-[#14271C]">
                          Custom Remedy Basket Presets
                        </h2>
                        <p className="text-xs text-[#5E7064]">
                          Configure basket titles, fixed bundle prices, and default formulations
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleSavePresets}
                        className="px-4 py-2 rounded-lg bg-[#0B4624] hover:bg-[#125A31] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Check className="w-3.5 h-3.5 text-[#E5BC4A]" />
                        <span>Save Basket Deals</span>
                      </button>
                    </div>

                    <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                      {presetsDraft.map((preset, idx) => (
                        <div
                          key={preset.id}
                          className="p-4 rounded-xl border border-[#E2E6E2] bg-[#FAFBF9] space-y-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-white border border-[#E2E6E2] flex items-center justify-center shrink-0">
                              <ProductVisual visual={preset.visual} className="w-10 h-10" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-semibold text-[#647569]">
                                Preset #{idx + 1}
                              </div>
                              <div className="text-xs font-bold text-[#14271C] truncate">
                                {preset.name}
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#14271C] mb-1">
                              Basket Name
                            </label>
                            <input
                              value={preset.name}
                              onChange={(e) => {
                                const next = [...presetsDraft];
                                next[idx] = { ...next[idx], name: e.target.value };
                                setPresetsDraft(next);
                              }}
                              className="w-full px-3 py-2 text-xs rounded-lg bg-white border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-bold text-[#14271C] mb-1">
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
                                className="w-full px-3 py-2 text-xs rounded-lg bg-white border border-[#CFD8D0] tabular-nums focus:outline-none focus:border-[#0B4624]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-[#14271C] mb-1">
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
                                className="w-full px-2.5 py-2 text-xs rounded-lg bg-white border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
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
                            <div className="text-[11px] font-bold text-[#14271C] mb-1.5">
                              Default Remedies ({preset.defaultProductIds.length} selected)
                            </div>
                            <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                              {storefront.products.slice(0, 12).map((p) => {
                                const selected = preset.defaultProductIds.includes(p.id);
                                return (
                                  <label
                                    key={p.id}
                                    className="flex items-center gap-2 text-[11px] text-[#3B4C41] cursor-pointer"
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
                                      className="accent-[#0B4624]"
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

                  {/* Upcoming Formulations */}
                  <section className="bg-white border border-[#E2E6E2] rounded-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#E2E6E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-[#14271C]">
                          Upcoming Formulations
                        </h2>
                        <p className="text-xs text-[#5E7064]">
                          Products highlighted in the &ldquo;Coming Soon&rdquo; storefront strip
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
                          className="px-3 py-2 rounded-lg border border-[#D4DDD5] bg-white hover:bg-[#F5F7F5] text-xs font-semibold text-[#14271C] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Item</span>
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={handleSaveUpcoming}
                          className="px-4 py-2 rounded-lg bg-[#0B4624] hover:bg-[#125A31] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5 text-[#E5BC4A]" />
                          <span>Save Upcoming</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {upcomingDraft.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl border border-[#E2E6E2] bg-[#FAFBF9] space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#647569]">
                              Slot #{idx + 1}
                            </span>
                            {upcomingDraft.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setUpcomingDraft((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="text-[#B92B1D] hover:opacity-75 cursor-pointer"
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
                            className="w-full px-3 py-2 text-xs rounded-lg bg-white border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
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
                            className="w-full px-3 py-2 text-xs rounded-lg bg-white border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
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

              {/* ============== 4. ORDERS TAB ============== */}
              {tab === 'orders' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-xl font-bold text-[#14271C]">
                        Customer Orders & Fulfillment
                      </h1>
                      <p className="text-xs text-[#5E7064] mt-0.5 tabular-nums">
                        {filteredOrders.length} orders displayed · Total revenue{' '}
                        {formatPKR(
                          filteredOrders.reduce((s, o) => s + (Number(o.total) || 0), 0)
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={filteredOrders.length === 0}
                      onClick={handleExportOrdersCsv}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D4DDD5] bg-white hover:bg-[#F5F7F5] disabled:opacity-50 text-xs font-semibold text-[#14271C] cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5 text-[#0B4624]" />
                      <span>Export Orders CSV</span>
                    </button>
                  </div>

                  {/* Filter Controls */}
                  <div className="bg-white border border-[#E2E6E2] rounded-xl p-3.5 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', ...ORDER_STATUSES] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setOrderStatusFilter(status)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                            orderStatusFilter === status
                              ? 'bg-[#0B4624] text-white border-[#0B4624]'
                              : 'bg-[#FAFBF9] text-[#435449] border-[#D4DDD5] hover:bg-[#EFF3EF]'
                          }`}
                        >
                          {status === 'all' ? 'All Orders' : status}
                        </button>
                      ))}
                    </div>
                    <div className="relative w-full lg:w-72">
                      <Search className="w-4 h-4 text-[#6B7A6F] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search ref, customer, phone, city..."
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#D4DDD5] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#0B4624]"
                      />
                    </div>
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="bg-white border border-[#E2E6E2] rounded-xl p-10 text-center space-y-2">
                      <p className="text-sm font-bold text-[#14271C]">No matching orders</p>
                      <p className="text-xs text-[#647569]">
                        Orders placed on the public storefront will appear here for courier dispatch.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-white border border-[#E2E6E2] rounded-xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-[#E2E6E2] bg-[#FAFBFA] text-[11px] font-semibold uppercase tracking-wider text-[#647569]">
                              <th className="py-3 px-4">Order Ref</th>
                              <th className="py-3 px-4">Customer & Contact</th>
                              <th className="py-3 px-4">Delivery</th>
                              <th className="py-3 px-4 text-right">Total</th>
                              <th className="py-3 px-4">Fulfillment Status</th>
                              <th className="py-3 px-4 text-right">Details</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#EEF2EE] text-xs">
                            {filteredOrders.map((order) => {
                              const expanded = expandedOrderRef === order.orderRef;
                              return (
                                <React.Fragment key={order.orderRef}>
                                  <tr className="hover:bg-[#FAFBFA]">
                                    <td className="py-3.5 px-4 tabular-nums whitespace-nowrap">
                                      <div className="font-bold text-[#0B4624]">{order.orderRef}</div>
                                      <div className="text-[11px] text-[#647569]">
                                        {formatShortDate(order.createdAt)}
                                      </div>
                                    </td>
                                    <td className="py-3.5 px-4">
                                      <div className="font-bold text-[#14271C]">{order.customerName}</div>
                                      <div className="text-[11px] text-[#5E7064] tabular-nums">
                                        {order.phone} · {order.city}
                                      </div>
                                    </td>
                                    <td className="py-3.5 px-4 text-[#435449] whitespace-nowrap">
                                      <span className="capitalize font-medium">
                                        {order.deliveryMethod}
                                      </span>
                                      {' · '}
                                      <span className="uppercase">{order.paymentMethod}</span>
                                    </td>
                                    <td className="py-3.5 px-4 text-right font-bold text-[#14271C] tabular-nums whitespace-nowrap">
                                      {formatPKR(order.total)}
                                      <div className="text-[11px] font-normal text-[#647569]">
                                        {order.items.length} item(s)
                                      </div>
                                    </td>
                                    <td className="py-3.5 px-4">
                                      <select
                                        value={order.status}
                                        onChange={(e) =>
                                          handleOrderStatus(
                                            order.orderRef,
                                            e.target.value as OrderRecord['status']
                                          )
                                        }
                                        className="px-2.5 py-1.5 rounded-lg border border-[#CFD8D0] bg-white text-xs font-semibold text-[#14271C] focus:outline-none focus:border-[#0B4624] cursor-pointer"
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
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#D4DDD5] bg-white hover:bg-[#F3F6F3] text-[11px] font-semibold text-[#14271C] cursor-pointer"
                                      >
                                        <span>{expanded ? 'Hide' : 'Inspect'}</span>
                                        {expanded ? (
                                          <ChevronUp className="w-3.5 h-3.5" />
                                        ) : (
                                          <ChevronDown className="w-3.5 h-3.5" />
                                        )}
                                      </button>
                                    </td>
                                  </tr>

                                  {expanded && (
                                    <tr className="bg-[#FAFBF9]">
                                      <td colSpan={6} className="p-4 border-t border-[#EAEFEA]">
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                          <div className="md:col-span-5 space-y-2 text-xs">
                                            <div className="font-bold text-[#14271C] flex items-center gap-1.5">
                                              <MapPin className="w-3.5 h-3.5 text-[#0B4624]" />
                                              <span>Shipping Details</span>
                                            </div>
                                            <p className="text-[#435449]">
                                              {order.address}, {order.city}
                                              {order.postalCode ? ` (${order.postalCode})` : ''}
                                            </p>
                                            {order.email && (
                                              <p className="text-[#5E7064]">Email: {order.email}</p>
                                            )}
                                            {order.notes && (
                                              <p className="text-[#435449] bg-white p-2.5 rounded-lg border border-[#E2E6E2]">
                                                Customer Note: {order.notes}
                                              </p>
                                            )}
                                            <p className="text-[#5E7064]">
                                              Estimated Delivery: {order.estimatedDelivery}
                                            </p>
                                          </div>

                                          <div className="md:col-span-7 space-y-2 text-xs">
                                            <div className="font-bold text-[#14271C]">
                                              Ordered Items & Totals
                                            </div>
                                            <div className="bg-white border border-[#E2E6E2] rounded-lg divide-y divide-[#EEF2EE]">
                                              {order.items.map((item, idx) => (
                                                <div
                                                  key={`${item.id}-${idx}`}
                                                  className="px-3 py-2 flex items-center justify-between gap-2"
                                                >
                                                  <div>
                                                    <span className="font-semibold text-[#14271C]">
                                                      {item.name}
                                                    </span>{' '}
                                                    <span className="text-[#647569] tabular-nums">
                                                      × {item.quantity}
                                                    </span>
                                                  </div>
                                                  <div className="font-bold text-[#14271C] tabular-nums">
                                                    {formatPKR(item.price * item.quantity)}
                                                  </div>
                                                </div>
                                              ))}
                                              <div className="px-3 py-2 bg-[#FAFBF9] flex items-center justify-between text-[11px] text-[#5E7064] tabular-nums">
                                                <span>
                                                  Subtotal: {formatPKR(order.subtotal)} · Discount:{' '}
                                                  {formatPKR(order.discountAmount)} · Delivery:{' '}
                                                  {formatPKR(order.deliveryFee)}
                                                </span>
                                                <span className="text-xs font-bold text-[#0B4624]">
                                                  Total: {formatPKR(order.total)}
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

              {/* ============== 5. CONSULTS & NEWSLETTER TAB ============== */}
              {tab === 'consults' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Hakeem Consultations */}
                  <section className="lg:col-span-7 bg-white border border-[#E2E6E2] rounded-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#E2E6E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-[#14271C]">
                          Hakeem Consultations ({filteredConsults.length})
                        </h2>
                        <p className="text-xs text-[#5E7064]">
                          Patient inquiries submitted from Remedy Session forms
                        </p>
                      </div>
                      <div className="inline-flex rounded-lg border border-[#D4DDD5] bg-[#FAFBF9] p-0.5 shrink-0">
                        {(['all', 'Pending', 'Reviewed'] as const).map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setConsultFilter(status)}
                            className={`px-3 py-1 rounded-md text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                              consultFilter === status
                                ? 'bg-[#0B4624] text-white'
                                : 'text-[#54655A] hover:text-[#14271C]'
                            }`}
                          >
                            {status === 'all' ? 'All' : status}
                          </button>
                        ))}
                      </div>
                    </div>

                    {filteredConsults.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#647569]">
                        No Hakeem consultations in this view.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#EEF2EE]">
                        {filteredConsults.map((c) => (
                          <div key={c.id} className="p-5 space-y-2.5">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="text-sm font-bold text-[#14271C]">{c.name}</div>
                                <div className="text-xs text-[#5E7064] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                                  <span className="font-semibold text-[#0B4624]">{c.concern}</span>
                                  <span>·</span>
                                  <span className="inline-flex items-center gap-1 tabular-nums">
                                    <Phone className="w-3 h-3" />
                                    {c.phone}
                                  </span>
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
                                    ? 'border-[#D97706]/40 bg-[#FEF7E8] text-[#B45309] hover:bg-[#FDECC8]'
                                    : 'border-[#16A34A]/40 bg-[#ECF7F0] text-[#0B4624] hover:bg-[#DCEFE3]'
                                }`}
                              >
                                {c.status === 'Pending' ? 'Mark Reviewed' : 'Reviewed · Reopen'}
                              </button>
                            </div>
                            {c.notes && (
                              <p className="text-xs text-[#3B4C41] bg-[#FAFBF9] border border-[#E7ECE7] rounded-lg p-3 leading-relaxed">
                                {c.notes}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Newsletter Subscribers */}
                  <section className="lg:col-span-5 bg-white border border-[#E2E6E2] rounded-xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#E2E6E2] flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base font-bold text-[#14271C] inline-flex items-center gap-2">
                          <Mail className="w-4 h-4 text-[#0B4624]" />
                          <span>Subscribers ({filteredSubscribers.length})</span>
                        </h2>
                        <p className="text-xs text-[#5E7064]">Storefront newsletter signups</p>
                      </div>
                      <button
                        type="button"
                        disabled={filteredSubscribers.length === 0}
                        onClick={handleExportSubscribersCsv}
                        className="px-3 py-1.5 rounded-lg border border-[#D4DDD5] bg-white hover:bg-[#F5F7F5] disabled:opacity-50 text-xs font-semibold text-[#14271C] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Download className="w-3.5 h-3.5 text-[#0B4624]" />
                        <span>CSV</span>
                      </button>
                    </div>

                    <div className="p-3 border-b border-[#EEF2EE]">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-[#6B7A6F] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={subscriberSearch}
                          onChange={(e) => setSubscriberSearch(e.target.value)}
                          placeholder="Filter by email..."
                          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#D4DDD5] bg-[#FAFBF9] focus:bg-white focus:outline-none focus:border-[#0B4624]"
                        />
                      </div>
                    </div>

                    {filteredSubscribers.length === 0 ? (
                      <div className="p-8 text-center text-xs text-[#647569]">
                        No newsletter subscribers recorded yet.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#EEF2EE] max-h-[480px] overflow-y-auto">
                        {filteredSubscribers.map((sub) => (
                          <div
                            key={sub.email}
                            className="px-5 py-3 flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="font-semibold text-[#14271C] truncate">
                              {sub.email}
                            </span>
                            <span className="text-[11px] text-[#647569] tabular-nums whitespace-nowrap shrink-0">
                              {formatShortDate(sub.subscribedAt)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </div>
              )}

              {/* ============== 6. HIKMAT BLOG TAB (MASTER-DETAIL) ============== */}
              {tab === 'blog' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h1 className="text-xl font-bold text-[#14271C]">Hikmat Journal Editor</h1>
                      <p className="text-xs text-[#5E7064]">
                        Publish Unani educational guides linked directly to catalog products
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
                        className="px-3.5 py-2 rounded-lg border border-[#D4DDD5] bg-white hover:bg-[#F5F7F5] text-xs font-semibold text-[#14271C] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>New Article</span>
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={handleSaveBlog}
                        className="px-4 py-2 rounded-lg bg-[#0B4624] hover:bg-[#125A31] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5 text-[#E5BC4A]" />
                        <span>Save Blog Articles</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Left Article List */}
                    <div className="lg:col-span-4 bg-white border border-[#E2E6E2] rounded-xl overflow-hidden">
                      <div className="px-4 py-3 border-b border-[#E2E6E2] text-xs font-bold text-[#14271C]">
                        Articles ({blogDraft.length})
                      </div>
                      {blogDraft.length === 0 ? (
                        <div className="p-6 text-center text-xs text-[#647569]">
                          No articles yet. Create your first article.
                        </div>
                      ) : (
                        <div className="divide-y divide-[#EEF2EE]">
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
                                  selected ? 'bg-[#EFF5F0]' : 'hover:bg-[#FAFBFA]'
                                }`}
                              >
                                <div className="text-[11px] font-semibold text-[#0B4624]">
                                  {article.category} · {article.readTime}
                                </div>
                                <div className="text-xs font-bold text-[#14271C] mt-0.5 line-clamp-2">
                                  {article.title}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Right Article Editor */}
                    <div className="lg:col-span-8 bg-white border border-[#E2E6E2] rounded-xl p-5 sm:p-6">
                      {!activeArticle ? (
                        <div className="p-8 text-center text-xs text-[#647569]">
                          Select an article from the left list or create a new one.
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EEF2EE]">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#5E7064]">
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
                                  className="px-2.5 py-1 rounded-md bg-[#B92B1D] text-white text-xs font-bold cursor-pointer"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteBlogId(null)}
                                  className="px-2.5 py-1 rounded-md border border-[#D4DDD5] text-xs font-semibold text-[#54655A] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteBlogId(activeArticle.id)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B92B1D] hover:underline cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete Article</span>
                              </button>
                            )}
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                              className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                                className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                                className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                                className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] bg-white focus:outline-none focus:border-[#0B4624]"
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
                            <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                              className="w-full px-3 py-2 text-xs leading-relaxed rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ============== 7. SETTINGS & SECURITY TAB ============== */}
              {tab === 'settings' && settingsDraft && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Storefront & Privacy Settings */}
                  <form
                    onSubmit={handleSaveSettings}
                    className="lg:col-span-7 bg-white border border-[#E2E6E2] rounded-xl p-5 sm:p-6 space-y-5"
                  >
                    <div>
                      <h2 className="text-base font-bold text-[#14271C]">
                        Storefront & Delivery Settings
                      </h2>
                      <p className="text-xs text-[#5E7064]">
                        Configure brand identity, shipping thresholds, and entry gate behavior
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#14271C] mb-1">
                          Brand Name
                        </label>
                        <input
                          value={settingsDraft.brandName}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, brandName: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                          className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] tabular-nums focus:outline-none focus:border-[#0B4624]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                          className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] tabular-nums focus:outline-none focus:border-[#0B4624]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                          className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] tabular-nums focus:outline-none focus:border-[#0B4624]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                          className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] tabular-nums focus:outline-none focus:border-[#0B4624]"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#EEF2EE] space-y-3">
                      <div className="text-xs font-bold text-[#14271C]">
                        Portal Visibility & Gate Controls
                      </div>

                      <div className="flex items-start justify-between gap-4 p-3.5 rounded-lg border border-[#E2E6E2] bg-[#FAFBF9]">
                        <div>
                          <div className="text-xs font-bold text-[#14271C]">
                            Show Admin Entry Gate Before Website Opens
                          </div>
                          <p className="text-[11px] text-[#5E7064] mt-0.5">
                            Shows the Admin Verification portal before entering the public storefront.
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
                            settingsDraft.gateEnabled ? 'bg-[#0B4624]' : 'bg-[#C7D0C8]'
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 rounded-full bg-white transition-transform ${
                              settingsDraft.gateEnabled ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-start justify-between gap-4 p-3.5 rounded-lg border border-[#E2E6E2] bg-[#FAFBF9]">
                        <div>
                          <div className="text-xs font-bold text-[#14271C]">
                            Strict Private Storefront Mode
                          </div>
                          <p className="text-[11px] text-[#5E7064] mt-0.5">
                            Locks the entire storefront behind admin login and hides the customer bypass link.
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
                            settingsDraft.strictPrivateStorefront
                              ? 'bg-[#0B4624]'
                              : 'bg-[#C7D0C8]'
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 rounded-full bg-white transition-transform ${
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
                      className="px-5 py-2.5 rounded-lg bg-[#0B4624] hover:bg-[#125A31] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 text-[#E5BC4A]" />
                      <span>Save Store Settings</span>
                    </button>
                  </form>

                  {/* Admin Password Security */}
                  <div className="lg:col-span-5 bg-white border border-[#E2E6E2] rounded-xl p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className="text-base font-bold text-[#14271C]">Admin Security</h2>
                        <p className="text-xs text-[#5E7064]">
                          Update your backend master password
                        </p>
                      </div>
                      <ShieldCheck className="w-5 h-5 text-[#0B4624]" />
                    </div>

                    {usingEnvPasscode ? (
                      <div className="p-4 rounded-lg bg-[#FEF7E8] border border-[#F0D58C] text-xs text-[#73510A] leading-relaxed">
                        Password is currently controlled by the server{' '}
                        <code className="font-mono font-bold">ADMIN_PASSCODE</code> environment
                        variable. Remove or update it in server secrets to change credentials.
                      </div>
                    ) : (
                      <form onSubmit={handleChangePassword} className="space-y-3.5">
                        <div>
                          <label className="block text-xs font-bold text-[#14271C] mb-1">
                            Current Password
                          </label>
                          <input
                            required
                            type={showSecurityPasswords ? 'text' : 'password'}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#14271C] mb-1">
                            New Password
                          </label>
                          <input
                            required
                            type={showSecurityPasswords ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#14271C] mb-1">
                            Confirm New Password
                          </label>
                          <input
                            required
                            type={showSecurityPasswords ? 'text' : 'password'}
                            value={confirmNewPassword}
                            onChange={(e) => setConfirmNewPassword(e.target.value)}
                            className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowSecurityPasswords((s) => !s)}
                          className="text-[11px] font-semibold text-[#0B4624] hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          {showSecurityPasswords ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {showSecurityPasswords ? 'Hide passwords' : 'Show passwords'}
                          </span>
                        </button>
                        <button
                          type="submit"
                          disabled={saving}
                          className="w-full py-2.5 rounded-lg bg-[#0B4624] hover:bg-[#125A31] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5 text-[#E5BC4A]" />
                          <span>Update Admin Password</span>
                        </button>
                      </form>
                    )}

                    <div className="pt-4 border-t border-[#EEF2EE]">
                      <button
                        type="button"
                        onClick={onLogout}
                        className="w-full py-2.5 rounded-lg border border-[#F2C6BE] bg-[#FDF0EE] hover:bg-[#F9DFDB] text-[#B92B1D] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out & Lock Backend</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Product Create / Edit Modal with Live Visual Preview */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-[#D4DDD5] max-w-2xl w-full overflow-hidden shadow-2xl my-6">
            <div className="px-6 py-4 bg-[#0B4624] text-white flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold">
                  {isNewProduct ? 'Add New Herbal Remedy' : `Edit ${editingProduct.name}`}
                </h3>
                <p className="text-[11px] text-[#C8DDD0]">
                  Changes sync immediately to the live storefront catalog
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveProduct}
              className="p-6 space-y-4 max-h-[82vh] overflow-y-auto"
            >
              {/* Live Product Preview Strip */}
              <div className="p-3.5 rounded-xl bg-[#FAFBF9] border border-[#E2E6E2] flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg bg-white border border-[#E2E6E2] flex items-center justify-center shrink-0 overflow-hidden p-1">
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
                  <div className="text-[11px] font-semibold text-[#5E7064]">Live Card Preview</div>
                  <div className="text-sm font-bold text-[#14271C] truncate">
                    {editingProduct.name || 'Untitled Herbal Remedy'}
                  </div>
                  <div className="text-xs text-[#0B4624] font-bold tabular-nums mt-0.5">
                    {formatPKR(Number(editingProduct.price) || 0)}
                    {editingProduct.originalPrice &&
                    Number(editingProduct.originalPrice) > Number(editingProduct.price) ? (
                      <span className="ml-2 font-normal text-[#647569]">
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
                  <label className="block text-xs font-bold text-[#14271C] mb-1">
                    Product Name *
                  </label>
                  <input
                    required
                    value={editingProduct.name || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#14271C] mb-1">
                    Subtitle / Key Benefit *
                  </label>
                  <input
                    required
                    value={editingProduct.subtitle || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, subtitle: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#14271C] mb-1">Category</label>
                  <select
                    value={editingProduct.category || 'piles-gut'}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as Exclude<CategoryId, 'all'>,
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] bg-white focus:outline-none focus:border-[#0B4624]"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] bg-white focus:outline-none focus:border-[#0B4624]"
                  >
                    <option value="bestseller">Bestsellers</option>
                    <option value="bundle">Bundle Deal</option>
                    <option value="bulk">Bulk Herb</option>
                    <option value="refill">Refill Pack</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#14271C] mb-1">
                    Pack Size *
                  </label>
                  <input
                    required
                    value={editingProduct.packSize || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, packSize: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] tabular-nums focus:outline-none focus:border-[#0B4624]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] tabular-nums focus:outline-none focus:border-[#0B4624]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#14271C] mb-1">
                    Highlight Tag (Optional)
                  </label>
                  <input
                    value={editingProduct.badge || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, badge: e.target.value })
                    }
                    placeholder="e.g. Best Seller"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#14271C] mb-1">
                    Product Visual Preset
                  </label>
                  <select
                    value={editingProduct.visual || 'qurs'}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        visual: e.target.value as VisualStyle,
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] bg-white focus:outline-none focus:border-[#0B4624]"
                  >
                    {VISUAL_OPTIONS.map((v) => (
                      <option key={v.value} value={v.value}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14271C] mb-1">
                  Benefits Description
                </label>
                <textarea
                  rows={2}
                  value={editingProduct.benefits || ''}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, benefits: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#14271C] mb-1">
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
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#14271C] mb-1">
                    Recommended Dosage
                  </label>
                  <input
                    value={editingProduct.dosage || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, dosage: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-[#CFD8D0] focus:outline-none focus:border-[#0B4624]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#EEF2EE] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 rounded-lg border border-[#CFD8D0] text-xs font-semibold text-[#47574C] hover:bg-[#F5F7F5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#0B4624] hover:bg-[#125A31] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 text-[#E5BC4A]" />
                  <span>
                    {saving
                      ? 'Saving...'
                      : isNewProduct
                        ? 'Create Product'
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
