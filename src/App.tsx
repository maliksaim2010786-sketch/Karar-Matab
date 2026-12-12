import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  Leaf,
  Award,
  Truck,
  Headphones,
  Bell,
  Check,
  Phone,
  Lock,
} from 'lucide-react';
import {
  CATEGORIES,
  PRODUCTS,
  CUSTOM_BASKET_PRESETS,
  UPCOMING_FORMULATIONS,
  BLOG_ARTICLES,
  DEFAULT_HERO_SLIDES,
  DEFAULT_STORE_SETTINGS,
  CategoryId,
  Product,
  ProductReview,
  OrderRecord,
  CustomBasketPreset,
  BlogArticle,
  HeroSlide,
  StoreSettings,
  StoreRoom,
  StoreVideo,
  StorefrontData,
  AnimationBinding,
  VisualStyle,
  formatPKR,
} from './data/catalog';
import {
  KararLogoMark,
  CategoryIcon,
  HeroApothecaryComposition,
  ProductVisual,
  StarburstBadge,
} from './components/ApothecaryArt';
import { Header, PageRoute } from './components/Header';
import { AddToCartControl, CartDrawer, CartItem, ProductModal } from './components/Modals';
import {
  RemediesPage,
  HerbsPage,
  CustomBasketsPage,
  ComboDealsPage,
  HakeemConsultPage,
  BlogPage,
  ProductDetailPage,
  AboutSupportPage,
} from './components/Pages';
import {
  CheckoutPage,
  OrdersPage,
  WishlistPage,
} from './components/EcommercePages';
import { AdminDashboard, AdminGateScreen } from './components/AdminPanel';
import {
  AnimatedBindingBox,
  AnimatedWordText,
  AnimatedLetterText,
  ScrollRevealSection,
  MotionCardWrapper,
  FlyToCartOverlay,
  FlyingCartItem,
  IntroSplashScreen,
  VideoPlayerFrame,
} from './components/StoreAnimations';

interface AdminStatusResponse {
  requiresSetup: boolean;
  usingEnvPasscode: boolean;
  authenticated: boolean;
  gateEnabled: boolean;
  strictPrivateStorefront: boolean;
}

function parseHashRoute(): { page: PageRoute; productId: string | null } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { page: 'home', productId: null };
  if (hash.startsWith('product/')) {
    return { page: 'product', productId: hash.slice('product/'.length) };
  }
  const validPages: PageRoute[] = [
    'home',
    'remedies',
    'herbs',
    'baskets',
    'deals',
    'consult',
    'blog',
    'about',
    'wishlist',
    'checkout',
    'orders',
    'admin',
  ];
  if (validPages.includes(hash as PageRoute)) {
    return { page: hash as PageRoute, productId: null };
  }
  return { page: 'home', productId: null };
}

