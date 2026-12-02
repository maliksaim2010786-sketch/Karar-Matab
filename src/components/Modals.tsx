import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  MessageCircle,
  Truck,
  Sparkles,
  BookOpen,
  Stethoscope,
  ShoppingBag,
  Copy,
  Check,
  Tag,
  ArrowRight,
} from 'lucide-react';
import {
  Product,
  CustomBasketPreset,
  BlogArticle,
  OrderRecord,
  formatPKR,
  getCityDeliveryEstimate,
  getPaymentMethodLabel,
  CATEGORIES,
} from '../data/catalog';
import { ProductVisual } from './ApothecaryArt';
import { Heart, ExternalLink, Package } from 'lucide-react';
import { OfficialOrderReceiptCard, OrderTrackingPipeline } from './OrderTrackingReceipt';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  visual: Product['visual'];
  customImage?: string;
  subtitle?: string;
}

/* ---------------- INLINE ADD TO CART CONTROL ---------------- */
interface AddToCartControlProps {
  qtyInCart: number;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  onOpenCart: () => void;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function AddToCartControl({
  qtyInCart,
  onAdd,
  onIncrement,
  onDecrement,
  onOpenCart,
  label = 'Add to Cart',
  compact = false,
  className = '',
}: AddToCartControlProps) {
  if (qtyInCart <= 0) {
    return (
      <motion.button
        type="button"
        onClick={onAdd}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.93 }}
        transition={{ type: 'spring', stiffness: 520, damping: 22 }}
        className={`group relative overflow-hidden w-full rounded-md bg-[#0B4624] hover:bg-[#125A31] text-white font-semibold transition-colors cursor-pointer ${
          compact ? 'py-1 text-[11px]' : 'py-1.5 text-[11.5px]'
        } ${className}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -translate-x-[130%] -skew-x-20 bg-gradient-to-r from-transparent via-[#E5BC4A]/35 to-transparent group-hover:translate-x-[260%] transition-transform duration-600"
        />
        <span className="relative z-10">{label}</span>
      </motion.button>
    );
  }

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0.8 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 460, damping: 22 }}
      className={`w-full rounded-md bg-[#0B4624] text-white flex items-center justify-between overflow-hidden border border-[#146537] shadow-2xs ${
        compact ? 'h-[25px] text-[10.5px]' : 'h-[30px] text-[11px]'
      } ${className}`}
    >
      <motion.button
        type="button"
        whileTap={{ scale: 0.82 }}
        onClick={onDecrement}
        aria-label="Decrease quantity in cart"
        className="px-2 h-full hover:bg-[#146537] active:bg-[#09361C] flex items-center justify-center transition-colors cursor-pointer"
      >
        <Minus className="w-3 h-3" />
      </motion.button>
      <button
        type="button"
        onClick={onOpenCart}
        title="Click to view cart"
        className="flex-1 h-full px-1 font-bold hover:bg-[#125A31] flex items-center justify-center gap-1 truncate cursor-pointer tabular-nums"
      >
        <Check className="w-3 h-3 text-[#E5BC4A] shrink-0" />
        <span className="truncate">{qtyInCart} in Cart</span>
      </button>
      <motion.button
        type="button"
        whileTap={{ scale: 0.82 }}
        onClick={onIncrement}
        aria-label="Increase quantity in cart"
        className="px-2 h-full hover:bg-[#146537] active:bg-[#09361C] flex items-center justify-center transition-colors cursor-pointer"
      >
        <Plus className="w-3 h-3" />
      </motion.button>
    </motion.div>
  );
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  products: Product[];
  freeDeliveryThreshold?: number;
  standardDeliveryFee?: number;
  whatsappPhone?: string;
  onAddProduct: (product: Product, qty?: number) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onRecordOrder?: (order: OrderRecord) => void;
  onGoToCheckout?: () => void;
  onGoToOrders?: () => void;
}

export function CartDrawer({
  open,
  onClose,
  items,
  products,
  freeDeliveryThreshold = 2000,
  standardDeliveryFee = 200,
  whatsappPhone = '+92 300 1234567',
  onAddProduct,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onRecordOrder,
  onGoToCheckout,
  onGoToOrders,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirm' | 'confirmed'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<OrderRecord['paymentMethod']>('cod');
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [copiedWa, setCopiedWa] = useState(false);

  if (!open) return null;

  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const productSavings = items.reduce((sum, item) => {
    if (item.originalPrice && item.originalPrice > item.price) {
      return sum + (item.originalPrice - item.price) * item.quantity;
    }
    return sum;
  }, 0);

  const promoDiscount =
    appliedPromo === 'HIKMAT10'
      ? Math.round(subtotal * 0.1)
      : appliedPromo === 'KARAR200' && subtotal >= 1500
        ? 200
        : 0;

  const afterDiscountSubtotal = Math.max(0, subtotal - promoDiscount);
  const deliveryFee =
    afterDiscountSubtotal === 0 || afterDiscountSubtotal >= freeDeliveryThreshold
      ? 0
      : standardDeliveryFee;
  const total = afterDiscountSubtotal + deliveryFee;
  const remainingForFree = Math.max(0, freeDeliveryThreshold - afterDiscountSubtotal);

  const quickAddSuggestions = products
    .filter(
      (p) =>
        p.section !== 'bundle' &&
        !items.some((i) => i.id === p.id) &&
        ['organic-ispaghul-husk', 'arq-e-kasni-liver-tonic', 'roghani-pain-relief-oil', 'qurs-bawaseer-khas'].includes(
          p.id
        )
    )
    .slice(0, 3);

  const whatsappSummaryText =
    items.length > 0
      ? `Assalam-o-Alaikum Karar Matab! I would like to order:\n${items
          .map((i) => `• ${i.name} × ${i.quantity} — ${formatPKR(i.price * i.quantity)}`)
          .join('\n')}${promoDiscount > 0 ? `\nPromo (${appliedPromo}): -${formatPKR(promoDiscount)}` : ''}\nDelivery: ${deliveryFee === 0 ? 'FREE' : formatPKR(deliveryFee)}\nTotal: ${formatPKR(total)}`
      : 'Assalam-o-Alaikum Karar Matab! I would like advice on ordering Unani herbal remedies.';

  const waDigits = whatsappPhone.replace(/\D/g, '') || '923001234567';
  const whatsappUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(whatsappSummaryText)}`;

  const handleApplyPromo = (codeToApply?: string) => {
    const code = (codeToApply ?? promoInput).trim().toUpperCase();
    if (!code) return;
    if (code === 'HIKMAT10') {
      setAppliedPromo('HIKMAT10');
      setPromoInput('HIKMAT10');
      setPromoError(null);
    } else if (code === 'KARAR200') {
      if (subtotal < 1500) {
        setPromoError('KARAR200 applies on orders of Rs. 1,500 or more.');
      } else {
        setAppliedPromo('KARAR200');
        setPromoInput('KARAR200');
        setPromoError(null);
      }
    } else {
      setPromoError('Invalid code. Try HIKMAT10 for 10% off.');
    }
  };

  const handleCopyWhatsApp = () => {
    navigator.clipboard?.writeText(whatsappSummaryText);
    setCopiedWa(true);
    setTimeout(() => setCopiedWa(false), 2000);
  };

  const handleReviewOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);
    setStep('confirm');
  };

