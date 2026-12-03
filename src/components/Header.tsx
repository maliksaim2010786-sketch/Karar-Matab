import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, ShoppingCart, X, Plus, ArrowRight, PackageX, Heart, Package, ShieldCheck } from 'lucide-react';
import { KararLogoMark, ProductVisual } from './ApothecaryArt';
import { AnimatedWordText } from './StoreAnimations';
import { Product, formatPKR, searchProducts } from '../data/catalog';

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
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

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
          <motion.div
            initial={{ scale: 0.75, opacity: 0, rotate: -10 }}
            animate={introReady ? { scale: 1, opacity: 1, rotate: 0 } : { scale: 0.75, opacity: 0 }}
            whileHover={{ rotate: [0, -8, 6, 0], scale: 1.07 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="animate-pin-logo-glow relative p-1 rounded-full"
          >
            <KararLogoMark className="w-10 h-10 shrink-0" />
          </motion.div>
          <AnimatedWordText
            as="span"
            text={`${brandName.split(' ').slice(0, 1).join(' ') || 'Karar'}\n${brandName.split(' ').slice(1).join(' ') || 'Matab'}`}
            ready={introReady}
            delay={0.08}
            stagger={0.024}
            splitBy="letter"
            className="text-[19px] sm:text-[21px] font-semibold text-[#112B1B] leading-[1.04] tracking-tight"
          />
        </button>

        {/* Wide Search Bar with Live Availability Dropdown */}
        <div
          ref={searchBoxRef}
          className="order-3 md:order-2 w-full md:flex-1 md:max-w-lg relative"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setDropdownOpen(false);
              onSearchSubmit();
            }}
            className="relative group p-[2.5px] rounded-full bg-gradient-to-r from-[#0B5229] via-[#E5BC4A] to-[#16B753] animate-border-beam shadow-md"
          >
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setDropdownOpen(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setDropdownOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setDropdownOpen(false);
                }
              }}
              placeholder="Search herbal remedies, Majoon, Qurs, herbs..."
              aria-label="Search Unani products"
              className="w-full pl-5 pr-14 py-2 text-sm bg-white/95 backdrop-blur-md rounded-full text-[#15241B] placeholder:text-[#7E8B81] focus:outline-none focus:ring-2 focus:ring-[#0B5229] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  setDropdownOpen(false);
                }}
                aria-label="Clear search"
                className="absolute right-10 top-1/2 -translate-y-1/2 text-[#5D6D62] hover:text-[#15241B] p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#0B5229] hover:text-[#126B38] p-1 cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {showDropdown && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#DCE2DA] rounded-xl shadow-xl z-50 overflow-hidden">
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

        {/* Wishlist, Cart & Bright Emerald Order on WhatsApp Button */}
        <div className="order-2 md:order-3 flex items-center gap-2.5 sm:gap-3.5 shrink-0">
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
    </header>
  );
}