export default function App() {
  const initialRoute = parseHashRoute();
  const [currentPage, setCurrentPage] = useState<PageRoute>(initialRoute.page);
  const [activeProductId, setActiveProductId] = useState<string | null>(initialRoute.productId);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [heroIndex, setHeroIndex] = useState(0);
  const [activePreset, setActivePreset] = useState<CustomBasketPreset | null>(null);

  // Admin & Backend State (token held strictly in React memory, never localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string>('Administrator');
  const [adminStatus, setAdminStatus] = useState<AdminStatusResponse | null>(null);
  const [adminViewMode, setAdminViewMode] = useState<'loading' | 'gate' | 'dashboard' | 'storefront'>(
    initialRoute.page === 'admin' ? 'gate' : 'storefront'
  );
  const [showIntroSplash, setShowIntroSplash] = useState<boolean>(
    initialRoute.page !== 'admin'
  );
  const [flyingCartItems, setFlyingCartItems] = useState<FlyingCartItem[]>([]);
  const [cartPulseKey, setCartPulseKey] = useState<number>(0);
  const lastAddOriginRef = React.useRef<{
    x: number;
    y: number;
    imgSrc?: string;
    ts: number;
  } | null>(null);

  // Dynamic Backend-Driven Storefront Content
  const [storeProducts, setStoreProducts] = useState<Product[]>(PRODUCTS);
  const [storeCategories, setStoreCategories] = useState<{ id: Exclude<CategoryId, 'all'>; name: string }[]>(CATEGORIES);
  const [storePresets, setStorePresets] = useState<CustomBasketPreset[]>(CUSTOM_BASKET_PRESETS);
  const [storeUpcoming, setStoreUpcoming] = useState<{ id: string; name: string; visual: VisualStyle }[]>(UPCOMING_FORMULATIONS);
  const [storeBlogArticles, setStoreBlogArticles] = useState<BlogArticle[]>(BLOG_ARTICLES);
  const [storeHeroSlides, setStoreHeroSlides] = useState<HeroSlide[]>(DEFAULT_HERO_SLIDES);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [serverReviews, setServerReviews] = useState<Record<string, ProductReview[]>>({});
  const [storeRooms, setStoreRooms] = useState<StoreRoom[]>([]);
  const [storeVideos, setStoreVideos] = useState<StoreVideo[]>([]);
  const [storeAnimationBindings, setStoreAnimationBindings] = useState<AnimationBinding[]>([]);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = window.localStorage.getItem('karar_matab_cart_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [notifiedIds, setNotifiedIds] = useState<string[]>([]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSaved, setNewsletterSaved] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; detail?: string; isCart?: boolean } | null>(null);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('karar_matab_wishlist_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = window.localStorage.getItem('karar_matab_orders_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('karar_matab_recent_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [userReviews, setUserReviews] = useState<Record<string, ProductReview[]>>(() => {
    try {
      const saved = window.localStorage.getItem('karar_matab_reviews_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('karar_matab_dark_mode_v1');
      if (saved !== null) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return false;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('karar_matab_dark_mode_v1', JSON.stringify(isDarkMode));
      if (isDarkMode) {
        document.documentElement.classList.add('dark-theme');
      } else {
        document.documentElement.classList.remove('dark-theme');
      }
    } catch {
      // ignore
    }
  }, [isDarkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem('karar_matab_cart_v1', JSON.stringify(cartItems));
    } catch {
      // ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem('karar_matab_wishlist_v1', JSON.stringify(wishlistIds));
    } catch {
      // ignore storage errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem('karar_matab_orders_v1', JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem('karar_matab_recent_v1', JSON.stringify(recentlyViewedIds));
    } catch {
      // ignore storage errors
    }
  }, [recentlyViewedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem('karar_matab_reviews_v1', JSON.stringify(userReviews));
    } catch {
      // ignore storage errors
    }
  }, [userReviews]);

  const applyStorefrontData = (data: StorefrontData) => {
    if (Array.isArray(data.products)) setStoreProducts(data.products);
    if (Array.isArray(data.categories)) setStoreCategories(data.categories);
    if (Array.isArray(data.presets)) setStorePresets(data.presets);
    if (Array.isArray(data.upcoming)) setStoreUpcoming(data.upcoming);
    if (Array.isArray(data.blogArticles)) setStoreBlogArticles(data.blogArticles);
    if (Array.isArray(data.heroSlides) && data.heroSlides.length > 0) {
      setStoreHeroSlides(data.heroSlides);
    }
    if (data.settings) setStoreSettings(data.settings);
    if (data.reviews && typeof data.reviews === 'object') setServerReviews(data.reviews);
    if (Array.isArray(data.rooms)) setStoreRooms(data.rooms);
    if (Array.isArray(data.videos)) setStoreVideos(data.videos);
    if (Array.isArray(data.animationBindings)) setStoreAnimationBindings(data.animationBindings);
  };

  const fetchBackendState = async (tokenOverride?: string | null) => {
    const activeToken = tokenOverride !== undefined ? tokenOverride : adminToken;
    const headers: Record<string, string> = activeToken
      ? { Authorization: `Bearer ${activeToken}` }
      : {};
    try {
      const [statusRes, storeRes] = await Promise.all([
        fetch('/api/admin/status', { headers, cache: 'no-store' }),
        fetch('/api/storefront', { headers, cache: 'no-store' }),
      ]);
      if (!statusRes.ok) {
        throw new Error('Failed to verify admin status');
      }
      const statusData = (await statusRes.json()) as AdminStatusResponse;
      setAdminStatus(statusData);

      if (storeRes.ok) {
        const storeData = await storeRes.json();
        if (storeData?.settings) {
          setStoreSettings((prev) => ({ ...prev, ...storeData.settings }));
        }
        if (!storeData?.locked) {
          applyStorefrontData(storeData as StorefrontData);
        }
      }

      setAdminViewMode((prevMode) => {
        if (currentPage === 'admin') {
          return activeToken && statusData.authenticated ? 'dashboard' : 'gate';
        }
        if (statusData.strictPrivateStorefront && !(activeToken && statusData.authenticated)) {
          return 'gate';
        }
        if (prevMode === 'dashboard' && activeToken && statusData.authenticated) {
          return 'dashboard';
        }
        return 'storefront';
      });
    } catch {
      setAdminViewMode((prev) => (currentPage === 'admin' ? 'gate' : prev));
    }
  };

  useEffect(() => {
    fetchBackendState(null);
  }, []);

  // Capture the clicked button or product visual rect so FlyToCart launches from the exact item
  useEffect(() => {
    const capturePointerOrigin = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const btn = target.closest('button');
      const anchor = btn || target;
      const card = anchor.closest('[class*="rounded-xl"], [class*="rounded-2xl"], [class*="rounded-lg"]');
      const cardVisual = card?.querySelector('img, svg') as HTMLElement | null;
      const visualRect = cardVisual?.getBoundingClientRect();
      const useCardVisual =
        visualRect &&
        visualRect.width >= 24 &&
        visualRect.width <= 380 &&
        visualRect.height >= 24;
      const rect = useCardVisual ? visualRect : anchor.getBoundingClientRect();
      if (rect.width > 0 || rect.height > 0) {
        lastAddOriginRef.current = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          imgSrc:
            useCardVisual && cardVisual?.tagName === 'IMG'
              ? cardVisual.getAttribute('src') || undefined
              : undefined,
          ts: Date.now(),
        };
      }
    };
    window.addEventListener('pointerdown', capturePointerOrigin, true);
    window.addEventListener('click', capturePointerOrigin, true);
    return () => {
      window.removeEventListener('pointerdown', capturePointerOrigin, true);
      window.removeEventListener('click', capturePointerOrigin, true);
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setCurrentPage(parsed.page);
      setActiveProductId(parsed.productId);
      if (parsed.page === 'admin') {
        setAdminViewMode(adminToken ? 'dashboard' : 'gate');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [adminToken]);

  const navigate = (page: PageRoute, productId?: string) => {
    if (page === 'admin') {
      window.location.hash = '#/admin';
      setCurrentPage('admin');
      setActiveProductId(null);
      setAdminViewMode(adminToken ? 'dashboard' : 'gate');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (page === 'product' && productId) {
      window.location.hash = `#/product/${productId}`;
      setCurrentPage('product');
      setActiveProductId(productId);
    } else if (page === 'home') {
      window.location.hash = '#/';
      setCurrentPage('home');
      setActiveProductId(null);
    } else {
      window.location.hash = `#/${page}`;
      setCurrentPage(page);
      setActiveProductId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (text: string, isCart = false, detail?: string) => {
    setToastMsg({ text, isCart, detail });
    setTimeout(() => {
      setToastMsg((prev) =>
        prev?.text === text && prev?.detail === detail ? null : prev
      );
    }, 3200);
  };

  const getCartQty = (id: string) =>
    cartItems.find((item) => item.id === id)?.quantity || 0;

  const launchFlyToCart = (
    productName: string,
    visual: VisualStyle,
    customImage?: string
  ) => {
    if (cartOpen) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setCartPulseKey((k) => k + 1);
      return;
    }

    const cartEl = document.getElementById('header-cart-target');
    if (!cartEl) return;
    const cartRect = cartEl.getBoundingClientRect();
    const endX = cartRect.left + cartRect.width / 2;
    const endY = cartRect.top + cartRect.height / 2;

    const origin = lastAddOriginRef.current;
    const isFreshOrigin = origin && Date.now() - origin.ts < 1200;
    const startX = isFreshOrigin ? origin.x : window.innerWidth / 2;
    const startY = isFreshOrigin ? origin.y : window.innerHeight * 0.55;
    const resolvedImage = customImage || (isFreshOrigin ? origin.imgSrc : undefined);

    const flyId = `fly-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setFlyingCartItems((prev) => [
      ...prev.slice(-4),
      {
        id: flyId,
        productName,
        visual,
        customImage: resolvedImage,
        startX,
        startY,
        endX,
        endY,
      },
    ]);
  };

  const addToCart = (
    product: Product,
    qty = 1,
    variantLabel?: string,
    overridePrice?: number,
    overrideId?: string
  ) => {
    const lineId = overrideId || product.id;
    const linePrice = overridePrice ?? product.price;
    const lineName =
      variantLabel && overrideId && overrideId !== product.id
        ? `${product.name} (${variantLabel.split('(')[0].trim()})`
        : product.name;

    launchFlyToCart(lineName, product.visual, product.customImage);

    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === lineId);
      if (existing) {
        return prev.map((i) =>
          i.id === lineId ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [
        ...prev,
        {
          id: lineId,
          name: lineName,
          price: linePrice,
          originalPrice: product.originalPrice,
          quantity: qty,
          visual: product.visual,
          customImage: product.customImage,
          subtitle: variantLabel || product.packSize,
        },
      ];
    });
    showToast('Product Added Successfully!', true, lineName);
  };

  const handleBuyNow = (
    product: Product,
    qty = 1,
    variantLabel?: string,
    overridePrice?: number,
    overrideId?: string
  ) => {
    addToCart(product, qty, variantLabel, overridePrice, overrideId);
    setCartOpen(false);
    navigate('checkout');
  };

  const toggleWishlist = (product: Product) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product.id);
      if (exists) {
        showToast(`Removed "${product.name}" from wishlist`);
        return prev.filter((id) => id !== product.id);
      }
      showToast(`Saved "${product.name}" to wishlist`);
      return [product.id, ...prev];
    });
  };

  const recordOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev.filter((o) => o.orderRef !== order.orderRef)]);
    showToast(`Order #${order.orderRef} confirmed!`);
  };

  const syncOrder = (order: OrderRecord) => {
    setOrders((prev) => {
      const exists = prev.some((o) => o.orderRef === order.orderRef);
      if (exists) {
        return prev.map((o) => (o.orderRef === order.orderRef ? order : o));
      }
      return [order, ...prev];
    });
  };

  const handleReorderItems = (orderItems: { productId: string; quantity: number }[]) => {
    let addedCount = 0;
    orderItems.forEach(({ productId, quantity }) => {
      const baseId = productId.split('__')[0];
      const found = storeProducts.find((p) => p.id === baseId);
      if (found) {
        addToCart(found, quantity);
        addedCount += 1;
      }
    });
    if (addedCount > 0) {
      setCartOpen(true);
    } else {
      navigate('remedies');
    }
  };

  const handleAddReview = (productId: string, review: ProductReview) => {
    setUserReviews((prev) => ({
      ...prev,
      [productId]: [review, ...(prev[productId] || [])],
    }));
    showToast('Thank you! Your review has been posted.');
  };

  const addCustomBasketToCart = (name: string, price: number, items: Product[]) => {
    const customId = `custom-basket-${Date.now()}`;
    launchFlyToCart(name, 'basket-gut');
    setCartItems((prev) => [
      ...prev,
      {
        id: customId,
        name,
        price,
        quantity: 1,
        visual: 'basket-gut',
        subtitle: items.map((i) => i.name.split('(')[0].trim()).join(' + '),
      },
    ]);
    window.setTimeout(() => setCartOpen(true), 920);
    showToast('Product Added Successfully!', true, name);
  };

  const updateCartQty = (id: string, delta: number) => {
    if (delta > 0 && !cartOpen) {
      const existing = cartItems.find((item) => item.id === id);
      if (existing) {
        launchFlyToCart(existing.name, existing.visual, existing.customImage);
        showToast('Product Added Successfully!', true, existing.name);
      }
    }
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setCartItems([]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const bundleDeals = useMemo(() => storeProducts.filter((p) => p.section === 'bundle').slice(0, 3), [storeProducts]);
  const superDeals = useMemo(() => {
    const preferred = storeProducts.filter((p) =>
      ['arq-e-kasni-liver-tonic', 'organic-ispaghul-husk', 'jawarish-jalinoos'].includes(p.id)
    );
    if (preferred.length >= 3) return preferred.slice(0, 3);
    const others = storeProducts.filter(
      (p) => !preferred.some((x) => x.id === p.id) && (p.discountPercent || 0) >= 20 && p.section !== 'bundle'
    );
    return [...preferred, ...others].slice(0, 3);
  }, [storeProducts]);
  const bulkHerbs = useMemo(() => storeProducts.filter((p) => p.section === 'bulk'), [storeProducts]);
  const monthlyRefills = useMemo(() => storeProducts.filter((p) => p.section === 'refill'), [storeProducts]);
  const bestsellers = useMemo(() => storeProducts.filter((p) => p.section === 'bestseller'), [storeProducts]);
  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => storeProducts.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [recentlyViewedIds, storeProducts]
  );

  const visibleRooms = useMemo(
    () => storeRooms.filter((r) => r.visible !== false).sort((a, b) => (a.order || 0) - (b.order || 0)),
    [storeRooms]
  );
  const galleryVideos = useMemo(
    () =>
      storeVideos
        .filter((v) => v.visible !== false && (!v.roomId || v.roomId === 'gallery'))
        .sort((a, b) => (a.order || 0) - (b.order || 0)),
    [storeVideos]
  );

  const activeProduct =
    storeProducts.find((p) => p.id === activeProductId) || storeProducts[0] || PRODUCTS[0];

  const activeProductReviews = useMemo(() => {
    const fromServer = serverReviews[activeProduct.id] || [];
    const fromLocal = userReviews[activeProduct.id] || [];
    const seen = new Set<string>();
    const combined: ProductReview[] = [];
    for (const r of [...fromServer, ...fromLocal]) {
      if (!seen.has(r.id)) {
        seen.add(r.id);
        combined.push(r);
      }
    }
    return combined;
  }, [activeProduct.id, serverReviews, userReviews]);

  const handleOpenProduct = (product: Product) => {
    setRecentlyViewedIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8));
    navigate('product', product.id);
  };

  const handleCategoryClick = (categoryId: Exclude<CategoryId, 'all'>) => {
    setActiveCategory(categoryId);
    navigate('remedies');
  };

  const handleHeroPrimary = () => {
    if (heroIndex === 0) navigate('deals');
    else if (heroIndex === 1) navigate('herbs');
    else {
      setActivePreset(storePresets[0] || CUSTOM_BASKET_PRESETS[0]);
      navigate('baskets');
    }
  };

  const handleHeroSecondary = () => {
    if (heroIndex === 0) {
      navigate('consult');
    } else if (heroIndex === 1) {
      setActivePreset(storePresets[0] || CUSTOM_BASKET_PRESETS[0]);
      navigate('baskets');
    } else {
      navigate('remedies');
    }
  };

  const toggleNotify = (id: string, name: string) => {
    if (notifiedIds.includes(id)) return;
    setNotifiedIds((prev) => [...prev, id]);
    showToast(`You will be notified when "${name}" launches`);
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail.trim() }),
      });
    } catch {
      // ignore offline fallback
    }
    setNewsletterSaved(true);
    setNewsletterEmail('');
    showToast('Subscribed to Karar Matab Hikmat updates');
  };

  const safeHeroIndex = heroIndex % Math.max(1, storeHeroSlides.length);
  const currentSlide = storeHeroSlides[safeHeroIndex] || DEFAULT_HERO_SLIDES[0];

  if (adminViewMode === 'loading') {
    return (
      <div className="min-h-screen bg-[#014024] text-white flex flex-col items-center justify-center p-6">
        <KararLogoMark className="w-14 h-14 mb-3 animate-pulse" />
        <div className="text-sm font-semibold text-[#D6E7DA]">Loading {storeSettings.brandName}...</div>
      </div>
    );
  }

  if (adminViewMode === 'gate') {
    return (
      <AdminGateScreen
        requiresSetup={Boolean(adminStatus?.requiresSetup)}
        strictPrivateStorefront={Boolean(
          adminStatus?.strictPrivateStorefront ?? storeSettings.strictPrivateStorefront
        )}
        brandName={storeSettings.brandName}
        onAuthenticated={async (token, username) => {
          setAdminToken(token);
          if (username && username.trim()) {
            setAdminUsername(username.trim());
          }
          await fetchBackendState(token);
          setAdminViewMode('dashboard');
          if (currentPage === 'admin') {
            window.location.hash = '#/';
            setCurrentPage('home');
          }
        }}
        onEnterPublicStorefront={() => {
          setAdminViewMode('storefront');
          if (currentPage === 'admin') {
            window.location.hash = '#/';
            setCurrentPage('home');
          }
        }}
      />
    );
  }

  if (adminViewMode === 'dashboard' && adminToken) {
    return (
      <AdminDashboard
        token={adminToken}
        adminUsername={adminUsername}
        onLogout={() => {
          setAdminToken(null);
          setAdminViewMode('gate');
          fetchBackendState(null);
        }}
        onPreviewStorefront={() => {
          setAdminViewMode('storefront');
          if (currentPage === 'admin') {
            window.location.hash = '#/';
            setCurrentPage('home');
          }
        }}
        onStorefrontUpdated={(data) => {
          applyStorefrontData(data);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#15241B]">
      <IntroSplashScreen
        visible={showIntroSplash}
        brandName={storeSettings.brandName}
        onComplete={() => setShowIntroSplash(false)}
      />

      <FlyToCartOverlay
        items={flyingCartItems}
        onComplete={(id) => {
          setFlyingCartItems((prev) => prev.filter((item) => item.id !== id));
          setCartPulseKey((k) => k + 1);
        }}
      />

      <Header
        products={storeProducts}
        brandName={storeSettings.brandName}
        announcementText={storeSettings.announcementText}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          if (val.trim() && currentPage === 'remedies' && activeCategory !== 'all') {
            setActiveCategory('all');
          }
        }}
        onSearchSubmit={() => {
          setActiveCategory('all');
          navigate('remedies');
        }}
        onSelectProduct={handleOpenProduct}
        onAddToCart={addToCart}
        cartCount={cartCount}
        cartPulseKey={cartPulseKey}
        wishlistCount={wishlistIds.length}
        ordersCount={orders.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenWhatsAppOrder={() => setCartOpen(true)}
        currentPage={currentPage}
        introReady={!showIntroSplash}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
        animationBindings={storeAnimationBindings}
        onNavigate={(page) => {
          if (page === 'remedies') setActiveCategory('all');
          navigate(page);
        }}
      />

      <motion.main
        initial={showIntroSplash ? { opacity: 0, scale: 0.985 } : false}
        animate={{
          opacity: showIntroSplash ? 0 : 1,
          scale: showIntroSplash ? 0.985 : 1,
        }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1"
      >
        <AnimatedBindingBox targetId="page-wrapper" bindings={storeAnimationBindings}>
        {currentPage === 'remedies' && (
          <RemediesPage
            products={storeProducts}
            categories={storeCategories}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
            cartItems={cartItems}
            wishlistIds={wishlistIds}
            recentlyViewedProducts={recentlyViewedProducts}
            onToggleWishlist={toggleWishlist}
            onQuickView={(p) => setQuickViewProduct(p)}
            onUpdateCartQty={updateCartQty}
            onOpenCart={() => setCartOpen(true)}
            onOpenProduct={handleOpenProduct}
            onAddToCart={addToCart}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'herbs' && (
          <HerbsPage
            products={storeProducts}
            cartItems={cartItems}
            onUpdateCartQty={updateCartQty}
            onOpenCart={() => setCartOpen(true)}
            onOpenProduct={handleOpenProduct}
            onAddToCart={addToCart}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'baskets' && (
          <CustomBasketsPage
            products={storeProducts}
            presets={storePresets}
            initialPreset={activePreset}
            onAddCustomBasket={addCustomBasketToCart}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'deals' && (
          <ComboDealsPage
            products={storeProducts}
            cartItems={cartItems}
            onUpdateCartQty={updateCartQty}
            onOpenCart={() => setCartOpen(true)}
            onOpenProduct={handleOpenProduct}
            onAddToCart={addToCart}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'consult' && (
          <HakeemConsultPage
            products={storeProducts}
            categories={storeCategories}
            whatsappPhone={storeSettings.whatsappPhone}
            onAddToCart={addToCart}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'blog' && (
          <BlogPage
            products={storeProducts}
            articles={storeBlogArticles}
            onAddToCart={addToCart}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'product' && (
          <ProductDetailPage
            product={activeProduct}
            relatedProducts={storeProducts.filter((p) => p.id !== activeProduct.id)}
            cartItems={cartItems}
            wishlistIds={wishlistIds}
            customReviews={activeProductReviews}
            onToggleWishlist={toggleWishlist}
            onAddReview={handleAddReview}
            onOpenCart={() => setCartOpen(true)}
            onUpdateCartQty={updateCartQty}
            onAddToCart={addToCart}
            onBuyNow={handleBuyNow}
            onOpenProduct={handleOpenProduct}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'wishlist' && (
          <WishlistPage
            products={storeProducts}
            wishlistIds={wishlistIds}
            cartItems={cartItems}
            onToggleWishlist={toggleWishlist}
            onAddToCart={addToCart}
            onUpdateCartQty={updateCartQty}
            onOpenCart={() => setCartOpen(true)}
            onOpenProduct={handleOpenProduct}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'checkout' && (
          <CheckoutPage
            items={cartItems}
            freeDeliveryThreshold={storeSettings.freeDeliveryThreshold}
            standardDeliveryFee={storeSettings.standardDeliveryFee}
            expressDeliveryFee={storeSettings.expressDeliveryFee}
            whatsappPhone={storeSettings.whatsappPhone}
            onUpdateQty={updateCartQty}
            onRemoveItem={removeCartItem}
            onClearCart={clearCart}
            onRecordOrder={recordOrder}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'orders' && (
          <OrdersPage
            orders={orders}
            products={storeProducts}
            onSyncOrder={syncOrder}
            onReorderItems={handleReorderItems}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'about' && <AboutSupportPage onNavigate={navigate} />}

        {currentPage === 'home' && (
          <>
            {/* 1. HERO CAROUSEL BANNER */}
            <section className="relative bg-[#014024] text-white overflow-hidden">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-3 sm:pt-6 sm:pb-4 relative">
                {/* Carousel Arrows */}
                <button
                  type="button"
                  onClick={() =>
                    setHeroIndex((i) => (i - 1 + storeHeroSlides.length) % storeHeroSlides.length)
                  }
                  aria-label="Previous slide"
                  className="hidden sm:flex absolute left-2 lg:left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#002916]/85 hover:bg-[#002916] items-center justify-center text-white transition-colors cursor-pointer z-10"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setHeroIndex((i) => (i + 1) % storeHeroSlides.length)}
                  aria-label="Next slide"
                  className="hidden sm:flex absolute right-2 lg:right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#002916]/85 hover:bg-[#002916] items-center justify-center text-white transition-colors cursor-pointer z-10"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <AnimatedBindingBox targetId="hero-section" bindings={storeAnimationBindings}>
                <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-4 sm:px-8">
                  <div className="lg:col-span-6 space-y-5">
                    <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                      <AnimatedWordText
                        key={`hero-title-${currentSlide.id}-${!showIntroSplash}`}
                        as="h1"
                        text={currentSlide.title}
                        ready={!showIntroSplash}
                        delay={0.1}
                        stagger={0.02}
                        splitBy="letter"
                        targetId="hero-heading"
                        bindings={storeAnimationBindings}
                        highlightWords={['Pure', 'Shilajit', 'Majoon', 'Kalonji', 'Jari', 'Bootiyan', '30%', 'Free', 'Natural']}
                        highlightClassName="text-[#E5BC4A]"
                        className="text-3xl sm:text-[44px] font-extrabold leading-[1.12] tracking-tight whitespace-pre-line text-white drop-shadow"
                      />
                      <motion.div
                        key={`hero-badge-${currentSlide.id}-${!showIntroSplash}`}
                        initial={{ opacity: 0, scale: 0.45, rotate: -22 }}
                        animate={
                          !showIntroSplash
                            ? {
                                opacity: 1,
                                scale: [0.45, 1.1, 1],
                                rotate: [-22, 6, 0],
                                y: [0, -4, 0],
                              }
                            : { opacity: 0, scale: 0.45 }
                        }
                        transition={{
                          duration: 0.75,
                          delay: 0.42,
                          ease: [0.16, 1, 0.3, 1],
                          y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut', delay: 1.1 },
                        }}
                      >
                        <StarburstBadge
                          topText={currentSlide.badgeTop}
                          mainText={currentSlide.badgeMain}
                          bottomText={currentSlide.badgeBottom}
                        />
                      </motion.div>
                    </div>

                    <motion.div
                      key={`hero-cta-${currentSlide.id}-${!showIntroSplash}`}
                      initial={{ opacity: 0, y: 16 }}
                      animate={!showIntroSplash ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                      transition={{ duration: 0.5, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="flex flex-wrap items-center gap-3"
                    >
                      <motion.button
                        type="button"
                        onClick={handleHeroPrimary}
                        whileHover={{ y: -2, scale: 1.02 }}
                        whileTap={{ scale: 0.96 }}
                        className="group relative overflow-hidden px-5 py-2.5 rounded-md bg-[#E5BC4A] hover:bg-[#ECC864] text-[#112718] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer shadow-sm"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[130%] -skew-x-20 bg-gradient-to-r from-transparent via-white/45 to-transparent group-hover:translate-x-[260%] transition-transform duration-600"
                        />
                        <span className="relative z-10">{currentSlide.primaryCta}</span>
                      </motion.button>
                      <motion.button
                        type="button"
                        onClick={handleHeroSecondary}
                        whileHover={{ y: -2, scale: 1.02 }}
                        whileTap={{ scale: 0.96 }}
                        className="px-5 py-2.5 rounded-md border border-[#A58F4B] bg-[#013920] hover:bg-[#085230] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {currentSlide.secondaryCta}
                      </motion.button>
                    </motion.div>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, x: 24, scale: 0.94 }}
                    animate={
                      !showIntroSplash
                        ? { opacity: 1, x: 0, scale: 1, y: [0, -6, 0] }
                        : { opacity: 0, x: 24, scale: 0.94 }
                    }
                    transition={{
                      duration: 0.8,
                      delay: 0.25,
                      ease: [0.16, 1, 0.3, 1],
                      y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 1 },
                    }}
                    className="lg:col-span-6 flex justify-center lg:justify-end"
                  >
                    <HeroApothecaryComposition />
                  </motion.div>
                </div>
                </AnimatedBindingBox>

                {/* Slide Indicators */}
                <div className="flex items-center justify-center gap-2 mt-2">
                  {storeHeroSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setHeroIndex(idx)}
                      aria-label={`Show slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === safeHeroIndex ? 'w-5 bg-[#E5BC4A]' : 'w-1.5 bg-white/90 hover:bg-white'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* 2. SHOP BY HEALTH CATEGORY */}
            <ScrollRevealSection className="bg-white py-7 sm:py-9">
              <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <AnimatedWordText
                  as="h2"
                  text="Shop by Health Category"
                  triggerOnView
                  splitBy="letter"
                  targetId="category-heading"
                  bindings={storeAnimationBindings}
                  className="text-[22px] sm:text-[26px] font-bold text-center text-[#161717] tracking-tight mb-6"
                />

                <AnimatedBindingBox targetId="category-cards" bindings={storeAnimationBindings}>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
                  {storeCategories.map((cat, idx) => (
                    <motion.button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryClick(cat.id)}
                      initial={{ opacity: 0, y: 18, scale: 0.92 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.055,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      whileHover={{ y: -6, scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="card-hover-lift group flex flex-col items-center text-center py-2 px-1 rounded-xl transition-all cursor-pointer"
                    >
                      <div className="w-[84px] h-[84px] rounded-full bg-[#D2E8D8] flex items-center justify-center transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_12px_26px_rgba(11,70,36,0.22)] overflow-hidden">
                        {cat.id === 'raw-herbs' ? (
                          <img
                            src="/assets/extracted/cat_raw_herbs.png"
                            alt="Pure Raw Herbs"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover scale-[1.05]"
                          />
                        ) : (
                          <CategoryIcon id={cat.id} />
                        )}
                      </div>
                      <span className="mt-2.5 text-[13px] font-semibold text-[#1A3026] leading-tight whitespace-nowrap group-hover:text-[#0B4624] transition-colors">
                        {cat.name}
                      </span>
                    </motion.button>
                  ))}
                </div>
                </AnimatedBindingBox>
              </div>
            </ScrollRevealSection>

            {/* 3. TODAY'S DEALS (Bundle Deals + SuperDeals) */}
            <ScrollRevealSection className="bg-[#FAF0D6] py-7 sm:py-8">
              <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <AnimatedWordText
                  as="h2"
                  text="Today's Deals"
                  triggerOnView
                  splitBy="letter"
                  targetId="deals-heading"
                  bindings={storeAnimationBindings}
                  className="text-[22px] sm:text-[26px] font-bold text-center text-[#161717] tracking-tight mb-5"
                />

                <AnimatedBindingBox targetId="deals-cards" bindings={storeAnimationBindings}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
                  {/* Bundle Deals Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -4 }}
                    className="card-hover-lift bg-white rounded-xl p-4 sm:p-5 shadow-xs border border-[#EAE1CB]"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <AnimatedWordText
                        as="h3"
                        text="Bundle Deals"
                        triggerOnView
                        splitBy="letter"
                        className="text-[18px] sm:text-[20px] font-bold text-[#161717] tracking-tight"
                      />
                      <motion.button
                        type="button"
                        onClick={() => navigate('deals')}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.95 }}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#E2BD4E] hover:bg-[#EACA68] text-[#161717] text-[12px] font-bold transition-colors whitespace-nowrap cursor-pointer shadow-xs"
                      >
                        Pick Any 3 for 1,499/-
                      </motion.button>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                      {bundleDeals.map((item, idx) => {
                        const bundleImg = item.customImage || `/assets/extracted/deal_bundle_${idx + 1}.png`;
                        return (
                          <motion.button
                            key={item.id}
                            type="button"
                            onClick={() => handleOpenProduct(item)}
                            whileHover={{ y: -3, scale: 1.02 }}
                            whileTap={{ scale: 0.96 }}
                            className="group flex flex-col text-left rounded-lg transition-all cursor-pointer"
                          >
                            <div className="w-full aspect-[138/82] rounded-lg bg-[#F7F7F7] overflow-hidden flex items-center justify-center">
                              <img
                                src={bundleImg}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-300"
                              />
                            </div>
                            <div className="mt-1.5 flex items-center gap-0.5 text-[11px] text-[#5F6661]">
                              {[0, 1, 2, 3, 4].map((starIdx) => (
                                <Star
                                  key={starIdx}
                                  className="w-2.5 h-2.5 fill-[#E6B83A] text-[#E6B83A] shrink-0"
                                />
                              ))}
                              <span className="ml-1 truncate">Sold {item.soldCount}</span>
                            </div>
                            <div className="mt-0.5 text-[13px] sm:text-[14px] font-bold text-[#161717] tabular-nums">
                              PKR {item.price.toLocaleString('en-PK')}
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </motion.div>

                  {/* SuperDeals Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -4 }}
                    className="card-hover-lift bg-white rounded-xl p-4 sm:p-5 shadow-xs border border-[#EAE1CB]"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <AnimatedWordText
                        as="h3"
                        text="SuperDeals"
                        triggerOnView
                        splitBy="letter"
                        className="text-[18px] sm:text-[20px] font-bold text-[#161717] tracking-tight"
                      />
                      <motion.button
                        type="button"
                        onClick={() => navigate('deals')}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.95 }}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#E0312A] hover:bg-[#C62822] text-white text-[12px] font-bold transition-colors whitespace-nowrap cursor-pointer shadow-xs"
                      >
                        Up to 50% off <ChevronRight className="w-3.5 h-3.5" />
                      </motion.button>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                      {superDeals.map((item, idx) => {
                        const superImg = item.customImage || `/assets/extracted/deal_super_${idx + 1}.png`;
                        const badgeLabels = ['50% Off', '40% Off', '60% Off'];
                        return (
                          <motion.button
                            key={item.id}
                            type="button"
                            onClick={() => handleOpenProduct(item)}
                            whileHover={{ y: -3, scale: 1.02 }}
                            whileTap={{ scale: 0.96 }}
                            className="group flex flex-col text-left rounded-lg transition-all cursor-pointer"
                          >
                            <div className="relative w-full aspect-[138/82] rounded-lg bg-[#F7F7F7] overflow-hidden flex items-center justify-center">
                              <span className="absolute top-1.5 left-1.5 z-10 px-2 py-0.5 rounded-md bg-[#E0312A] text-white text-[10px] sm:text-[11px] font-bold leading-tight shadow-xs">
                                {item.discountPercent ? `${item.discountPercent}% Off` : badgeLabels[idx] || 'Offer'}
                              </span>
                              <img
                                src={superImg}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-300"
                              />
                            </div>
                            <div className="mt-2 flex items-baseline gap-1.5 flex-wrap tabular-nums">
                              <span className="text-[13px] sm:text-[14px] font-bold text-[#161717]">
                                {formatPKR(item.price)}
                              </span>
                              {item.originalPrice && (
                                <span className="text-[11px] line-through text-[#89948C]">
                                  Rs. {item.originalPrice.toLocaleString('en-PK')}
                                </span>
                              )}
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </motion.div>
                </div>
                </AnimatedBindingBox>
              </div>
            </ScrollRevealSection>

            {/* 4. BUILD YOUR CUSTOM HERBAL BASKET — PICK ANY 3 & SAVE 30% */}
            <ScrollRevealSection className="bg-[#C6D9C7] py-10 sm:py-12">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <AnimatedWordText
                  as="h2"
                  text="Build Your Custom Herbal Basket — Pick Any 3 & Save 30%"
                  triggerOnView
                  splitBy="letter"
                  targetId="baskets-heading"
                  bindings={storeAnimationBindings}
                  className="font-serif-display text-2xl sm:text-3xl font-bold text-center text-[#132A1D] mb-7 text-balance"
                />

                <AnimatedBindingBox targetId="baskets-cards" bindings={storeAnimationBindings}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {storePresets.map((preset, idx) => (
                    <motion.div
                      key={preset.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.5,
                        delay: idx * 0.09,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      whileHover={{ y: -6, scale: 1.015 }}
                      className="card-hover-lift bg-[#F4E5C3] rounded-2xl p-5 shadow-xs hover:shadow-lg border border-[#DFCCA0] flex flex-col justify-between text-center transition-all"
                    >
                      <div>
                        <div className="w-full h-40 rounded-xl bg-white overflow-hidden flex items-center justify-center">
                          <ProductVisual visual={preset.visual} label={preset.name} className="w-full h-full" />
                        </div>
                        <h3 className="mt-3.5 text-sm sm:text-base font-bold text-[#15241B]">
                          {preset.name}
                        </h3>
                      </div>

                      <div className="mt-2">
                        <div className="text-base font-bold text-[#143D26] tabular-nums mb-3">
                          {formatPKR(preset.price)}
                        </div>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => {
                            setActivePreset(preset);
                            navigate('baskets');
                          }}
                          className="px-5 py-2 rounded-md bg-[#113A24] hover:bg-[#1A5234] text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                        >
                          Customize Basket
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </div>
                </AnimatedBindingBox>
              </div>
            </ScrollRevealSection>

            {/* 5. TRUST STRIP + BULK SAVER HERBS HUB & BUY AGAIN */}
            <ScrollRevealSection className="bg-[#113D23] text-white py-10 sm:py-12">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                {/* 4 Trust Pillars */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-1">
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.4, delay: 0 }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    className="flex items-center justify-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-all cursor-default"
                  >
                    <Leaf className="w-7 h-7 text-[#DFBD69] shrink-0" />
                    <div>
                      <div className="text-base font-bold leading-tight">100%</div>
                      <div className="text-xs text-[#D1E0D4]">Pure Jari Bootiyan</div>
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.4, delay: 0.08 }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    className="flex items-center justify-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-all cursor-default"
                  >
                    <Award className="w-7 h-7 text-[#DFBD69] shrink-0" />
                    <div>
                      <div className="text-base font-bold leading-tight">500+</div>
                      <div className="text-xs text-[#D1E0D4]">Herbal Formulations</div>
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.4, delay: 0.16 }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    className="flex items-center justify-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-all cursor-default"
                  >
                    <Truck className="w-7 h-7 text-[#DFBD69] shrink-0" />
                    <div>
                      <div className="text-base font-bold leading-tight">Cash</div>
                      <div className="text-xs text-[#D1E0D4]">on Delivery</div>
                    </div>
                  </motion.div>
                  <motion.button
                    type="button"
                    onClick={() => navigate('consult')}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.4, delay: 0.24 }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    className="flex items-center justify-center gap-3 text-left p-2 rounded-xl hover:bg-white/10 transition-all cursor-pointer"
                  >
                    <Headphones className="w-7 h-7 text-[#DFBD69] shrink-0" />
                    <div>
                      <div className="text-base font-bold leading-tight">24H</div>
                      <div className="text-xs text-[#D1E0D4] underline decoration-[#DFBD69]/60">
                        Hakeem Support
                      </div>
                    </div>
                  </motion.button>
                </div>

                {/* Dual Hub Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-[#15241B]">
                  {/* Bulk Saver Herbs Hub */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -4 }}
                    className="card-hover-lift bg-white rounded-2xl p-5 sm:p-6 shadow-md border border-[#ECEAE2]"
                  >
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <AnimatedWordText
                        as="h3"
                        text="Bulk Saver Herbs Hub"
                        triggerOnView
                        splitBy="letter"
                        className="text-lg font-bold text-[#14271C]"
                      />
                      <motion.button
                        type="button"
                        onClick={() => navigate('herbs')}
                        whileHover={{ scale: 1.05 }}
                        className="text-xs font-semibold text-[#164229] hover:underline cursor-pointer"
                      >
                        View All &rsaquo;
                      </motion.button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {bulkHerbs.map((herb, idx) => (
                        <motion.div
                          key={herb.id}
                          initial={{ opacity: 0, y: 14 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.15 }}
                          transition={{ duration: 0.38, delay: idx * 0.05 }}
                          whileHover={{ y: -5, scale: 1.02 }}
                          className="card-hover-lift rounded-xl bg-[#F7F7F5] p-2 flex flex-col items-center text-center border border-[#ECEAE2] hover:border-[#164229] transition-all"
                        >
                          <button
                            type="button"
                            onClick={() => handleOpenProduct(herb)}
                            className="w-full h-24 rounded-lg overflow-hidden flex items-center justify-center cursor-pointer"
                          >
                            <ProductVisual visual={herb.visual} customImage={herb.customImage} label={herb.name} className="w-full h-full" />
                          </button>
                          <div className="text-xs font-bold text-[#143D26] mt-2 tabular-nums">
                            PKR {herb.price.toLocaleString('en-PK')}
                          </div>
                          <div className="mt-1.5 w-full">
                            <AddToCartControl
                              qtyInCart={getCartQty(herb.id)}
                              onAdd={() => addToCart(herb, 1)}
                              onIncrement={() => updateCartQty(herb.id, 1)}
                              onDecrement={() => updateCartQty(herb.id, -1)}
                              onOpenCart={() => setCartOpen(true)}
                              label="+ Add"
                              compact
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>

                  {/* Buy Again / Monthly Refills */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -4 }}
                    className="card-hover-lift bg-white rounded-2xl p-5 sm:p-6 shadow-md border border-[#ECEAE2]"
                  >
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <AnimatedWordText
                        as="h3"
                        text="Buy Again / Monthly Refills"
                        triggerOnView
                        splitBy="letter"
                        className="text-lg font-bold text-[#14271C]"
                      />
                      <motion.button
                        type="button"
                        onClick={() => navigate('remedies')}
                        whileHover={{ scale: 1.05 }}
                        className="text-xs font-semibold text-[#164229] hover:underline cursor-pointer"
                      >
                        Reorder All &rsaquo;
                      </motion.button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {monthlyRefills.map((item, idx) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 14 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.15 }}
                          transition={{ duration: 0.38, delay: idx * 0.05 }}
                          whileHover={{ y: -5, scale: 1.02 }}
                          className="card-hover-lift rounded-xl bg-[#F7F7F5] p-2 flex flex-col items-center text-center border border-[#ECEAE2] hover:border-[#164229] transition-all"
                        >
                          {item.badge && (
                            <span className="text-[10px] font-semibold text-[#6F5824] bg-[#EFE3C4] px-2 py-0.5 rounded mb-1">
                              {item.badge}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenProduct(item)}
                            className="w-full h-20 rounded-lg overflow-hidden flex items-center justify-center cursor-pointer"
                          >
                            <ProductVisual visual={item.visual} customImage={item.customImage} label={item.name} className="w-full h-full" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenProduct(item)}
                            className="mt-1.5 text-xs font-semibold text-[#15241B] line-clamp-1 cursor-pointer"
                          >
                            {item.name}
                          </button>
                          <div className="mt-1.5 w-full">
                            <AddToCartControl
                              qtyInCart={getCartQty(item.id)}
                              onAdd={() => addToCart(item, 1)}
                              onIncrement={() => updateCartQty(item.id, 1)}
                              onDecrement={() => updateCartQty(item.id, -1)}
                              onOpenCart={() => setCartOpen(true)}
                              label="Refill"
                              compact
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </div>
              </div>
            </ScrollRevealSection>

            {/* 6. BESTSELLING HERBAL PRODUCTS & FLASH OFFERS */}
            <ScrollRevealSection className="bg-white py-7 sm:py-9">
              <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <AnimatedWordText
                  as="h2"
                  text="Bestselling Herbal Products & Flash Offers"
                  triggerOnView
                  splitBy="letter"
                  targetId="bestsellers-heading"
                  bindings={storeAnimationBindings}
                  className="text-[22px] sm:text-[26px] font-bold text-center text-[#161717] tracking-tight mb-5"
                />

                <AnimatedBindingBox targetId="bestsellers-cards" bindings={storeAnimationBindings}>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
                  {bestsellers.map((product, idx) => {
                    const bestImg = product.customImage || (idx < 6 ? `/assets/extracted/best_${idx + 1}.png` : '');
                    const badgeLabels = ['50% OFF', '40% OFF', '35% OFF', '50% OFF', '40% OFF', '50% OFF'];
                    return (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{
                          duration: 0.44,
                          delay: idx * 0.05,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        whileHover={{ y: -6, scale: 1.02 }}
                        className="card-hover-lift group rounded-xl border border-[#EAEAE5] bg-white p-2.5 flex flex-col justify-between hover:shadow-lg hover:border-[#C5D6C9] transition-all"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() => handleOpenProduct(product)}
                            className="relative w-full aspect-[140/84] rounded-lg bg-[#F7F7F7] overflow-hidden flex items-center justify-center cursor-pointer"
                          >
                            {(product.discountPercent || badgeLabels[idx]) && (
                              <span className="absolute top-1 left-1 z-10 px-2 py-0.5 rounded-md bg-[#E0312A] text-white text-[10px] font-bold leading-tight shadow-xs">
                                {product.discountPercent ? `${product.discountPercent}% OFF` : badgeLabels[idx]}
                              </span>
                            )}
                            {bestImg ? (
                              <img
                                src={bestImg}
                                alt={product.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-300"
                              />
                            ) : (
                              <ProductVisual visual={product.visual} label={product.name} className="w-full h-full" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenProduct(product)}
                            className="mt-2 text-left text-[12px] font-bold text-[#161717] leading-snug line-clamp-2 min-h-[32px] hover:text-[#0B4624] cursor-pointer"
                          >
                            {product.name}
                          </button>

                          <div className="mt-1 flex items-center gap-0.5">
                            {[0, 1, 2, 3, 4].map((starIdx) => (
                              <Star
                                key={starIdx}
                                className="w-2.5 h-2.5 fill-[#E6B83A] text-[#E6B83A] shrink-0"
                              />
                            ))}
                          </div>
                        </div>

                        <div className="mt-1.5">
                          <div className="flex items-baseline gap-1 flex-wrap tabular-nums mb-2">
                            <span className="text-[13px] font-bold text-[#161717]">
                              {formatPKR(product.price)}
                            </span>
                            {product.originalPrice && (
                              <span className="text-[10.5px] line-through text-[#89948C]">
                                Rs. {product.originalPrice.toLocaleString('en-PK')}
                              </span>
                            )}
                          </div>
                          <AddToCartControl
                            qtyInCart={getCartQty(product.id)}
                            onAdd={() => addToCart(product, 1)}
                            onIncrement={() => updateCartQty(product.id, 1)}
                            onDecrement={() => updateCartQty(product.id, -1)}
                            onOpenCart={() => setCartOpen(true)}
                          />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
                </AnimatedBindingBox>
              </div>
            </ScrollRevealSection>

            {/* 6B. DYNAMIC SHOWCASE ROOMS (ADDED FROM BACKEND ADMIN) */}
            {visibleRooms.length > 0 && (
              <ScrollRevealSection className="bg-[#FAF8F4] py-10 sm:py-12">
                <AnimatedBindingBox targetId="rooms-section" bindings={storeAnimationBindings}>
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                    <div className="text-center">
                      <AnimatedWordText
                        as="h2"
                        text="Explore Our Herbal Rooms"
                        triggerOnView
                        splitBy="letter"
                        bindings={storeAnimationBindings}
                        className="text-2xl sm:text-3xl font-bold text-[#132A1D]"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {visibleRooms.map((room) => {
                        const roomVideos = storeVideos.filter(
                          (v) => v.visible !== false && v.roomId === room.id
                        );
                        const studioRoomBinding = storeAnimationBindings.find(
                          (b) => b.enabled && b.target === `room:${room.id}`
                        );
                        const fallbackRoomBinding: AnimationBinding | undefined =
                          studioRoomBinding ||
                          (room.animationPreset
                            ? {
                                id: `room-inline-${room.id}`,
                                target: `room:${room.id}`,
                                sourceUrl: room.animationLink || 'room-inline',
                                preset: room.animationPreset,
                                scope: room.animationScope || 'letter',
                                speed: 'normal',
                                glowColor: room.glowColor || '#ffffff',
                                enabled: true,
                              }
                            : undefined);

                        const themeCardClass =
                          room.layoutTheme === 'emerald'
                            ? 'bg-[#0B4624] text-white border-[#1C643A]'
                            : room.layoutTheme === 'gold'
                              ? 'bg-[#F4E5C3] text-[#15241B] border-[#DFCCA0]'
                              : room.layoutTheme === 'obsidian'
                                ? 'bg-[#101814] text-white border-[#2A3F33]'
                                : 'bg-white text-[#15241B] border-[#EAE1CB]';

                        const subTextClass =
                          room.layoutTheme === 'emerald' || room.layoutTheme === 'obsidian'
                            ? 'text-[#D6E7DA]'
                            : 'text-[#4F5D53]';

                        return (
                          <AnimatedBindingBox
                            key={room.id}
                            binding={fallbackRoomBinding}
                            className={`rounded-2xl border p-5 sm:p-6 shadow-md space-y-4 ${themeCardClass}`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                {room.badge && (
                                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E5BC4A] text-[#112A1C] text-[11px] font-bold mb-2">
                                    {room.badge}
                                  </span>
                                )}
                                <AnimatedWordText
                                  as="h3"
                                  text={room.title}
                                  triggerOnView
                                  binding={fallbackRoomBinding}
                                  bindings={storeAnimationBindings}
                                  className="text-xl font-extrabold leading-snug"
                                />
                                {room.subtitle && (
                                  <AnimatedWordText
                                    as="p"
                                    text={room.subtitle}
                                    triggerOnView
                                    bindings={storeAnimationBindings}
                                    splitBy="word"
                                    className={`text-xs sm:text-sm font-medium mt-1 ${subTextClass}`}
                                  />
                                )}
                              </div>
                            </div>

                            {room.imageUrl && (
                              <div className="w-full h-52 rounded-xl overflow-hidden bg-black/10">
                                <img
                                  src={room.imageUrl}
                                  alt={room.title}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}

                            {room.videoUrl && (
                              <VideoPlayerFrame
                                videoUrl={room.videoUrl}
                                title={room.title}
                                posterUrl={room.imageUrl}
                                className="w-full aspect-video rounded-xl overflow-hidden bg-black shadow-sm"
                              />
                            )}

                            {roomVideos.length > 0 && (
                              <div className="space-y-3 pt-1">
                                {roomVideos.map((rv) => (
                                  <div key={rv.id} className="space-y-1.5">
                                    <VideoPlayerFrame
                                      videoUrl={rv.videoUrl}
                                      title={rv.title}
                                      posterUrl={rv.posterUrl}
                                      autoplayMuted={Boolean(rv.autoplayMuted)}
                                      className="w-full aspect-video rounded-xl overflow-hidden bg-black shadow-sm"
                                    />
                                    <div className="text-xs font-bold">{rv.title}</div>
                                  </div>
                                ))}
                              </div>
                            )}

                            {room.description && (
                              <p className={`text-xs sm:text-sm leading-relaxed ${subTextClass}`}>
                                {room.description}
                              </p>
                            )}

                            {room.ctaLabel && (
                              <div>
                                <button
                                  type="button"
                                  onClick={() => navigate(room.ctaPage || 'remedies')}
                                  className="px-4 py-2 rounded-md bg-[#E5BC4A] hover:bg-[#ECC864] text-[#112A1C] text-xs font-bold transition-colors cursor-pointer"
                                >
                                  {room.ctaLabel}
                                </button>
                              </div>
                            )}
                          </AnimatedBindingBox>
                        );
                      })}
                    </div>
                  </div>
                </AnimatedBindingBox>
              </ScrollRevealSection>
            )}

            {/* 6C. DYNAMIC VIDEO GALLERY (ADDED FROM BACKEND ADMIN) */}
            {galleryVideos.length > 0 && (
              <ScrollRevealSection className="bg-white py-10 sm:py-12">
                <AnimatedBindingBox targetId="videos-section" bindings={storeAnimationBindings}>
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                    <div className="text-center">
                      <AnimatedWordText
                        as="h2"
                        text="Karar Matab Video Showcase"
                        triggerOnView
                        splitBy="letter"
                        bindings={storeAnimationBindings}
                        className="text-2xl sm:text-3xl font-bold text-[#132A1D]"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {galleryVideos.map((vid) => {
                        const vidBinding: AnimationBinding | undefined = vid.animationPreset
                          ? {
                              id: `vid-inline-${vid.id}`,
                              target: 'videos-section',
                              sourceUrl: vid.animationLink || 'video-inline',
                              preset: vid.animationPreset,
                              scope: 'element',
                              speed: 'normal',
                              glowColor: vid.glowColor || '#ffffff',
                              enabled: true,
                            }
                          : undefined;
                        return (
                          <AnimatedBindingBox
                            key={vid.id}
                            binding={vidBinding}
                            className="bg-white border border-[#EAEAE5] rounded-2xl p-4 shadow-xs space-y-3"
                          >
                            <VideoPlayerFrame
                              videoUrl={vid.videoUrl}
                              title={vid.title}
                              posterUrl={vid.posterUrl}
                              autoplayMuted={Boolean(vid.autoplayMuted)}
                              className="w-full aspect-video rounded-xl overflow-hidden bg-black"
                            />
                            <div>
                              <AnimatedWordText
                                as="h3"
                                text={vid.title}
                                triggerOnView
                                bindings={storeAnimationBindings}
                                splitBy="word"
                                className="text-sm font-bold text-[#15241B]"
                              />
                              {vid.caption && (
                                <p className="text-xs text-[#5E6D62] mt-1 leading-relaxed">
                                  {vid.caption}
                                </p>
                              )}
                            </div>
                          </AnimatedBindingBox>
                        );
                      })}
                    </div>
                  </div>
                </AnimatedBindingBox>
              </ScrollRevealSection>
            )}

            {/* 7. UPCOMING HERBAL FORMULATIONS — COMING SOON */}
            <ScrollRevealSection className="bg-[#EDD7A3] py-10 sm:py-12">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-7">
                  <AnimatedWordText
                    as="h2"
                    text="Upcoming Herbal Formulations"
                    triggerOnView
                    splitBy="letter"
                    targetId="upcoming-heading"
                    bindings={storeAnimationBindings}
                    className="font-serif-display text-2xl sm:text-3xl font-bold text-[#14271C]"
                  />
                  <p className="text-sm text-[#4F4737] mt-0.5">(Coming Soon)</p>
                </div>

                <AnimatedBindingBox targetId="upcoming-cards" bindings={storeAnimationBindings}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {storeUpcoming.map((item, idx) => {
                    const isNotified = notifiedIds.includes(item.id);
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.48,
                          delay: idx * 0.08,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        whileHover={{ y: -5, scale: 1.02 }}
                        className="card-hover-lift bg-[#E4C98C] rounded-2xl p-4 shadow-xs hover:shadow-lg border border-[#D4B675] flex items-center gap-4 transition-all"
                      >
                        <div className="w-24 h-24 rounded-xl bg-white overflow-hidden shrink-0 flex items-center justify-center">
                          <ProductVisual visual={item.visual} label={item.name} className="w-full h-full" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-bold text-[#15241B] leading-snug">{item.name}</h3>
                          <button
                            type="button"
                            onClick={() => toggleNotify(item.id, item.name)}
                            className={`mt-3 w-full py-2 px-3 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                              isNotified
                                ? 'bg-[#E5F2E8] text-[#143D26] border border-[#B5D6BE]'
                                : 'bg-[#113A24] hover:bg-[#195234] text-white'
                            }`}
                          >
                            {isNotified ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                Notified
                              </>
                            ) : (
                              <>
                                <Bell className="w-3.5 h-3.5" />
                                Notify Me
                              </>
                            )}
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
                </AnimatedBindingBox>
              </div>
            </ScrollRevealSection>
          </>
        )}
        </AnimatedBindingBox>
      </motion.main>

      {/* 8. FOOTER (Exact 5-column layout matching zoomed screenshot) */}
      <AnimatedBindingBox targetId="footer" bindings={storeAnimationBindings}>
      <motion.footer
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="bg-[#0F3B22] text-[#E9F1EA] pt-10 pb-8"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-[#215438]">
            {/* Col 1: Brand */}
            <div className="lg:col-span-3 flex items-start gap-2.5">
              <AnimatedBindingBox targetId="logo" bindings={storeAnimationBindings} className="rounded-full">
                <KararLogoMark className="w-11 h-11 shrink-0" />
              </AnimatedBindingBox>
              <div>
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className="font-serif-display text-2xl font-bold text-white leading-[1.02] block text-left cursor-pointer"
                >
                  <AnimatedWordText
                    as="span"
                    text={`${storeSettings.brandName.split(' ').slice(0, 1).join(' ') || 'Karar'}\n${storeSettings.brandName.split(' ').slice(1).join(' ') || 'Matab'}`}
                    triggerOnView
                    splitBy="letter"
                    targetId="brand-name"
                    bindings={storeAnimationBindings}
                  />
                </button>
                <p className="mt-2 text-xs text-[#C7D9CA] leading-relaxed max-w-[210px]">
                  100% Pure Unani Herbal Care delivered across Pakistan.
                </p>
              </div>
            </div>

            {/* Col 2: Quick Links */}
            <div className="lg:col-span-2">
              <h4 className="text-sm font-bold text-white mb-3">Quick Links</h4>
              <ul className="space-y-2 text-xs text-[#CBE0CE]">
                <li>
                  <button type="button" onClick={() => navigate('home')} className="hover:text-[#DFBD69] cursor-pointer">
                    Home
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('about')} className="hover:text-[#DFBD69] cursor-pointer">
                    About Us
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('about')} className="hover:text-[#DFBD69] cursor-pointer">
                    Contact Us
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('blog')} className="hover:text-[#DFBD69] cursor-pointer">
                    Hikmat Blog
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 3: Health Categories */}
            <div className="lg:col-span-2">
              <h4 className="text-sm font-bold text-white mb-3">Health Categories</h4>
              <ul className="space-y-2 text-xs text-[#CBE0CE]">
                <li>
                  <button type="button" onClick={() => handleCategoryClick('piles-gut')} className="hover:text-[#DFBD69] cursor-pointer">
                    Pain &amp; Gut Care
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleCategoryClick('joint-pain')} className="hover:text-[#DFBD69] cursor-pointer">
                    Joint &amp; Pain Relief
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleCategoryClick('mens-vitality')} className="hover:text-[#DFBD69] cursor-pointer">
                    Men&apos;s Vitality
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => handleCategoryClick('herbal-oils')} className="hover:text-[#DFBD69] cursor-pointer">
                    Herbal Oils
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 4: Customer Support */}
            <div className="lg:col-span-2">
              <h4 className="text-sm font-bold text-white mb-3">Customer Support</h4>
              <ul className="space-y-1.5 text-xs text-[#CBE0CE]">
                <li>
                  <button type="button" onClick={() => navigate('orders')} className="hover:text-[#DFBD69] cursor-pointer">
                    Track Order
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('wishlist')} className="hover:text-[#DFBD69] cursor-pointer">
                    Saved Wishlist
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('about')} className="hover:text-[#DFBD69] cursor-pointer">
                    FAQs &amp; Shipping
                  </button>
                </li>
                <li className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#DFBD69] shrink-0" />
                  <span>{storeSettings.whatsappPhone}</span>
                </li>
              </ul>
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                <span className="px-2 py-1 rounded bg-white text-[#1B3A70]">VISA</span>
                <span className="px-2 py-1 rounded bg-white text-[#B7331D]">Mastercard</span>
                <span className="px-2 py-1 rounded bg-[#1F5635] text-[#F5EFE2] border border-[#3B7353]">
                  COD
                </span>
              </div>
            </div>

            {/* Col 5: Newsletter */}
            <div className="lg:col-span-3">
              <h4 className="text-sm font-bold text-white mb-3">Newsletter</h4>
              <form onSubmit={handleNewsletterSubmit} className="flex">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Sign up newsletter"
                  aria-label="Email for newsletter"
                  className="flex-1 min-w-0 px-3 py-2 text-xs rounded-l-md bg-white text-[#15241B] placeholder:text-[#6B796F] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="px-3.5 py-2 rounded-r-md bg-[#DFBD69] hover:bg-[#E7CA84] text-[#112A1C] font-bold transition-colors cursor-pointer flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </form>
              {newsletterSaved && (
                <p className="mt-1.5 text-[11px] text-[#DFBD69]">
                  Subscribed! Weekly Hikmat tips will arrive in your inbox.
                </p>
              )}
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9BB8A1]">
            <span>&copy; {new Date().getFullYear()} {storeSettings.brandName}. Pure Unani Herbal Care.</span>
            <span>Free Delivery Over Rs. {storeSettings.freeDeliveryThreshold.toLocaleString('en-PK')}</span>
          </div>
        </div>
      </motion.footer>
      </AnimatedBindingBox>

      {/* Floating Admin Return Control — ONLY visible to an already-authenticated admin in memory */}
      {Boolean(adminToken) && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAdminViewMode('dashboard')}
            className="px-3.5 py-2 rounded-xl bg-[#113A24] hover:bg-[#195234] text-[#E5BC4A] border border-[#C6A246] text-xs font-bold shadow-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Admin Panel</span>
          </button>
        </div>
      )}

      {/* Interactive Feedback Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            key={`${toastMsg.text}-${toastMsg.detail || ''}`}
            initial={{ opacity: 0, y: 22, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#0B4624] text-white text-xs sm:text-sm font-semibold shadow-xl border border-[#2C6B43] flex items-center gap-3 max-w-sm"
          >
            <div className="w-6 h-6 rounded-full bg-[#16B753]/25 text-[#E5BC4A] flex items-center justify-center shrink-0">
              <Check className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="truncate font-bold">{toastMsg.text}</div>
              {toastMsg.isCart && cartCount > 0 && (
                <div className="text-[11px] font-normal text-[#CBE2D0] truncate tabular-nums">
                  {toastMsg.detail ? `${toastMsg.detail} · ` : ''}
                  {cartCount} {cartCount === 1 ? 'item' : 'items'} &middot; {formatPKR(cartSubtotal)}
                </div>
              )}
            </div>
            {toastMsg.isCart && (
              <button
                type="button"
                onClick={() => {
                  setToastMsg(null);
                  setCartOpen(true);
                }}
                className="px-3 py-1.5 rounded-md bg-[#E5BC4A] hover:bg-[#ECC864] text-[#112A1C] text-xs font-bold whitespace-nowrap cursor-pointer shrink-0"
              >
                View Cart
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick View Modal */}
      <ProductModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(product, qty) => addToCart(product, qty)}
        isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        onToggleWishlist={toggleWishlist}
        onOpenFullPage={handleOpenProduct}
      />

      {/* Slide-over Cart & Cash on Delivery Drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        products={storeProducts}
        freeDeliveryThreshold={storeSettings.freeDeliveryThreshold}
        standardDeliveryFee={storeSettings.standardDeliveryFee}
        whatsappPhone={storeSettings.whatsappPhone}
        onAddProduct={addToCart}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onClearCart={clearCart}
        onRecordOrder={recordOrder}
        onGoToCheckout={() => navigate('checkout')}
        onGoToOrders={() => navigate('orders')}
      />
    </div>
  );
}