  const handleConfirmPlaceOrder = async () => {
    setOrderError(null);
    setOrderSubmitting(true);
    try {
      const payload = {
        customerName: customerName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        address: address.trim(),
        deliveryMethod: 'standard',
        paymentMethod,
        paymentConfirmed: paymentMethod === 'card' ? true : paymentConfirmed,
        discountAmount: promoDiscount,
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          visual: item.visual,
          subtitle: item.subtitle,
        })),
      };
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const created = await res.json();
      if (!res.ok) {
        setOrderError(created?.error || 'Could not place order. Please check your details.');
        setStep('checkout');
        setOrderSubmitting(false);
        return;
      }

      const orderRecord = created as OrderRecord;
      setConfirmedOrder(orderRecord);
      onRecordOrder?.(orderRecord);
      setStep('confirmed');
      setAppliedPromo(null);
      setPromoInput('');
      setPaymentConfirmed(false);
      onClearCart();
    } catch {
      setOrderError('Unable to reach server. Please try again.');
      setStep('checkout');
    } finally {
      setOrderSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setStep('cart');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-[#0B4624] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#E5BC4A]" />
            <div>
              <h2 className="text-base sm:text-lg font-bold leading-tight">
                {step === 'cart' && `Your Herbal Cart (${totalUnits})`}
                {step === 'checkout' && 'Delivery & Payment'}
                {step === 'confirm' && 'Confirm Your Order'}
                {step === 'confirmed' && 'Order Confirmed & Receipt'}
              </h2>
              {step === 'cart' && productSavings + promoDiscount > 0 && (
                <p className="text-[11px] text-[#E5BC4A] font-medium">
                  Total Savings: {formatPKR(productSavings + promoDiscount)}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {step === 'cart' && items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-[11px] font-semibold text-white/80 hover:text-white underline px-1.5 py-1 cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Close cart"
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Free Delivery Progress */}
        {step !== 'confirmed' && (
          <div className="px-5 py-3 bg-[#F6EFE0] border-b border-[#E5DAC2]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#163F28] mb-1.5">
              <Truck className="w-4 h-4 shrink-0 text-[#0B4624]" />
              {remainingForFree === 0 && afterDiscountSubtotal > 0 ? (
                <span className="font-semibold text-[#0B5229]">
                  Free Cash-on-Delivery unlocked across Pakistan!
                </span>
              ) : (
                <span>
                  Add <strong className="tabular-nums">{formatPKR(remainingForFree)}</strong> more to unlock{' '}
                  <strong>Free Delivery</strong>
                </span>
              )}
            </div>
            <div className="w-full h-1.5 bg-[#E0D4B9] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0B4624] transition-all duration-300"
                style={{
                  width: `${Math.min(100, (afterDiscountSubtotal / freeDeliveryThreshold) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="py-2 space-y-4">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#E5F2E8] text-[#0B4624] flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-[#15241B]">
                  Order #{confirmedOrder.orderRef} Confirmed
                </h3>
                <p className="text-xs text-[#4A5A50] leading-relaxed">
                  JazakAllah Khair, <strong>{confirmedOrder.customerName}</strong>. Below is your live order location &amp; official receipt.
                </p>
              </div>

              <OrderTrackingPipeline order={confirmedOrder} compact />

              <OfficialOrderReceiptCard order={confirmedOrder} compact />

              <div className="flex gap-2.5">
                {onGoToOrders && (
                  <button
                    type="button"
                    onClick={() => {
                      resetAndClose();
                      onGoToOrders();
                    }}
                    className="flex-1 py-3 rounded-lg border border-[#0B4624] text-[#0B4624] text-xs sm:text-sm font-semibold hover:bg-[#EDF5EF] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Package className="w-4 h-4" />
                    Track Order Live
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="flex-1 py-3 rounded-lg bg-[#0B4624] text-white text-xs sm:text-sm font-semibold hover:bg-[#125A31] transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#F3EFE4] flex items-center justify-center text-[#0B4624]">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div>
                <p className="font-bold text-[#15241B]">Your herbal cart is empty</p>
                <p className="text-xs sm:text-sm text-[#5B6B60] mt-1">
                  Add pure Unani formulations, raw Jari Bootiyan, or build a 3-item basket to save 30%.
                </p>
              </div>

              {quickAddSuggestions.length > 0 && (
                <div className="pt-4 text-left space-y-2.5 border-t border-[#ECE9DF]">
                  <div className="text-xs font-bold text-[#14271C]">Popular Remedies to Start</div>
                  {quickAddSuggestions.map((sug) => (
                    <div
                      key={sug.id}
                      className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl border border-[#E6E8E2] bg-[#FAF9F5]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-white border border-[#EAE8E0] overflow-hidden shrink-0">
                          <ProductVisual visual={sug.visual} customImage={sug.customImage} label={sug.name} className="w-full h-full" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#15241B] truncate">{sug.name}</div>
                          <div className="text-[11px] font-semibold text-[#0B4624] tabular-nums">
                            {formatPKR(sug.price)}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAddProduct(sug, 1)}
                        className="px-3 py-1.5 rounded-md bg-[#0B4624] hover:bg-[#125A31] text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={resetAndClose}
                className="w-full py-2.5 rounded-lg border border-[#C9D2C8] text-[#15241B] text-xs font-semibold hover:bg-[#F7F6F2] transition-colors cursor-pointer"
              >
                Continue Browsing Store
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {/* Cart Items */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-3 rounded-xl border border-[#E4E7E1] bg-[#FCFBF8]"
                  >
                    <div className="w-16 h-16 rounded-lg bg-white border border-[#ECEAE2] shrink-0 flex items-center justify-center p-1">
                      <ProductVisual visual={item.visual} customImage={item.customImage} label={item.name} className="w-full h-full" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs sm:text-sm font-bold text-[#15241B] leading-snug line-clamp-1">
                          {item.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="p-0.5 text-[#9B5151] hover:text-[#B92B1D] cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-[#617066] truncate">
                        {item.subtitle ? `${item.subtitle} · ` : ''}
                        {formatPKR(item.price)} each
                      </p>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`Decrease ${item.name} quantity`}
                            className="w-7 h-7 rounded-md border border-[#D4DBD3] bg-white flex items-center justify-center hover:bg-[#EDF2EC] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`Increase ${item.name} quantity`}
                            className="w-7 h-7 rounded-md border border-[#D4DBD3] bg-white flex items-center justify-center hover:bg-[#EDF2EC] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right tabular-nums">
                          <span className="text-sm font-bold text-[#0B4624]">
                            {formatPKR(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Pair / Reach Free Delivery Upsells */}
              {quickAddSuggestions.length > 0 && (
                <div className="p-3 rounded-xl bg-[#FAF8F4] border border-[#E8E2D3] space-y-2">
                  <div className="text-[11px] font-bold text-[#14271C] flex items-center justify-between">
                    <span>
                      {remainingForFree > 0
                        ? 'Add an item for Free Delivery'
                        : 'Frequently Paired With Your Order'}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {quickAddSuggestions.slice(0, 2).map((sug) => (
                      <div
                        key={sug.id}
                        className="flex items-center justify-between gap-2 bg-white p-2 rounded-lg border border-[#EAE7DF]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-9 h-9 rounded bg-[#F7F7F5] overflow-hidden shrink-0">
                            <ProductVisual visual={sug.visual} customImage={sug.customImage} label={sug.name} className="w-full h-full" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-[#15241B] truncate">
                              {sug.name}
                            </div>
                            <div className="text-[11px] font-semibold text-[#0B4624] tabular-nums">
                              {formatPKR(sug.price)}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onAddProduct(sug, 1)}
                          className="px-2.5 py-1 rounded bg-[#0B4624] hover:bg-[#125A31] text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Promo Code Box */}
              <div className="p-3 rounded-xl border border-[#E4E7E1] bg-white space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#15241B] flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#B68B3C]" />
                    Promo Code
                  </span>
                  {!appliedPromo && (
                    <button
                      type="button"
                      onClick={() => handleApplyPromo('HIKMAT10')}
                      className="text-[11px] font-bold text-[#0B4624] bg-[#E8F3EB] px-2 py-0.5 rounded hover:bg-[#D5EAD9] cursor-pointer"
                    >
                      Tap for HIKMAT10 (10% Off)
                    </button>
                  )}
                </div>
                {appliedPromo ? (
                  <div className="flex items-center justify-between bg-[#EDF6EF] border border-[#C6E0CB] px-3 py-2 rounded-lg text-xs">
                    <span className="font-bold text-[#0B5229]">
                      {appliedPromo} applied (-{formatPKR(promoDiscount)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setPromoInput('');
                        setPromoError(null);
                      }}
                      className="text-[11px] text-[#9B3B2E] font-semibold hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value);
                        setPromoError(null);
                      }}
                      placeholder="Enter code (e.g. HIKMAT10)"
                      className="flex-1 px-3 py-1.5 text-xs rounded-md border border-[#D4DBD3] focus:outline-none focus:border-[#0B4624]"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyPromo()}
                      className="px-3.5 py-1.5 rounded-md bg-[#113A24] hover:bg-[#195234] text-white text-xs font-semibold cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {promoError && <p className="text-[11px] text-[#C93B2B]">{promoError}</p>}
              </div>

              {/* Quick WhatsApp Order Summary Box */}
              <div className="p-3.5 rounded-xl bg-[#EEF6F0] border border-[#CBE0D0] space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#143D26]">
                  <span className="flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4 text-[#16B753]" />
                    Order via WhatsApp
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyWhatsApp}
                    className="inline-flex items-center gap-1 text-[#0B4624] underline cursor-pointer"
                  >
                    {copiedWa ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedWa ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p className="text-[11px] text-[#3E5245] whitespace-pre-line leading-relaxed">
                  {whatsappSummaryText}
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 rounded-md bg-[#16B753] hover:bg-[#129A45] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Send Order on WhatsApp
                </a>
              </div>
            </div>
          ) : step === 'confirm' ? (
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E5DEC9] space-y-1">
                <div className="font-bold text-[#14271C]">Verify Customer &amp; Delivery Address</div>
                <div className="text-[#3C4B41]">
                  <strong>{customerName}</strong> &middot; {phone}
                </div>
                <div className="text-[#4E5E53]">
                  {address}, {city}
                </div>
                <div className="text-[#0B4624] font-semibold">
                  ETA: {getCityDeliveryEstimate(city)}
                </div>
              </div>

              <div className="rounded-xl border border-[#E4E7E1] overflow-hidden">
                <div className="px-3.5 py-2 bg-[#F5F8F5] border-b border-[#E4E7E1] font-bold text-[#14271C] flex justify-between">
                  <span>Ordered Items ({totalUnits} units)</span>
                  <span>Line Total</span>
                </div>
                <div className="divide-y divide-[#F0EFE9] px-3.5">
                  {items.map((item) => (
                    <div key={item.id} className="py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-[#15241B] truncate">{item.name}</div>
                        <div className="text-[11px] text-[#617066]">
                          Qty: {item.quantity} &times; {formatPKR(item.price)}
                        </div>
                      </div>
                      <div className="font-bold text-[#0B4624] tabular-nums shrink-0">
                        {formatPKR(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className={`p-3 rounded-xl border font-semibold ${
                  paymentMethod === 'card' || paymentConfirmed
                    ? 'bg-[#EAF6ED] border-[#C5E2CC] text-[#0B4E26]'
                    : 'bg-[#FEF7E6] border-[#F0DCA7] text-[#7A5106]'
                }`}
              >
                Payment: {getPaymentMethodLabel(paymentMethod)} &mdash;{' '}
                {paymentMethod === 'card' || paymentConfirmed
                  ? `PAID (${formatPKR(total)})`
                  : paymentMethod === 'cod'
                    ? `NOT PAID YET (Pay ${formatPKR(total)} Cash on Delivery)`
                    : `Pending Payment (${formatPKR(total)})`}
              </div>

              {orderError && (
                <div className="p-3 rounded-lg bg-[#FDF0EE] border border-[#F2C6BE] text-xs font-semibold text-[#B92B1D]">
                  {orderError}
                </div>
              )}
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleReviewOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#2A3B30] mb-1">Full Name</label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Muhammad Tariq"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] focus:outline-none focus:border-[#0B4624]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2A3B30] mb-1">
                  Phone / WhatsApp Number
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] focus:outline-none focus:border-[#0B4624]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2A3B30] mb-1">City</label>
                <input
                  required
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lahore, Karachi, Islamabad..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] focus:outline-none focus:border-[#0B4624]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2A3B30] mb-1">
                  Complete Street Address
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House #, Street, Sector / Mohalla"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] focus:outline-none focus:border-[#0B4624]"
                />
              </div>
              <div>
                <span className="block text-xs font-semibold text-[#2A3B30] mb-2">Payment Method</span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'cod' as const, label: 'Cash on Delivery' },
                    { id: 'wallet' as const, label: 'JazzCash / EasyPaisa' },
                    { id: 'bank' as const, label: 'Bank Transfer' },
                    { id: 'card' as const, label: 'VISA / Mastercard' },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`py-2 px-2.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        paymentMethod === pm.id
                          ? 'border-[#0B4624] bg-[#EBF3ED] text-[#143D26]'
                          : 'border-[#D4DBD3] text-[#4E5E53]'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
                {(paymentMethod === 'wallet' || paymentMethod === 'bank') && (
                  <label className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-[#14271C] bg-[#FAF8F4] border border-[#E5DEC9] rounded-lg p-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={paymentConfirmed}
                      onChange={(e) => setPaymentConfirmed(e.target.checked)}
                      className="w-4 h-4 accent-[#0B4624] rounded cursor-pointer"
                    />
                    <span>I have already sent the payment</span>
                  </label>
                )}
              </div>
              {orderError && (
                <div className="p-3 rounded-lg bg-[#FDF0EE] border border-[#F2C6BE] text-xs font-semibold text-[#B92B1D]">
                  {orderError}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="p-5 border-t border-[#E4E7E1] bg-[#FAF8F4] space-y-3">
            <div className="space-y-1 text-xs sm:text-sm">
              <div className="flex justify-between text-[#526257]">
                <span>Subtotal ({totalUnits} items)</span>
                <span className="tabular-nums font-medium">{formatPKR(subtotal)}</span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-[#0B6633] font-semibold">
                  <span>Promo ({appliedPromo})</span>
                  <span className="tabular-nums">-{formatPKR(promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#526257]">
                <span>Delivery</span>
                <span className="tabular-nums font-semibold">
                  {deliveryFee === 0 ? (
                    <span className="text-[#0B6633]">FREE</span>
                  ) : (
                    formatPKR(deliveryFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#0B4624] pt-1.5 border-t border-[#E2DFD5]">
                <span>Total</span>
                <span className="tabular-nums">{formatPKR(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <div className="space-y-2">
                {onGoToCheckout && (
                  <button
                    type="button"
                    onClick={() => {
                      resetAndClose();
                      onGoToCheckout();
                    }}
                    className="w-full py-3 rounded-lg bg-[#0B4624] hover:bg-[#125A31] text-white text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>Proceed to Full Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    onGoToCheckout
                      ? 'border border-[#C9D2C8] bg-white text-[#15241B] hover:bg-[#F3EFE4]'
                      : 'bg-[#0B4624] hover:bg-[#125A31] text-white py-3 text-sm'
                  }`}
                >
                  <span>Express Drawer COD Checkout</span>
                </button>
              </div>
            ) : step === 'confirm' ? (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={orderSubmitting}
                  onClick={() => setStep('checkout')}
                  className="px-4 py-3 rounded-lg border border-[#C9D2C8] text-xs sm:text-sm font-semibold text-[#15241B] hover:bg-white cursor-pointer"
                >
                  Edit Details
                </button>
                <button
                  type="button"
                  disabled={orderSubmitting}
                  onClick={handleConfirmPlaceOrder}
                  className="flex-1 py-3 rounded-lg bg-[#0B4624] hover:bg-[#125A31] disabled:opacity-60 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {orderSubmitting ? 'Placing Order...' : `Confirm & Place Order · ${formatPKR(total)}`}
                </button>
              </div>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 rounded-lg border border-[#C9D2C8] text-sm font-semibold text-[#15241B] hover:bg-white cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 py-3 rounded-lg bg-[#0B4624] hover:bg-[#125A31] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Review &amp; Confirm &middot; {formatPKR(total)}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- CUSTOM BASKET BUILDER MODAL ---------------- */
interface BasketBuilderModalProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
  initialPreset: CustomBasketPreset | null;
  onAddCustomBasket: (name: string, price: number, items: Product[]) => void;
}

export function BasketBuilderModal({
  open,
  onClose,
  products,
  initialPreset,
  onAddCustomBasket,
}: BasketBuilderModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialPreset?.defaultProductIds || ['qurs-bawaseer-khas', 'organic-ispaghul-husk', 'jawarish-jalinoos']
  );

  React.useEffect(() => {
    if (initialPreset) {
      setSelectedIds(initialPreset.defaultProductIds);
    }
  }, [initialPreset]);

  if (!open) return null;

  const selectableProducts = products.filter((p) => p.section !== 'bundle');
  const selectedProducts = selectableProducts.filter((p) => selectedIds.includes(p.id));
  const rawTotal = selectedProducts.reduce((sum, p) => sum + p.price, 0);
  const qualifiesForDiscount = selectedProducts.length >= 3;
  const discountedTotal = qualifiesForDiscount ? Math.round(rawTotal * 0.7) : rawTotal;
  const savings = rawTotal - discountedTotal;

  const toggleProduct = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    if (selectedProducts.length === 0) return;
    const basketTitle = initialPreset
      ? `${initialPreset.name.split('(')[0].trim()} (${selectedProducts.length} Items)`
      : `Custom Remedy Basket (${selectedProducts.length} Items)`;
    onAddCustomBasket(basketTitle, discountedTotal, selectedProducts);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]" role="dialog" aria-modal="true" aria-label="Build Your Custom Herbal Basket">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-[#113A24] text-white flex items-center justify-between">
          <div>
            <h2 className="font-serif-display text-xl font-bold">
              Build Your Custom Herbal Basket
            </h2>
            <p className="text-xs text-[#CFE2D3]">
              Pick any 3 or more pure Unani remedies and save an instant 30%
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close basket builder"
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {selectableProducts.map((product) => {
            const isSelected = selectedIds.includes(product.id);
            return (
              <button
                key={product.id}
                type="button"
                onClick={() => toggleProduct(product.id)}
                className={`text-left p-3.5 rounded-xl border transition-all flex items-center gap-3 cursor-pointer ${
                  isSelected
                    ? 'border-[#164229] bg-[#EDF5EF] ring-1 ring-[#164229]'
                    : 'border-[#E2E6E0] bg-white hover:border-[#B6C5B8]'
                }`}
              >
                <div className="w-14 h-14 rounded-lg bg-[#F5EFE2] shrink-0 p-1 flex items-center justify-center">
                  <ProductVisual visual={product.visual} customImage={product.customImage} label={product.name} className="w-full h-full" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-[#15241B] line-clamp-2">{product.name}</div>
                  <div className="text-xs text-[#617066] mt-0.5">{product.packSize}</div>
                  <div className="text-sm font-bold text-[#143D26] mt-1 tabular-nums">
                    {formatPKR(product.price)}
                  </div>
                </div>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                    isSelected ? 'bg-[#164229] text-white' : 'bg-[#EEF1EC] text-[#617066]'
                  }`}
                >
                  {isSelected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                </div>
              </button>
            );
          })}
        </div>

        <div className="px-6 py-4 bg-[#F5EFE2] border-t border-[#E3D8C0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm">
            <div className="font-semibold text-[#15241B]">
              {selectedProducts.length} items selected{' '}
              {qualifiesForDiscount ? (
                <span className="text-[#164229] font-bold">· 30% Basket Discount Applied!</span>
              ) : (
                <span className="text-[#8B5A2B]">
                  · Pick {3 - selectedProducts.length} more to unlock 30% off
                </span>
              )}
            </div>
            <div className="flex items-center gap-2.5 mt-0.5 tabular-nums">
              <span className="text-lg font-bold text-[#143D26]">{formatPKR(discountedTotal)}</span>
              {qualifiesForDiscount && (
                <>
                  <span className="text-xs line-through text-[#78847B]">{formatPKR(rawTotal)}</span>
                  <span className="text-xs font-semibold text-[#164229]">You save {formatPKR(savings)}</span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={selectedProducts.length === 0}
            onClick={handleConfirm}
            className="px-6 py-3 rounded-lg bg-[#113A24] hover:bg-[#195234] disabled:opacity-40 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            Add Basket to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- PRODUCT DETAIL MODAL ---------------- */
interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, qty: number) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (product: Product) => void;
  onOpenFullPage?: (product: Product) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToCart,
  isWishlisted = false,
  onToggleWishlist,
  onOpenFullPage,
}: ProductModalProps) {
  const [qty, setQty] = useState(1);

  React.useEffect(() => {
    setQty(1);
  }, [product?.id]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-[#F5EFE2] p-8 flex flex-col items-center justify-center relative">
            {product.discountPercent && (
              <span className="absolute top-4 left-4 px-2.5 py-1 rounded bg-[#C84B31] text-white text-xs font-bold">
                -{product.discountPercent}% OFF
              </span>
            )}
            {onToggleWishlist && (
              <button
                type="button"
                onClick={() => onToggleWishlist(product)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className="absolute top-4 right-4 p-2 rounded-full bg-white shadow-xs hover:scale-105 transition-transform cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWishlisted ? 'fill-[#C94A33] text-[#C94A33]' : 'text-[#4F5F54]'
                  }`}
                />
              </button>
            )}
            <ProductVisual visual={product.visual} customImage={product.customImage} label={product.name} className="w-48 h-48" />
            <div className="mt-3 text-xs font-medium text-[#5A665C]">
              {product.categoryLabel} · {product.packSize}
            </div>
          </div>

          <div className="p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-serif-display text-xl font-bold text-[#15241B] leading-snug">
                  {product.name}
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close product details"
                  className="p-1 rounded-lg text-[#5D6D62] hover:bg-[#F3EFE4] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-[#5B6B60] mt-1">{product.subtitle}</p>

              <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
                <span className="text-2xl font-bold text-[#143D26]">{formatPKR(product.price)}</span>
                {product.originalPrice && (
                  <span className="text-sm line-through text-[#838F86]">
                    PKR {product.originalPrice.toLocaleString('en-PK')}
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm text-[#38473D] leading-relaxed">{product.benefits}</p>

              <div className="mt-4 space-y-2 text-xs">
                <div>
                  <span className="font-semibold text-[#143D26]">Key Jari Bootiyan:</span>{' '}
                  <span className="text-[#4F5F54]">{product.ingredients.join(' · ')}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#143D26]">Hakeem Dosage:</span>{' '}
                  <span className="text-[#4F5F54]">{product.dosage}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6E9E3] space-y-2.5">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#D4DBD3] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-[#15241B] hover:bg-[#F3EFE4] cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-sm font-semibold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="px-3 py-2 text-[#15241B] hover:bg-[#F3EFE4] cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, qty);
                    onClose();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-[#0B4624] hover:bg-[#125A31] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Add to Cart · {formatPKR(product.price * qty)}
                </button>
              </div>
              {onOpenFullPage && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFullPage(product);
                  }}
                  className="w-full py-2 text-xs font-semibold text-[#0B4624] hover:underline inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>View Full Details, Reviews &amp; Course Packs</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- FREE HAKEEM CONSULT MODAL ---------------- */
interface HakeemConsultModalProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
  onAddToCart: (product: Product, qty?: number) => void;
}

export function HakeemConsultModal({
  open,
  onClose,
  products,
  onAddToCart,
}: HakeemConsultModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [concern, setConcern] = useState('piles-gut');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const recommended = products.filter((p) => p.category === concern).slice(0, 2);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, concern, notes }),
      });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]" role="dialog" aria-modal="true" aria-label="Free Hakeem Consultation">
      <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-[#113A24] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Stethoscope className="w-5 h-5 text-[#D4AF5A]" />
            <div>
              <h2 className="font-serif-display text-lg font-bold">24H Free Hakeem Consultation</h2>
              <p className="text-xs text-[#CFE2D3]">Personalized Unani Tibb advice &amp; formulation guide</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer" aria-label="Close consultation">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#2A3B30] mb-1">Your Name</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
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
                <label className="block text-xs font-semibold text-[#2A3B30] mb-1">Primary Health Concern</label>
                <select
                  value={concern}
                  onChange={(e) => setConcern(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] bg-white focus:outline-none focus:border-[#164229]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2A3B30] mb-1">Symptoms &amp; Duration</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share brief symptoms, age, or digestive habits so our Hakeem can guide accurately..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] focus:outline-none focus:border-[#164229]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#113A24] hover:bg-[#195234] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Request Free Hakeem Guidance
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#EDF5EF] border border-[#CBE0D0] flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-[#164229] shrink-0 mt-0.5" />
                <div className="text-sm text-[#1F3426]">
                  <p className="font-bold">Consultation Logged for {name}</p>
                  <p className="text-xs mt-1 text-[#425949]">
                    Senior Hakeem will message you on <strong>{phone}</strong> within 2 hours. Meanwhile, here are our classical Unani recommendations for your selected concern:
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {recommended.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#E2E6E0]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-lg bg-[#F5EFE2] p-1 shrink-0">
                        <ProductVisual visual={item.visual} customImage={item.customImage} label={item.name} className="w-full h-full" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#15241B] truncate">{item.name}</div>
                        <div className="text-xs text-[#617066] truncate">{item.dosage}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAddToCart(item, 1)}
                      className="px-3 py-2 rounded-lg bg-[#113A24] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#195234]"
                    >
                      Add · {formatPKR(item.price)}
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  onClose();
                }}
                className="w-full py-2.5 rounded-lg border border-[#CED6CE] text-sm font-semibold text-[#15241B] hover:bg-[#F7F6F2] cursor-pointer"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- BLOG / HIKMAT JOURNAL MODAL ---------------- */
interface BlogModalProps {
  open: boolean;
  onClose: () => void;
  articles: BlogArticle[];
  products: Product[];
  onAddToCart: (product: Product, qty?: number) => void;
}

export function BlogModal({
  open,
  onClose,
  articles,
  products,
  onAddToCart,
}: BlogModalProps) {
  const [selectedId, setSelectedId] = useState(articles[0]?.id || '');

  if (!open) return null;

  const activeArticle = articles.find((a) => a.id === selectedId) || articles[0];
  const linkedProduct = products.find((p) => p.id === activeArticle.recommendedProductId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[1px]" role="dialog" aria-modal="true" aria-label="Karar Matab Hikmat Journal">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-[#113A24] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#D4AF5A]" />
            <h2 className="font-serif-display text-lg font-bold">Unani Hikmat Journal</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer" aria-label="Close journal">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 bg-[#F5EFE2] border-b border-[#E3D8C0] flex items-center gap-2 overflow-x-auto">
          {articles.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => setSelectedId(art.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                art.id === activeArticle.id
                  ? 'bg-[#113A24] text-white'
                  : 'bg-white text-[#293B2F] hover:bg-[#EBF1EB]'
              }`}
            >
              {art.category}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="text-xs text-[#66766B]">
            {activeArticle.category} &middot; {activeArticle.readTime}
          </div>
          <h3 className="font-serif-display text-2xl font-bold text-[#15241B] leading-snug">
            {activeArticle.title}
          </h3>
          <div className="space-y-3 text-sm text-[#39483E] leading-relaxed">
            {activeArticle.body.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          {linkedProduct && (
            <div className="mt-6 p-4 rounded-xl bg-[#F5EFE2] border border-[#E2D6BA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-lg bg-white p-1 shrink-0">
                  <ProductVisual visual={linkedProduct.visual} customImage={linkedProduct.customImage} label={linkedProduct.name} className="w-full h-full" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#7A5424]">Recommended Formulation</div>
                  <div className="text-sm font-bold text-[#15241B]">{linkedProduct.name}</div>
                  <div className="text-xs text-[#546359] tabular-nums">{formatPKR(linkedProduct.price)}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAddToCart(linkedProduct, 1);
                  onClose();
                }}
                className="px-4 py-2.5 rounded-lg bg-[#113A24] text-white text-xs font-semibold hover:bg-[#195234] whitespace-nowrap cursor-pointer"
              >
                Add Remedy to Cart
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
