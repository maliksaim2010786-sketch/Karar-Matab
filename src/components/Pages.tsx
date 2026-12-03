import React, { useState } from 'react';
import {
  ChevronRight,
  Check,
  Plus,
  Minus,
  Star,
  Leaf,
  Truck,
  ShieldCheck,
  Stethoscope,
  Sparkles,
  BookOpen,
  Phone,
  ArrowLeft,
  ChevronDown,
  Heart,
  Eye,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import {
  CATEGORIES,
  CUSTOM_BASKET_PRESETS,
  BLOG_ARTICLES,
  PAKISTAN_CITIES,
  BlogArticle,
  CategoryId,
  Product,
  ProductReview,
  CustomBasketPreset,
  formatPKR,
  searchProducts,
  getProductVariants,
  getVariantPrice,
  getCityDeliveryEstimate,
  getProductReviews,
} from '../data/catalog';
import { motion } from 'motion/react';
import { ProductVisual } from './ApothecaryArt';
import { AddToCartControl, CartItem } from './Modals';
import { PageRoute } from './Header';
import { AnimatedWordText } from './StoreAnimations';

interface BreadcrumbProps {
  items: { label: string; onClick?: () => void }[];
}

function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <div className="bg-[#F4EFE4] border-b border-[#E5DEC9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-1.5 text-xs text-[#546359]">
        {items.map((item, idx) => (
          <React.Fragment key={item.label}>
            {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#8A948D]" />}
            {item.onClick ? (
              <button
                type="button"
                onClick={item.onClick}
                className="hover:text-[#113A24] font-medium cursor-pointer"
              >
                {item.label}
              </button>
            ) : (
              <span className="font-semibold text-[#143D26]">{item.label}</span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

/* ---------------- 1. HERBAL REMEDIES CATALOG PAGE ---------------- */
interface RemediesPageProps {
  products: Product[];
  categories?: { id: Exclude<CategoryId, 'all'>; name: string }[];
  activeCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  searchQuery: string;
  onClearSearch: () => void;
  cartItems: CartItem[];
  wishlistIds: string[];
  recentlyViewedProducts: Product[];
  onToggleWishlist: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onUpdateCartQty: (id: string, delta: number) => void;
  onOpenCart: () => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty?: number) => void;
  onNavigate: (page: PageRoute) => void;
}

export function RemediesPage({
  products,
  categories = CATEGORIES,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onClearSearch,
  cartItems,
  wishlistIds,
  recentlyViewedProducts,
  onToggleWishlist,
  onQuickView,
  onUpdateCartQty,
  onOpenCart,
  onOpenProduct,
  onAddToCart,
  onNavigate,
}: RemediesPageProps) {
  const [sortBy, setSortBy] = useState<'featured' | 'rating' | 'price-asc' | 'price-desc' | 'discount'>('featured');
  const [priceRange, setPriceRange] = useState<'all' | 'under-1000' | '1000-1500' | 'over-1500'>('all');
  const [dealsOnly, setDealsOnly] = useState(false);

  const trimmedQuery = searchQuery.trim();
  const filteredBySearch = searchProducts(products, trimmedQuery);
  const filtered = filteredBySearch
    .filter((p) => activeCategory === 'all' || p.category === activeCategory)
    .filter((p) => {
      if (priceRange === 'under-1000') return p.price < 1000;
      if (priceRange === '1000-1500') return p.price >= 1000 && p.price <= 1500;
      if (priceRange === 'over-1500') return p.price > 1500;
      return true;
    })
    .filter((p) => (!dealsOnly ? true : (p.discountPercent || 0) >= 25))
    .sort((a, b) => {
      if (trimmedQuery && sortBy === 'featured') return 0;
      if (sortBy === 'rating') return b.rating - a.rating || b.soldCount - a.soldCount;
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'discount') return (b.discountPercent || 0) - (a.discountPercent || 0);
      return b.soldCount - a.soldCount;
    });

  const hasExtraFilters = priceRange !== 'all' || dealsOnly || activeCategory !== 'all' || Boolean(trimmedQuery);

  return (
    <div className="bg-[#FAF8F4] min-h-[70vh]">
      <Breadcrumb
        items={[
          { label: 'Home', onClick: () => onNavigate('home') },
          { label: 'Herbal Remedies' },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E3DFD5]">
          <div>
            <AnimatedWordText
              as="h1"
              text="Pure Unani Herbal Remedies"
              stagger={0.075}
              className="font-serif-display text-3xl sm:text-4xl font-bold text-[#14271C]"
            />
            <p className="text-sm text-[#546459] mt-1">
              Browse classical Majoon, Qurs, Arq, and Roghaniat formulations prepared under Hakeem supervision.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <span className="text-xs font-medium text-[#5E6D63] tabular-nums">
              Showing {filtered.length} of {products.length} items
            </span>
            <div className="flex items-center gap-2">
              <label htmlFor="remedies-sort" className="text-xs font-semibold text-[#47574C]">
                Sort:
              </label>
              <select
                id="remedies-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-3 py-2 text-xs font-medium bg-white border border-[#D4DCD4] rounded-md text-[#15241B] focus:outline-none focus:border-[#164229]"
              >
                <option value="featured">Most Popular</option>
                <option value="rating">Top Rated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount">Biggest Savings</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pt-4 pb-2 no-scrollbar">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeCategory === 'all'
                ? 'bg-[#113A24] text-white'
                : 'bg-white border border-[#DCE2DA] text-[#2A3B30] hover:bg-[#EDF3EE]'
            }`}
          >
            All Remedies ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeCategory === cat.id
                  ? 'bg-[#113A24] text-white'
                  : 'bg-white border border-[#DCE2DA] text-[#2A3B30] hover:bg-[#EDF3EE]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Price & Deal Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3 mb-2 border-b border-[#EAE5D9]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#47574C] mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Price:
            </span>
            {[
              { id: 'all' as const, label: 'All Prices' },
              { id: 'under-1000' as const, label: 'Under Rs. 1,000' },
              { id: '1000-1500' as const, label: 'Rs. 1,000 – 1,500' },
              { id: 'over-1500' as const, label: 'Over Rs. 1,500' },
            ].map((pr) => (
              <button
                key={pr.id}
                type="button"
                onClick={() => setPriceRange(pr.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                  priceRange === pr.id
                    ? 'bg-[#E5BC4A] text-[#112A1C]'
                    : 'bg-white border border-[#DCE2DA] text-[#4A5A50] hover:bg-[#F3EFE4]'
                }`}
              >
                {pr.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setDealsOnly((d) => !d)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                dealsOnly
                  ? 'bg-[#C94A33] text-white'
                  : 'bg-white border border-[#DCE2DA] text-[#4A5A50] hover:bg-[#FDF0EE]'
              }`}
            >
              25%+ Flash Savings
            </button>
          </div>

          {hasExtraFilters && (
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                setPriceRange('all');
                setDealsOnly(false);
                onClearSearch();
              }}
              className="text-xs font-semibold text-[#A43B27] hover:underline cursor-pointer"
            >
              Reset All Filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-[#E6E2D8] px-4 mt-4">
            <span className="inline-block px-3 py-1 rounded-full bg-[#FDF0EE] text-[#C93B2B] text-xs font-bold mb-3">
              Not Available
            </span>
            <p className="text-lg font-bold text-[#15241B]">
              {trimmedQuery
                ? `"${trimmedQuery}" is not available`
                : 'No herbal remedies matched your current filter.'}
            </p>
            <p className="text-xs sm:text-sm text-[#5E6D62] mt-1 max-w-md mx-auto">
              {trimmedQuery
                ? 'We could not find any matching product in our catalog right now. Please try another name or browse all available Unani remedies.'
                : 'Try adjusting your price range, health category, or reset your filters.'}
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                setPriceRange('all');
                setDealsOnly(false);
                onClearSearch();
              }}
              className="mt-5 px-5 py-2.5 rounded-md bg-[#113A24] hover:bg-[#195234] text-white text-xs font-semibold cursor-pointer"
            >
              Show All Available Remedies
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 mt-4">
            {filtered.map((product) => {
              const isWishlisted = wishlistIds.includes(product.id);
              return (
                <div
                  key={product.id}
                  className="card-hover-lift group rounded-2xl border border-[#E4E7E0] bg-white p-4 flex flex-col justify-between hover:shadow-lg transition-all relative"
                >
                  {product.discountPercent && (
                    <span className="absolute top-3 left-3 z-10 px-2 py-0.5 rounded bg-[#C94A33] text-white text-[10px] font-bold">
                      -{product.discountPercent}% OFF
                    </span>
                  )}

                  {/* Wishlist & Quick View actions */}
                  <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onQuickView(product)}
                      aria-label={`Quick view ${product.name}`}
                      title="Quick View"
                      className="p-1.5 rounded-full bg-white/95 border border-[#E5E7E1] text-[#3E4F44] hover:text-[#0B4624] shadow-2xs cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product)}
                      aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                      title={isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
                      className="p-1.5 rounded-full bg-white/95 border border-[#E5E7E1] shadow-2xs hover:scale-105 transition-transform cursor-pointer"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          isWishlisted ? 'fill-[#C94A33] text-[#C94A33]' : 'text-[#3E4F44]'
                        }`}
                      />
                    </button>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="w-full h-44 rounded-xl bg-white overflow-hidden flex items-center justify-center cursor-pointer"
                    >
                      <ProductVisual visual={product.visual} customImage={product.customImage} label={product.name} className="w-full h-full" />
                    </button>
                    <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] font-medium text-[#5F6F64]">
                      <span className="truncate">
                        {product.categoryLabel} &middot; {product.packSize}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[#15241B] font-semibold shrink-0 tabular-nums">
                        <Star className="w-3 h-3 fill-[#E6B83A] text-[#E6B83A]" />
                        {product.rating.toFixed(1)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="mt-1 text-left text-sm font-bold text-[#15241B] leading-snug hover:text-[#164229] cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <p className="mt-1 text-xs text-[#617066] line-clamp-2">{product.subtitle}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F0EFE9]">
                    <div className="flex items-baseline justify-between gap-2 tabular-nums mb-3">
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-bold text-[#143D26]">{formatPKR(product.price)}</span>
                        {product.originalPrice && (
                          <span className="text-xs line-through text-[#89948C]">
                            PKR {product.originalPrice.toLocaleString('en-PK')}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-semibold text-[#0B6633]">In Stock</span>
                    </div>
                    <AddToCartControl
                      qtyInCart={cartItems.find((i) => i.id === product.id)?.quantity || 0}
                      onAdd={() => onAddToCart(product, 1)}
                      onIncrement={() => onUpdateCartQty(product.id, 1)}
                      onDecrement={() => onUpdateCartQty(product.id, -1)}
                      onOpenCart={onOpenCart}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Recently Viewed Strip */}
        {recentlyViewedProducts.length > 0 && (
          <div className="mt-12 pt-8 border-t border-[#E3DFD5]">
            <h2 className="font-serif-display text-xl font-bold text-[#14271C] mb-4">
              Recently Viewed Remedies
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {recentlyViewedProducts.slice(0, 4).map((recent) => (
                <button
                  key={recent.id}
                  type="button"
                  onClick={() => onOpenProduct(recent)}
                  className="bg-white rounded-xl border border-[#E4E7E0] p-3 flex items-center gap-3 text-left hover:border-[#0B4624] transition-colors cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-lg bg-[#FAF8F4] shrink-0 overflow-hidden">
                    <ProductVisual visual={recent.visual} customImage={recent.customImage} label={recent.name} className="w-full h-full" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#15241B] truncate">{recent.name}</div>
                    <div className="text-xs font-semibold text-[#0B4624] tabular-nums mt-0.5">
                      {formatPKR(recent.price)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- 2. JARI BOOTIYAN (RAW HERBS) PAGE ---------------- */
interface HerbsPageProps {
  products: Product[];
  cartItems: CartItem[];
  onUpdateCartQty: (id: string, delta: number) => void;
  onOpenCart: () => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty?: number) => void;
  onNavigate: (page: PageRoute) => void;
}

export function HerbsPage({
  products,
  cartItems,
  onUpdateCartQty,
  onOpenCart,
  onOpenProduct,
  onAddToCart,
  onNavigate,
}: HerbsPageProps) {
  const herbProducts = products.filter(
    (p) => p.category === 'raw-herbs' || p.section === 'bulk' || p.id === 'organic-ispaghul-husk'
  );

  return (
    <div className="bg-[#FAF8F4] min-h-[70vh]">
      <Breadcrumb
        items={[
          { label: 'Home', onClick: () => onNavigate('home') },
          { label: 'Jari Bootiyan (Pure Raw Herbs)' },
        ]}
      />

      <div className="bg-[#113A24] text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <AnimatedWordText
              as="h1"
              text="Pure Sun-Dried Jari Bootiyan & Bulk 500g Packs"
              stagger={0.07}
              className="font-serif-display text-3xl sm:text-4xl font-bold"
            />
            <p className="text-sm sm:text-base text-[#D6E5D9] max-w-2xl">
              Single-origin botanicals—Nagori Asgandh, pure Kalonji, shade-dried Moringa, and triple-sifted Ispaghul—cleaned without bleaching or preservatives.
            </p>
            <div className="grid grid-cols-3 gap-4 pt-3 text-xs">
              <div className="flex items-center gap-2">
                <Leaf className="w-4 h-4 text-[#DFBD69]" />
                <span>Shade-Dried Harvest</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#DFBD69]" />
                <span>Triple-Cleaned Purity</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#DFBD69]" />
                <span>Sealed Foil Pouches</span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5">
            <img
              src="/src/assets/images/raw_herbs_pouches_1795867665736.jpg"
              alt="Pure Jari Bootiyan pouches and raw herbs"
              referrerPolicy="no-referrer"
              className="w-full h-56 object-cover rounded-xl border border-[#2C5B3F]"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {herbProducts.map((herb) => (
            <div
              key={herb.id}
              className="card-hover-lift bg-white rounded-2xl border border-[#E4E7E0] p-5 flex flex-col justify-between hover:shadow-lg transition-all"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onOpenProduct(herb)}
                  className="w-full h-48 rounded-xl bg-[#FAF8F4] overflow-hidden cursor-pointer"
                >
                  <ProductVisual visual={herb.visual} customImage={herb.customImage} label={herb.name} className="w-full h-full" />
                </button>
                <div className="mt-3 text-xs font-semibold text-[#5E6D63]">{herb.packSize}</div>
                <button
                  type="button"
                  onClick={() => onOpenProduct(herb)}
                  className="mt-1 text-left text-lg font-bold text-[#14271C] hover:text-[#164229] cursor-pointer"
                >
                  {herb.name}
                </button>
                <p className="mt-1 text-xs text-[#546459] leading-relaxed">{herb.benefits}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#EFECE4] flex items-center justify-between gap-3">
                <div className="tabular-nums">
                  <span className="text-lg font-bold text-[#143D26]">{formatPKR(herb.price)}</span>
                  {herb.originalPrice && (
                    <span className="ml-2 text-xs line-through text-[#89948C]">
                      PKR {herb.originalPrice}
                    </span>
                  )}
                </div>
                <div className="w-32">
                  <AddToCartControl
                    qtyInCart={cartItems.find((i) => i.id === herb.id)?.quantity || 0}
                    onAdd={() => onAddToCart(herb, 1)}
                    onIncrement={() => onUpdateCartQty(herb.id, 1)}
                    onDecrement={() => onUpdateCartQty(herb.id, -1)}
                    onOpenCart={onOpenCart}
                    label="Add Pack"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 3. CUSTOM HERBAL BASKETS PAGE ---------------- */
interface CustomBasketsPageProps {
  products: Product[];
  presets?: CustomBasketPreset[];
  initialPreset: CustomBasketPreset | null;
  onAddCustomBasket: (name: string, price: number, items: Product[]) => void;
  onNavigate: (page: PageRoute) => void;
}

export function CustomBasketsPage({
  products,
  presets = CUSTOM_BASKET_PRESETS,
  initialPreset,
  onAddCustomBasket,
  onNavigate,
}: CustomBasketsPageProps) {
  const [selectedPreset, setSelectedPreset] = useState<CustomBasketPreset>(
    initialPreset || presets[0] || CUSTOM_BASKET_PRESETS[0]
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(
    (initialPreset || presets[0] || CUSTOM_BASKET_PRESETS[0]).defaultProductIds
  );

  React.useEffect(() => {
    if (initialPreset) {
      setSelectedPreset(initialPreset);
      setSelectedIds(initialPreset.defaultProductIds);
    }
  }, [initialPreset]);

  const selectableProducts = products.filter((p) => p.section !== 'bundle');
  const selectedProducts = selectableProducts.filter((p) => selectedIds.includes(p.id));
  const rawTotal = selectedProducts.reduce((sum, p) => sum + p.price, 0);
  const qualifies = selectedProducts.length >= 3;
  const finalPrice = qualifies ? Math.round(rawTotal * 0.7) : rawTotal;
  const savings = rawTotal - finalPrice;

  const toggleItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="bg-[#FAF8F4] min-h-[70vh]">
      <Breadcrumb
        items={[
          { label: 'Home', onClick: () => onNavigate('home') },
          { label: 'Custom Baskets (Save 30%)' },
        ]}
      />

      <div className="bg-[#C6D9C7] py-8 border-b border-[#B1C8B2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedWordText
            as="h1"
            text="Build Your Custom Herbal Basket — Pick Any 3 & Save 30%"
            stagger={0.06}
            className="font-serif-display text-3xl sm:text-4xl font-bold text-[#132A1D] text-center"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
            {presets.map((preset) => {
              const isCurrent = selectedPreset.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setSelectedPreset(preset);
                    setSelectedIds(preset.defaultProductIds);
                  }}
                  className={`text-left rounded-xl p-4 transition-all cursor-pointer border ${
                    isCurrent
                      ? 'bg-[#F5E6C4] border-[#113A24] ring-1 ring-[#113A24]'
                      : 'bg-[#F5EAD2] border-[#DFCFA8] hover:border-[#113A24]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-white shrink-0">
                      <ProductVisual visual={preset.visual} label={preset.name} className="w-full h-full" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#14271C]">{preset.name}</div>
                      <div className="text-xs font-bold text-[#143D26] mt-1 tabular-nums">
                        {formatPKR(preset.price)}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {selectableProducts.map((product) => {
            const isSelected = selectedIds.includes(product.id);
            return (
              <button
                key={product.id}
                type="button"
                onClick={() => toggleItem(product.id)}
                className={`text-left p-3.5 rounded-xl border transition-all flex items-center gap-3.5 cursor-pointer ${
                  isSelected
                    ? 'border-[#113A24] bg-[#EDF5EF] ring-1 ring-[#113A24]'
                    : 'border-[#E2E6E0] bg-white hover:border-[#9DB5A1]'
                }`}
              >
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-white shrink-0 border border-[#ECEAE2]">
                  <ProductVisual visual={product.visual} customImage={product.customImage} label={product.name} className="w-full h-full" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-[#15241B] line-clamp-1">{product.name}</div>
                  <div className="text-xs text-[#617066]">{product.packSize}</div>
                  <div className="text-sm font-bold text-[#143D26] mt-1 tabular-nums">
                    {formatPKR(product.price)}
                  </div>
                </div>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-[#113A24] text-white' : 'bg-[#EEF1EC] text-[#5B6B60]'
                  }`}
                >
                  {isSelected ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </div>
              </button>
            );
          })}
        </div>

        <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#DFD8C5] p-6 sticky top-36 shadow-sm space-y-4">
          <h2 className="font-serif-display text-xl font-bold text-[#14271C]">
            Your Basket Summary
          </h2>
          <p className="text-xs text-[#546459]">
            {qualifies
              ? '30% Custom Basket Discount Applied!'
              : `Select ${3 - selectedProducts.length} more item(s) to unlock 30% savings.`}
          </p>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {selectedProducts.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between text-xs py-1.5 border-b border-[#F2EFE8]"
              >
                <span className="font-medium text-[#15241B] truncate pr-2">{item.name}</span>
                <span className="font-semibold text-[#143D26] tabular-nums shrink-0">
                  {formatPKR(item.price)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 space-y-1.5 text-sm tabular-nums">
            <div className="flex justify-between text-[#5E6D63]">
              <span>Regular Total</span>
              <span>{formatPKR(rawTotal)}</span>
            </div>
            {qualifies && (
              <div className="flex justify-between text-[#1B663A] font-semibold">
                <span>30% Basket Savings</span>
                <span>-{formatPKR(savings)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-[#143D26] pt-2 border-t border-[#E6E2D8]">
              <span>Basket Total</span>
              <span>{formatPKR(finalPrice)}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={selectedProducts.length === 0}
            onClick={() =>
              onAddCustomBasket(
                `${selectedPreset.name.split('(')[0].trim()} (${selectedProducts.length} Items)`,
                finalPrice,
                selectedProducts
              )
            }
            className="w-full py-3 rounded-lg bg-[#113A24] hover:bg-[#195234] disabled:opacity-40 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Add Custom Basket to Cart
          </button>
        </aside>
      </div>
    </div>
  );
}

/* ---------------- 4. COMBO DEALS PAGE ---------------- */
interface ComboDealsPageProps {
  products: Product[];
  cartItems: CartItem[];
  onUpdateCartQty: (id: string, delta: number) => void;
  onOpenCart: () => void;
  onOpenProduct: (product: Product) => void;
  onAddToCart: (product: Product, qty?: number) => void;
  onNavigate: (page: PageRoute) => void;
}

export function ComboDealsPage({
  products,
  cartItems,
  onUpdateCartQty,
  onOpenCart,
  onOpenProduct,
  onAddToCart,
  onNavigate,
}: ComboDealsPageProps) {
  const bundles = products.filter((p) => p.section === 'bundle');
  const superDeals = products.filter((p) => (p.discountPercent || 0) >= 25 && p.section !== 'bundle');

  return (
    <div className="bg-[#FAF8F4] min-h-[70vh]">
      <Breadcrumb
        items={[
          { label: 'Home', onClick: () => onNavigate('home') },
          { label: 'Combo Deals & SuperDeals' },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div>
          <AnimatedWordText
            as="h1"
            text="Combo Deals & SuperDeals"
            stagger={0.08}
            className="font-serif-display text-3xl sm:text-4xl font-bold text-[#14271C]"
          />
          <p className="text-sm text-[#546459] mt-1">
            Save up to 50% on Unani therapy bundles and bestselling flash offers.
          </p>
        </div>

        <section>
          <AnimatedWordText
            as="h2"
            text="Bundle Deals — Rs. 1,499"
            triggerOnView
            stagger={0.075}
            className="text-xl font-bold text-[#14271C] mb-4"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {bundles.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#E6DEC9] p-5 flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(item)}
                    className="w-full h-44 rounded-xl bg-[#FAF8F4] overflow-hidden cursor-pointer"
                  >
                    <ProductVisual visual={item.visual} customImage={item.customImage} label={item.name} className="w-full h-full" />
                  </button>
                  <div className="mt-3 flex items-center gap-1 text-xs text-[#667369]">
                    <Star className="w-3.5 h-3.5 fill-[#DFAC3C] text-[#DFAC3C]" />
                    <span className="font-bold text-[#15241B]">{item.rating.toFixed(1)}</span>
                    <span>&middot; Sold {item.soldCount}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(item)}
                    className="mt-1 text-left text-base font-bold text-[#14271C] hover:text-[#164229] cursor-pointer"
                  >
                    {item.name}
                  </button>
                  <p className="mt-1 text-xs text-[#5B6B60]">{item.benefits}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F0ECE2] flex items-center justify-between gap-3">
                  <span className="text-lg font-bold text-[#143D26] tabular-nums">
                    PKR {item.price.toLocaleString('en-PK')}
                  </span>
                  <div className="w-32">
                    <AddToCartControl
                      qtyInCart={cartItems.find((i) => i.id === item.id)?.quantity || 0}
                      onAdd={() => onAddToCart(item, 1)}
                      onIncrement={() => onUpdateCartQty(item.id, 1)}
                      onDecrement={() => onUpdateCartQty(item.id, -1)}
                      onOpenCart={onOpenCart}
                      label="Add Bundle"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <AnimatedWordText
            as="h2"
            text="Flash SuperDeals"
            triggerOnView
            stagger={0.08}
            className="text-xl font-bold text-[#14271C] mb-4"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {superDeals.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#E6DEC9] p-4 relative flex flex-col justify-between"
              >
                {item.discountPercent && (
                  <span className="absolute top-3 left-3 z-10 px-2 py-0.5 rounded bg-[#C94A33] text-white text-[10px] font-bold">
                    -{item.discountPercent}% OFF
                  </span>
                )}
                <div>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(item)}
                    className="w-full h-40 rounded-xl bg-white overflow-hidden cursor-pointer"
                  >
                    <ProductVisual visual={item.visual} customImage={item.customImage} label={item.name} className="w-full h-full" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(item)}
                    className="mt-2.5 text-left text-sm font-bold text-[#14271C] hover:text-[#164229] cursor-pointer"
                  >
                    {item.name}
                  </button>
                </div>
                <div className="mt-3 pt-2 border-t border-[#F0ECE2]">
                  <div className="flex items-baseline gap-2 tabular-nums mb-2.5">
                    <span className="text-base font-bold text-[#143D26]">{formatPKR(item.price)}</span>
                    {item.originalPrice && (
                      <span className="text-xs line-through text-[#89948C]">PKR {item.originalPrice}</span>
                    )}
                  </div>
                  <AddToCartControl
                    qtyInCart={cartItems.find((i) => i.id === item.id)?.quantity || 0}
                    onAdd={() => onAddToCart(item, 1)}
                    onIncrement={() => onUpdateCartQty(item.id, 1)}
                    onDecrement={() => onUpdateCartQty(item.id, -1)}
                    onOpenCart={onOpenCart}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/* ---------------- 5. HAKEEM CONSULTATION PAGE ---------------- */
interface HakeemConsultPageProps {
  products: Product[];
  categories?: { id: Exclude<CategoryId, 'all'>; name: string }[];
  whatsappPhone?: string;
  onAddToCart: (product: Product, qty?: number) => void;
  onNavigate: (page: PageRoute) => void;
}

export function HakeemConsultPage({
  products,
  categories = CATEGORIES,
  whatsappPhone = '+92 300 1234567',
  onAddToCart,
  onNavigate,
}: HakeemConsultPageProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [concern, setConcern] = useState('piles-gut');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const recommended = products.filter((p) => p.category === concern).slice(0, 3);

  const handleConsultSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, concern, notes }),
      });
      if (!res.ok) {
        const data = await res.json();
        setSubmitError(data?.error || 'Could not submit consultation.');
        return;
      }
      setSubmitted(true);
    } catch {
      setSubmitError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F4] min-h-[70vh]">
      <Breadcrumb
        items={[
          { label: 'Home', onClick: () => onNavigate('home') },
          { label: 'Free Hakeem Consult' },
        ]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E4E7E0] p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-full bg-[#EDF5EF] flex items-center justify-center text-[#113A24]">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <AnimatedWordText
                as="h1"
                text="Free 24H Hakeem Consultation"
                stagger={0.08}
                className="font-serif-display text-2xl sm:text-3xl font-bold text-[#14271C]"
              />
              <p className="text-xs text-[#5D6D62]">
                Private Unani Tibb guidance from qualified Matab practitioners
              </p>
            </div>
          </div>

          {!submitted ? (
            <form
              onSubmit={handleConsultSubmit}
              className="space-y-4 mt-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#2A3B30] mb-1">Full Name</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Usman Ahmed"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] focus:outline-none focus:border-[#164229]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2A3B30] mb-1">WhatsApp / Phone</label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] focus:outline-none focus:border-[#164229]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2A3B30] mb-1">Health Category</label>
                <select
                  value={concern}
                  onChange={(e) => setConcern(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] bg-white focus:outline-none focus:border-[#164229]"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2A3B30] mb-1">
                  Symptoms, Age &amp; Daily Routine
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe your symptoms, duration, and dietary habits..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] focus:outline-none focus:border-[#164229]"
                />
              </div>

              {submitError && (
                <div className="p-3 rounded-lg bg-[#FDF0EE] border border-[#F2C6BE] text-xs font-semibold text-[#B92B1D]">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-lg bg-[#113A24] hover:bg-[#195234] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit for Free Hakeem Advice'}
              </button>
            </form>
          ) : (
            <div className="mt-6 space-y-4">
              <div className="p-4 rounded-xl bg-[#EDF5EF] border border-[#CBE0D0] flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-[#164229] shrink-0 mt-0.5" />
                <div className="text-sm text-[#1F3426]">
                  <p className="font-bold">Consultation Received for {name}</p>
                  <p className="text-xs mt-1 text-[#425949]">
                    Our senior Hakeem will respond on <strong>{phone}</strong> shortly. Suggested classical remedies for your selected concern:
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-xs font-semibold text-[#113A24] underline cursor-pointer"
              >
                Submit another consultation
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#113A24] text-white rounded-2xl p-6 space-y-3">
            <h2 className="font-serif-display text-xl font-bold">Recommended Formulations</h2>
            <p className="text-xs text-[#CFE2D3]">
              Tailored Unani remedies matching your selected category:
            </p>
            <div className="space-y-3 pt-2">
              {recommended.map((item) => (
                <div
                  key={item.id}
                  className="bg-white text-[#15241B] rounded-xl p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                      <ProductVisual visual={item.visual} customImage={item.customImage} label={item.name} className="w-full h-full" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{item.name}</div>
                      <div className="text-[11px] text-[#5E6D63] tabular-nums">{formatPKR(item.price)}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddToCart(item, 1)}
                    className="px-3 py-1.5 rounded bg-[#113A24] text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#F4EBDA] rounded-2xl p-5 border border-[#E4D8BC] text-xs text-[#2E3C32] space-y-2">
            <div className="font-bold text-sm text-[#14271C] flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#113A24]" />
              Direct Matab Helpline
            </div>
            <p>WhatsApp / Call: <strong>{whatsappPhone}</strong></p>
            <p>Dispensary Hours: Mon–Sat, 9:00 AM – 9:00 PM</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 6. BLOG / HIKMAT JOURNAL PAGE ---------------- */
interface BlogPageProps {
  products: Product[];
  articles?: BlogArticle[];
  onAddToCart: (product: Product, qty?: number) => void;
  onNavigate: (page: PageRoute) => void;
}

export function BlogPage({
  products,
  articles = BLOG_ARTICLES,
  onAddToCart,
  onNavigate,
}: BlogPageProps) {
  const list = articles.length > 0 ? articles : BLOG_ARTICLES;
  const [activeId, setActiveId] = useState(list[0].id);
  const article = list.find((a) => a.id === activeId) || list[0];
  const linked = products.find((p) => p.id === article.recommendedProductId);

  return (
    <div className="bg-[#FAF8F4] min-h-[70vh]">
      <Breadcrumb
        items={[
          { label: 'Home', onClick: () => onNavigate('home') },
          { label: 'Unani Hikmat Blog' },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center gap-2 text-[#143D26] font-bold text-sm mb-2">
            <BookOpen className="w-4 h-4" />
            <span>Hikmat Guides</span>
          </div>
          {list.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => setActiveId(art.id)}
              className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                art.id === article.id
                  ? 'bg-[#113A24] text-white border-[#113A24]'
                  : 'bg-white text-[#15241B] border-[#E4E7E0] hover:border-[#113A24]'
              }`}
            >
              <div className={`text-[11px] font-semibold ${art.id === article.id ? 'text-[#DFBD69]' : 'text-[#5E6D63]'}`}>
                {art.category} &middot; {art.readTime}
              </div>
              <div className="mt-1 text-sm font-bold leading-snug">{art.title}</div>
            </button>
          ))}
        </div>

        <article className="lg:col-span-8 bg-white rounded-2xl border border-[#E4E7E0] p-6 sm:p-8 space-y-5">
          <div className="text-xs font-semibold text-[#5E6D63]">
            {article.category} &middot; {article.readTime}
          </div>
          <AnimatedWordText
            key={article.id}
            as="h1"
            text={article.title}
            stagger={0.065}
            className="font-serif-display text-2xl sm:text-3xl font-bold text-[#14271C] leading-snug"
          />
          <div className="space-y-4 text-sm sm:text-base text-[#39483E] leading-relaxed">
            {article.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          {linked && (
            <div className="mt-6 p-4 rounded-xl bg-[#F4EBDA] border border-[#E2D5B7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-white shrink-0">
                  <ProductVisual visual={linked.visual} customImage={linked.customImage} label={linked.name} className="w-full h-full" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#7A5424]">Featured Remedy</div>
                  <div className="text-sm font-bold text-[#14271C]">{linked.name}</div>
                  <div className="text-xs font-bold text-[#143D26] tabular-nums">{formatPKR(linked.price)}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onAddToCart(linked, 1)}
                className="px-5 py-2.5 rounded-md bg-[#113A24] hover:bg-[#195234] text-white text-xs font-semibold cursor-pointer"
              >
                Add Remedy to Cart
              </button>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}

/* ---------------- 7. PRODUCT DETAIL PAGE (PDP) ---------------- */
interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  cartItems: CartItem[];
  wishlistIds: string[];
  customReviews: ProductReview[];
  onToggleWishlist: (product: Product) => void;
  onAddReview: (productId: string, review: ProductReview) => void;
  onOpenCart: () => void;
  onUpdateCartQty: (id: string, delta: number) => void;
  onAddToCart: (product: Product, qty?: number, variantLabel?: string, overridePrice?: number, overrideId?: string) => void;
  onBuyNow: (product: Product, qty: number, variantLabel?: string, overridePrice?: number, overrideId?: string) => void;
  onOpenProduct: (product: Product) => void;
  onNavigate: (page: PageRoute) => void;
}

export function ProductDetailPage({
  product,
  relatedProducts,
  cartItems,
  wishlistIds,
  customReviews,
  onToggleWishlist,
  onAddReview,
  onOpenCart,
  onUpdateCartQty,
  onAddToCart,
  onBuyNow,
  onOpenProduct,
  onNavigate,
}: ProductDetailPageProps) {
  const variants = getProductVariants(product);
  const [selectedVariantId, setSelectedVariantId] = useState(variants[0].id);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [estimatorCity, setEstimatorCity] = useState('Lahore');
  const [activeTab, setActiveTab] = useState<'benefits' | 'ingredients' | 'dosage' | 'reviews'>('benefits');

  // Review form state
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewCity, setReviewCity] = useState('Lahore');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  React.useEffect(() => {
    setSelectedVariantId(variants[0].id);
    setQty(1);
    setJustAdded(false);
    setActiveTab('benefits');
  }, [product.id]);

  const activeVariant = variants.find((v) => v.id === selectedVariantId) || variants[0];
  const unitPrice = getVariantPrice(product.price, activeVariant);
  const unitOriginalPrice = product.originalPrice ? product.originalPrice * activeVariant.multiplier : undefined;
  const cartItemId = activeVariant.id === 'single' ? product.id : `${product.id}__${activeVariant.id}`;
  const currentInCart = cartItems.find((i) => i.id === cartItemId)?.quantity || 0;
  const isWishlisted = wishlistIds.includes(product.id);

  const allReviews = [...customReviews, ...getProductReviews(product.id)];
  const avgRating =
    allReviews.length > 0
      ? allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length
      : product.rating;

  const handleAdd = () => {
    onAddToCart(
      product,
      qty,
      activeVariant.id === 'single' ? product.packSize : activeVariant.label,
      unitPrice,
      cartItemId
    );
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleBuyNow = () => {
    onBuyNow(
      product,
      qty,
      activeVariant.id === 'single' ? product.packSize : activeVariant.label,
      unitPrice,
      cartItemId
    );
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          author: reviewAuthor.trim(),
          city: reviewCity.trim() || 'Pakistan',
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });
      if (res.ok) {
        const saved = (await res.json()) as ProductReview;
        onAddReview(product.id, saved);
      } else {
        onAddReview(product.id, {
          id: `rev-user-${Date.now()}`,
          author: reviewAuthor.trim(),
          city: reviewCity.trim() || 'Pakistan',
          rating: reviewRating,
          date: new Date().toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' }),
          verified: true,
          comment: reviewComment.trim(),
        });
      }
      setReviewAuthor('');
      setReviewComment('');
      setReviewRating(5);
    } catch {
      // ignore review network failure
    }
  };

  return (
    <div className="bg-[#FAF8F4] min-h-[70vh]">
      <Breadcrumb
        items={[
          { label: 'Home', onClick: () => onNavigate('home') },
          { label: 'Herbal Remedies', onClick: () => onNavigate('remedies') },
          { label: product.name },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        <button
          type="button"
          onClick={() => onNavigate('remedies')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#143D26] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Remedies
        </button>

        {/* Contiguous Purchase Module */}
        <div className="bg-white rounded-2xl border border-[#E4E7E0] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 bg-white p-8 flex flex-col items-center justify-center relative border-b lg:border-b-0 lg:border-r border-[#EFECE4]">
            {product.discountPercent && (
              <span className="absolute top-5 left-5 px-2.5 py-1 rounded bg-[#C94A33] text-white text-xs font-bold">
                -{product.discountPercent}% OFF
              </span>
            )}
            <button
              type="button"
              onClick={() => onToggleWishlist(product)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              className="absolute top-5 right-5 p-2.5 rounded-full bg-[#FAF8F4] border border-[#E6E2D8] hover:scale-105 transition-transform cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  isWishlisted ? 'fill-[#C94A33] text-[#C94A33]' : 'text-[#47574C]'
                }`}
              />
            </button>
            <ProductVisual visual={product.visual} customImage={product.customImage} label={product.name} className="w-72 h-72" />
            <div className="mt-4 flex items-center gap-4 text-[11px] font-semibold text-[#4E5E53]">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0B4624]" />
                100% Pure Unani
              </span>
              <span className="inline-flex items-center gap-1">
                <Leaf className="w-3.5 h-3.5 text-[#0B4624]" />
                Fresh Batch Sealed
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#5E6D63]">
                <span>
                  {product.categoryLabel} &middot; {product.packSize} &middot; Sold {product.soldCount}+
                </span>
                <span className="text-[#0B6633] font-bold">In Stock · Ships in 24h</span>
              </div>

              <AnimatedWordText
                key={product.id}
                as="h1"
                text={product.name}
                stagger={0.07}
                className="font-serif-display text-2xl sm:text-3xl font-bold text-[#14271C]"
              />

              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className="inline-flex items-center gap-1 text-[#15241B] font-semibold hover:underline cursor-pointer"
                >
                  <span className="inline-flex items-center gap-0.5">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < Math.round(avgRating)
                            ? 'fill-[#E6B83A] text-[#E6B83A]'
                            : 'text-[#D6DBD7]'
                        }`}
                      />
                    ))}
                  </span>
                  <span className="tabular-nums">{avgRating.toFixed(1)}</span>
                  <span className="text-[#5E6D63]">({allReviews.length} verified reviews)</span>
                </button>
              </div>

              <p className="text-sm text-[#546459]">{product.subtitle}</p>

              <div className="flex items-baseline gap-3 tabular-nums pt-1">
                <span className="text-3xl font-bold text-[#143D26]">{formatPKR(unitPrice)}</span>
                {unitOriginalPrice && (
                  <span className="text-sm line-through text-[#89948C]">
                    PKR {unitOriginalPrice.toLocaleString('en-PK')}
                  </span>
                )}
                {activeVariant.discountExtraPercent > 0 && (
                  <span className="text-xs font-bold text-[#0B6633]">
                    Includes extra {activeVariant.discountExtraPercent}% course discount
                  </span>
                )}
              </div>

              {/* Pack / Course Variant Selector */}
              <div className="pt-2">
                <div className="text-xs font-bold text-[#14271C] mb-2">Select Pack / Supply Course</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {variants.map((variant) => {
                    const vPrice = getVariantPrice(product.price, variant);
                    const active = variant.id === activeVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#0B4624] bg-[#EDF5EF] ring-1 ring-[#0B4624]'
                            : 'border-[#DCE2DA] bg-white hover:border-[#9EB5A3]'
                        }`}
                      >
                        <div className="text-xs font-bold text-[#15241B] leading-snug">
                          {variant.label}
                        </div>
                        <div className="text-xs font-bold text-[#0B4624] mt-1 tabular-nums">
                          {formatPKR(vPrice)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* City Delivery Estimator */}
              <div className="p-3 rounded-xl bg-[#FAF8F4] border border-[#EAE6DC] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-[#14271C]">
                  <Truck className="w-4 h-4 text-[#0B4624] shrink-0" />
                  <span>
                    Estimated arrival to <strong>{estimatorCity}</strong>:{' '}
                    <strong className="text-[#0B6633]">{getCityDeliveryEstimate(estimatorCity)}</strong>
                  </span>
                </div>
                <select
                  aria-label="Select city to estimate delivery"
                  value={estimatorCity}
                  onChange={(e) => setEstimatorCity(e.target.value)}
                  className="px-2.5 py-1 text-xs rounded border border-[#D4DBD3] bg-white font-medium text-[#15241B]"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFECE4] space-y-3">
              {currentInCart > 0 && (
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#EAF4EC] border border-[#C6DEC9] text-xs font-semibold text-[#0B4624]">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5" />
                    Currently {currentInCart} {currentInCart === 1 ? 'pack' : 'packs'} of this option in your cart
                  </span>
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="underline font-bold hover:text-[#115E32] cursor-pointer"
                  >
                    Open Cart
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center border border-[#D4DBD3] rounded-md bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-2.5 hover:bg-[#F3EFE4] cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3.5 text-sm font-bold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="px-3 py-2.5 hover:bg-[#F3EFE4] cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 min-w-[170px] py-3 px-5 rounded-md bg-[#0B4624] hover:bg-[#136034] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      Added to Cart!
                    </>
                  ) : (
                    <>Add to Cart &middot; {formatPKR(unitPrice * qty)}</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="py-3 px-4 rounded-md bg-[#E5BC4A] hover:bg-[#ECC864] text-[#112A1C] text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabbed Information & Customer Reviews */}
        <div className="bg-white rounded-2xl border border-[#E4E7E0] overflow-hidden">
          <div className="flex items-center gap-1 overflow-x-auto border-b border-[#EFECE4] px-4 pt-3 bg-[#FAF8F4]">
            {[
              { id: 'benefits' as const, label: 'Benefits & Hikmat' },
              { id: 'ingredients' as const, label: `Ingredients (${product.ingredients.length})` },
              { id: 'dosage' as const, label: 'Hakeem Dosage' },
              { id: 'reviews' as const, label: `Customer Reviews (${allReviews.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-t-lg whitespace-nowrap cursor-pointer transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white text-[#0B4624] border-t border-x border-[#E4E7E0]'
                    : 'text-[#5A6A5F] hover:text-[#15241B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6 sm:p-8">
            {activeTab === 'benefits' && (
              <div className="space-y-3 text-sm text-[#35443A] leading-relaxed max-w-3xl">
                <h2 className="text-lg font-bold text-[#14271C]">Classical Unani Benefits</h2>
                <p>{product.benefits}</p>
                <p className="text-xs text-[#546459]">
                  Prepared without synthetic steroids, artificial fillers, or harsh chemicals. Discreet sealed packaging with printed batch date.
                </p>
              </div>
            )}

            {activeTab === 'ingredients' && (
              <div className="space-y-3">
                <h2 className="text-lg font-bold text-[#14271C]">Pure Jari Bootiyan Included</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {product.ingredients.map((ing) => (
                    <div
                      key={ing}
                      className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#EAE6DC] text-xs font-semibold text-[#143D26] flex items-center gap-2"
                    >
                      <Leaf className="w-4 h-4 text-[#0B4624] shrink-0" />
                      <span>{ing}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'dosage' && (
              <div className="space-y-3 text-sm text-[#35443A] leading-relaxed max-w-3xl">
                <h2 className="text-lg font-bold text-[#14271C]">Recommended Hakeem Dosage</h2>
                <p>{product.dosage}</p>
                <p className="text-xs text-[#5E6D63]">
                  Need personalized guidance? Use our Free Hakeem Consult page or message +92 300 1234567 on WhatsApp.
                </p>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-[#EFECE4]">
                    <div className="text-3xl font-bold text-[#14271C] tabular-nums">
                      {avgRating.toFixed(1)}
                    </div>
                    <div>
                      <div className="flex items-center gap-0.5">
                        {[0, 1, 2, 3, 4].map((idx) => (
                          <Star key={idx} className="w-4 h-4 fill-[#E6B83A] text-[#E6B83A]" />
                        ))}
                      </div>
                      <div className="text-xs text-[#5E6D63] mt-0.5">
                        Based on {allReviews.length} customer reviews
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {allReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-4 rounded-xl bg-[#FAF8F4] border border-[#EAE6DC] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-xs font-bold text-[#14271C]">
                            {rev.author} <span className="font-normal text-[#5E6D63]">&middot; {rev.city}</span>
                          </div>
                          <span className="text-[11px] text-[#6B796F]">{rev.date}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[0, 1, 2, 3, 4].map((idx) => (
                            <Star
                              key={idx}
                              className={`w-3 h-3 ${
                                idx < rev.rating
                                  ? 'fill-[#E6B83A] text-[#E6B83A]'
                                  : 'text-[#D6DBD7]'
                              }`}
                            />
                          ))}
                          {rev.verified && (
                            <span className="ml-2 text-[10px] font-semibold text-[#0B6633]">
                              Verified Buyer
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-[#39483E] leading-relaxed">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={handleReviewSubmit}
                  className="lg:col-span-5 bg-[#FAF8F4] rounded-xl border border-[#EAE6DC] p-5 space-y-3.5 h-fit"
                >
                  <h3 className="text-sm font-bold text-[#14271C]">Write a Customer Review</h3>
                  <div>
                    <label className="block text-xs font-semibold text-[#2A3B30] mb-1">Your Name</label>
                    <input
                      required
                      type="text"
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(e.target.value)}
                      placeholder="e.g. Bilal Hassan"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4DBD3] bg-white focus:outline-none focus:border-[#0B4624]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#2A3B30] mb-1">City</label>
                      <input
                        type="text"
                        value={reviewCity}
                        onChange={(e) => setReviewCity(e.target.value)}
                        placeholder="Lahore"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4DBD3] bg-white focus:outline-none focus:border-[#0B4624]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#2A3B30] mb-1">Rating</label>
                      <select
                        value={reviewRating}
                        onChange={(e) => setReviewRating(Number(e.target.value))}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4DBD3] bg-white focus:outline-none focus:border-[#0B4624]"
                      >
                        <option value={5}>5 Stars — Excellent</option>
                        <option value={4}>4 Stars — Good</option>
                        <option value={3}>3 Stars — Average</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2A3B30] mb-1">Your Experience</label>
                    <textarea
                      required
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share how this herbal remedy helped you..."
                      className="w-full px-3 py-2 text-xs rounded-lg border border-[#D4DBD3] bg-white focus:outline-none focus:border-[#0B4624]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-[#0B4624] hover:bg-[#125A31] text-white text-xs font-semibold cursor-pointer"
                  >
                    Post Verified Review
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Related Formulations */}
        <div>
          <h2 className="font-serif-display text-2xl font-bold text-[#14271C] mb-5">
            Related Herbal Remedies
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.slice(0, 4).map((rel) => {
              const relWishlisted = wishlistIds.includes(rel.id);
              return (
                <div
                  key={rel.id}
                  className="bg-white rounded-2xl border border-[#E4E7E0] p-4 flex flex-col justify-between relative"
                >
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(rel)}
                    aria-label={`Wishlist ${rel.name}`}
                    className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white border border-[#EAEAE5] cursor-pointer"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        relWishlisted ? 'fill-[#C94A33] text-[#C94A33]' : 'text-[#47574C]'
                      }`}
                    />
                  </button>
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(rel)}
                      className="w-full h-36 rounded-xl overflow-hidden cursor-pointer"
                    >
                      <ProductVisual visual={rel.visual} customImage={rel.customImage} label={rel.name} className="w-full h-full" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenProduct(rel)}
                      className="mt-2.5 text-left text-sm font-bold text-[#15241B] hover:text-[#164229] cursor-pointer"
                    >
                      {rel.name}
                    </button>
                  </div>
                  <div className="mt-3 pt-2 border-t border-[#F0EFE9] space-y-2">
                    <div className="font-bold text-sm text-[#143D26] tabular-nums">{formatPKR(rel.price)}</div>
                    <AddToCartControl
                      qtyInCart={cartItems.find((i) => i.id === rel.id)?.quantity || 0}
                      onAdd={() => onAddToCart(rel, 1)}
                      onIncrement={() => onUpdateCartQty(rel.id, 1)}
                      onDecrement={() => onUpdateCartQty(rel.id, -1)}
                      onOpenCart={onOpenCart}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 8. ABOUT, FAQS & CONTACT PAGE ---------------- */
interface AboutSupportPageProps {
  onNavigate: (page: PageRoute) => void;
}

export function AboutSupportPage({ onNavigate }: AboutSupportPageProps) {
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [sent, setSent] = useState(false);

  const faqs = [
    {
      q: 'Are Karar Matab formulations 100% pure Unani?',
      a: 'Yes. Every Majoon, Qurs, Arq, and Roghan is prepared using pure sun-dried Jari Bootiyan following classical Unani Tibb pharmacopeia without synthetic steroids or harsh chemicals.',
    },
    {
      q: 'How does Free Delivery Over Rs. 2,000 work?',
      a: 'All orders above Rs. 2,000 qualify automatically for free Cash on Delivery across Pakistan within 2–4 working days.',
    },
    {
      q: 'Can I speak with a Hakeem before ordering?',
      a: 'Yes! Use our Free Hakeem Consult page or tap Order on WhatsApp to share your concern with our Matab practitioners.',
    },
  ];

  return (
    <div className="bg-[#FAF8F4] min-h-[70vh]">
      <Breadcrumb
        items={[
          { label: 'Home', onClick: () => onNavigate('home') },
          { label: 'About, FAQs & Contact' },
        ]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="bg-white rounded-2xl border border-[#E4E7E0] p-6 sm:p-8 space-y-3"
        >
          <AnimatedWordText
            as="h1"
            text="About Karar Matab Dispensary"
            stagger={0.08}
            className="font-serif-display text-3xl font-bold text-[#14271C]"
          />
          <p className="text-sm text-[#3F4E44] leading-relaxed">
            Karar Matab brings centuries-old Unani Hikmat into clean, lab-verified household formulations. From targeted piles and gut comfort tablets to cold-pressed pain oils and Himalayan Shilajit, every batch is crafted for purity and gentle daily relief.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#E4E7E0] p-6 space-y-3">
            <h2 className="font-serif-display text-xl font-bold text-[#14271C]">
              Frequently Asked Questions
            </h2>
            <div className="space-y-2">
              {faqs.map((f, idx) => (
                <div key={f.q} className="border border-[#E8E4DA] rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className="w-full px-4 py-3 text-left text-xs sm:text-sm font-semibold text-[#14271C] flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-4 pb-3 text-xs text-[#546459] leading-relaxed">{f.a}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E4E7E0] p-6 space-y-4">
            <h2 className="font-serif-display text-xl font-bold text-[#14271C]">Contact Karar Matab</h2>
            {sent ? (
              <div className="p-4 rounded-xl bg-[#EDF5EF] text-sm text-[#143D26] font-medium">
                Thank you for reaching out! Our team will reply shortly via WhatsApp or email.
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
                className="space-y-3"
              >
                <input
                  required
                  type="text"
                  placeholder="Your Name"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4DBD3]"
                />
                <input
                  required
                  type="tel"
                  placeholder="Phone / WhatsApp"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4DBD3]"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="How can we help?"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4DBD3]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-md bg-[#113A24] hover:bg-[#195234] text-white text-xs font-semibold cursor-pointer"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
