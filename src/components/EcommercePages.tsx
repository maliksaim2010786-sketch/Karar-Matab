import React, { useState } from 'react';
import {
  ChevronRight,
  CheckCircle2,
  Truck,
  ShieldCheck,
  Tag,
  ArrowLeft,
  Package,
  Heart,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Smartphone,
  Building2,
  Banknote,
  Search,
  RotateCcw,
  Star,
  Clock,
} from 'lucide-react';
import {
  OrderRecord,
  PAKISTAN_CITIES,
  Product,
  formatPKR,
  getCityDeliveryEstimate,
} from '../data/catalog';
import { ProductVisual } from './ApothecaryArt';
import { AddToCartControl, CartItem } from './Modals';
import { PageRoute } from './Header';

interface BreadcrumbProps {
  items: { label: string; onClick?: () => void }[];
}

function StoreBreadcrumb({ items }: BreadcrumbProps) {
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

/* ---------------- 1. FULL E-COMMERCE CHECKOUT PAGE ---------------- */
interface CheckoutPageProps {
  items: CartItem[];
  freeDeliveryThreshold?: number;
  standardDeliveryFee?: number;
  expressDeliveryFee?: number;
  whatsappPhone?: string;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onRecordOrder: (order: OrderRecord) => void;
  onNavigate: (page: PageRoute) => void;
}

export function CheckoutPage({
  items,
  freeDeliveryThreshold = 2000,
  standardDeliveryFee = 200,
  expressDeliveryFee = 350,
  whatsappPhone = '0300-1234567',
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onRecordOrder,
  onNavigate,
}: CheckoutPageProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Lahore');
  const [postalCode, setPostalCode] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'wallet' | 'bank' | 'card'>('cod');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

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
      : appliedPromo === 'WELCOME15'
        ? Math.round(subtotal * 0.15)
        : appliedPromo === 'KARAR200' && subtotal >= 1500
          ? 200
          : 0;

  const afterDiscount = Math.max(0, subtotal - promoDiscount);
  const standardFee = afterDiscount >= freeDeliveryThreshold || afterDiscount === 0 ? 0 : standardDeliveryFee;
  const deliveryFee = deliveryMethod === 'express' ? expressDeliveryFee : standardFee;
  const total = afterDiscount + deliveryFee;
  const etaText =
    deliveryMethod === 'express'
      ? 'Next working day (Priority Express)'
      : getCityDeliveryEstimate(city);

  const handleApplyPromo = (codeToUse?: string) => {
    const code = (codeToUse ?? promoInput).trim().toUpperCase();
    if (!code) return;
    if (code === 'HIKMAT10' || code === 'WELCOME15') {
      setAppliedPromo(code);
      setPromoInput(code);
      setPromoError(null);
    } else if (code === 'KARAR200') {
      if (subtotal < 1500) {
        setPromoError('KARAR200 requires a minimum subtotal of Rs. 1,500.');
      } else {
        setAppliedPromo('KARAR200');
        setPromoInput('KARAR200');
        setPromoError(null);
      }
    } else {
      setPromoError('Invalid promo code. Try HIKMAT10 (10% off) or WELCOME15 (15% off).');
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setSubmitError(null);
    setSubmittingOrder(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          city: city.trim(),
          postalCode: postalCode.trim() || undefined,
          address: address.trim(),
          deliveryMethod,
          paymentMethod,
          notes: notes.trim() || undefined,
          discountAmount: promoDiscount,
          items: items.map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            visual: item.visual,
            subtitle: item.subtitle,
          })),
        }),
      });
      const created = await res.json();
      if (!res.ok) {
        setSubmitError(created?.error || 'Could not place order. Please verify your details.');
        setSubmittingOrder(false);
        return;
      }

      onRecordOrder(created as OrderRecord);
      setConfirmedOrder(created as OrderRecord);
      onClearCart();
    } catch {
      setSubmitError('Unable to reach server. Please try again.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="bg-[#FAF8F4] min-h-[75vh]">
        <StoreBreadcrumb
          items={[
            { label: 'Home', onClick: () => onNavigate('home') },
            { label: 'Checkout' },
            { label: `Order #${confirmedOrder.orderRef}` },
          ]}
        />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="bg-white rounded-2xl border border-[#DCE4DC] p-6 sm:p-8 shadow-xs space-y-6">
            <div className="text-center space-y-2.5">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#E5F2E8] text-[#0B4624] flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#0B6633]">
                Order Confirmed &middot; Preparing Shipment
              </div>
              <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#14271C]">
                Thank You, {confirmedOrder.customerName}!
              </h1>
              <p className="text-sm text-[#546459]">
                Order reference <strong className="text-[#14271C]">#{confirmedOrder.orderRef}</strong>{' '}
                has been logged for dispatch to <strong>{confirmedOrder.city}</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#FAF8F4] border border-[#E6DFCE] rounded-xl p-4">
              <div>
                <div className="text-[#637267]">Estimated Arrival</div>
                <div className="font-bold text-[#14271C] mt-0.5">{confirmedOrder.estimatedDelivery}</div>
              </div>
              <div>
                <div className="text-[#637267]">Payment Method</div>
                <div className="font-bold text-[#14271C] mt-0.5">
                  {confirmedOrder.paymentMethod === 'cod' && 'Cash on Delivery'}
                  {confirmedOrder.paymentMethod === 'wallet' && 'JazzCash / EasyPaisa'}
                  {confirmedOrder.paymentMethod === 'bank' && 'Bank Transfer (IBAN)'}
                  {confirmedOrder.paymentMethod === 'card' && 'Debit / Credit Card'}
                </div>
              </div>
              <div>
                <div className="text-[#637267]">Contact Number</div>
                <div className="font-bold text-[#14271C] mt-0.5">{confirmedOrder.phone}</div>
              </div>
            </div>

            <div className="border border-[#E4E7E0] rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-[#F5F8F5] border-b border-[#E4E7E0] text-xs font-bold text-[#14271C]">
                Itemized Receipt
              </div>
              <div className="divide-y divide-[#F0EFE9] px-4">
                {confirmedOrder.items.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-lg bg-[#FAF8F4] border border-[#ECEAE2] shrink-0 overflow-hidden">
                        <ProductVisual visual={item.visual} label={item.name} className="w-full h-full" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-[#15241B] truncate">{item.name}</div>
                        <div className="text-xs text-[#617066]">Qty: {item.quantity}</div>
                      </div>
                    </div>
                    <div className="font-bold text-[#143D26] tabular-nums shrink-0">
                      {formatPKR(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-[#FAF8F4] px-4 py-3 border-t border-[#E4E7E0] space-y-1.5 text-xs sm:text-sm">
                <div className="flex justify-between text-[#55645A]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPKR(confirmedOrder.subtotal)}</span>
                </div>
                {confirmedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-[#0B6633] font-semibold">
                    <span>Promo Discount</span>
                    <span className="tabular-nums">-{formatPKR(confirmedOrder.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#55645A]">
                  <span>Shipping</span>
                  <span className="tabular-nums">
                    {confirmedOrder.deliveryFee === 0 ? 'FREE' : formatPKR(confirmedOrder.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#0B4624] pt-2 border-t border-[#E4DFD3]">
                  <span>Total Payable</span>
                  <span className="tabular-nums">{formatPKR(confirmedOrder.total)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className="flex-1 py-3 px-5 rounded-lg bg-[#0B4624] hover:bg-[#125A31] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Package className="w-4 h-4" />
                Track This Order
              </button>
              <button
                type="button"
                onClick={() => onNavigate('remedies')}
                className="flex-1 py-3 px-5 rounded-lg border border-[#C9D2C8] hover:bg-[#FAF8F4] text-[#15241B] text-sm font-semibold cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F4] min-h-[75vh]">
      <StoreBreadcrumb
        items={[
          { label: 'Home', onClick: () => onNavigate('home') },
          { label: 'Remedies', onClick: () => onNavigate('remedies') },
          { label: 'Secure Checkout' },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#14271C]">
              Checkout &amp; Delivery Details
            </h1>
            <p className="text-xs sm:text-sm text-[#546459] mt-0.5">
              Fast nationwide dispatch from Karar Matab Dispensary with Cash on Delivery &amp; digital payments.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('remedies')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B4624] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Add More Remedies
          </button>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E4E7E0] p-10 text-center space-y-4 max-w-xl mx-auto">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#F3EFE4] flex items-center justify-center text-[#0B4624]">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-bold text-[#15241B]">Your cart is empty</h2>
            <p className="text-sm text-[#5E6D62]">
              Add Unani formulations, raw Jari Bootiyan, or a 3-item custom basket before checking out.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('remedies')}
              className="px-6 py-2.5 rounded-lg bg-[#0B4624] hover:bg-[#125A31] text-white text-sm font-semibold cursor-pointer"
            >
              Browse Herbal Remedies
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Left Column: Customer, Shipping & Payment Form */}
            <form
              id="full-checkout-form"
              onSubmit={handleSubmitOrder}
              className="lg:col-span-7 space-y-6"
            >
              {/* Contact Details */}
              <div className="bg-white rounded-2xl border border-[#E4E7E0] p-5 sm:p-6 space-y-4">
                <h2 className="text-base font-bold text-[#14271C] pb-2 border-b border-[#EFECE4]">
                  1. Contact Information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#2A3B30] mb-1">
                      Full Name *
                    </label>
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
                      Mobile / WhatsApp Number *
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
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2A3B30] mb-1">
                    Email Address (Optional, for digital receipt)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] focus:outline-none focus:border-[#0B4624]"
                  />
                </div>
              </div>

              {/* Shipping Address & Delivery Speed */}
              <div className="bg-white rounded-2xl border border-[#E4E7E0] p-5 sm:p-6 space-y-4">
                <h2 className="text-base font-bold text-[#14271C] pb-2 border-b border-[#EFECE4]">
                  2. Shipping Address &amp; Delivery Speed
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#2A3B30] mb-1">
                      City *
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] bg-white focus:outline-none focus:border-[#0B4624]"
                    >
                      {PAKISTAN_CITIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name} ({c.etaDays})
                        </option>
                      ))}
                      <option value="Other City">Other City in Pakistan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2A3B30] mb-1">
                      Postal Code (Optional)
                    </label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="e.g. 54000"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] focus:outline-none focus:border-[#0B4624]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2A3B30] mb-1">
                    Complete House / Street Address *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House #, Street, Sector / Mohalla, Nearby Landmark"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DBD3] focus:outline-none focus:border-[#0B4624]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('standard')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      deliveryMethod === 'standard'
                        ? 'border-[#0B4624] bg-[#EDF5EF] ring-1 ring-[#0B4624]'
                        : 'border-[#DCE2DA] hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-[#14271C]">
                      <span>Standard Delivery</span>
                      <span className="text-[#0B6633]">
                        {standardFee === 0 ? 'FREE' : formatPKR(standardFee)}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5B6B60] mt-1">
                      {getCityDeliveryEstimate(city)}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('express')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      deliveryMethod === 'express'
                        ? 'border-[#0B4624] bg-[#EDF5EF] ring-1 ring-[#0B4624]'
                        : 'border-[#DCE2DA] hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-[#14271C]">
                      <span>Priority Express</span>
                      <span>{formatPKR(expressDeliveryFee)}</span>
                    </div>
                    <div className="text-[11px] text-[#5B6B60] mt-1">
                      Next working day dispatch
                    </div>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2A3B30] mb-1">
                    Hakeem / Rider Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Discreet packaging requested / Call before arrival"
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#D4DBD3] focus:outline-none focus:border-[#0B4624]"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-2xl border border-[#E4E7E0] p-5 sm:p-6 space-y-4">
                <h2 className="text-base font-bold text-[#14271C] pb-2 border-b border-[#EFECE4]">
                  3. Payment Method
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      id: 'cod' as const,
                      label: 'Cash on Delivery (COD)',
                      sub: 'Pay rider at your doorstep',
                      icon: Banknote,
                    },
                    {
                      id: 'wallet' as const,
                      label: 'JazzCash / EasyPaisa',
                      sub: 'Instant mobile wallet',
                      icon: Smartphone,
                    },
                    {
                      id: 'bank' as const,
                      label: 'Bank Transfer (IBAN)',
                      sub: 'Direct Meezan / HBL transfer',
                      icon: Building2,
                    },
                    {
                      id: 'card' as const,
                      label: 'VISA / Mastercard',
                      sub: 'Secured card payment',
                      icon: CreditCard,
                    },
                  ].map((pm) => {
                    const Icon = pm.icon;
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0B4624] bg-[#EDF5EF] ring-1 ring-[#0B4624]'
                            : 'border-[#DCE2DA] hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <Icon className="w-5 h-5 text-[#0B4624] shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-bold text-[#14271C]">{pm.label}</div>
                          <div className="text-[11px] text-[#5B6B60]">{pm.sub}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {paymentMethod === 'wallet' && (
                  <div className="p-3 rounded-lg bg-[#FAF8F4] border border-[#E5DEC9] text-xs text-[#3C4B41]">
                    Send payment to Karar Matab Wallet <strong>{whatsappPhone}</strong> (JazzCash / EasyPaisa) after placing your order or share screenshot on WhatsApp.
                  </div>
                )}
                {paymentMethod === 'bank' && (
                  <div className="p-3 rounded-lg bg-[#FAF8F4] border border-[#E5DEC9] text-xs text-[#3C4B41]">
                    Account Title: <strong>Karar Matab Unani Dispensary</strong> &middot; IBAN:{' '}
                    <strong>PK36MEZN0002110104598211</strong>
                  </div>
                )}
              </div>
            </form>

            {/* Right Column: Order Summary */}
            <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE2DA] p-5 sm:p-6 sticky top-32 space-y-5 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-[#EFECE4]">
                <h2 className="text-base font-bold text-[#14271C]">
                  Order Summary ({totalUnits} {totalUnits === 1 ? 'item' : 'items'})
                </h2>
                {productSavings + promoDiscount > 0 && (
                  <span className="text-xs font-bold text-[#0B6633]">
                    Saving {formatPKR(productSavings + promoDiscount)}
                  </span>
                )}
              </div>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-[#ECEAE2] bg-[#FCFBF8]"
                  >
                    <div className="w-12 h-12 rounded-lg bg-white border border-[#ECEAE2] shrink-0 overflow-hidden">
                      <ProductVisual visual={item.visual} label={item.name} className="w-full h-full" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-[#15241B] truncate">{item.name}</div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="inline-flex items-center border border-[#D4DBD3] rounded bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`Decrease ${item.name}`}
                            className="px-1.5 py-0.5 hover:bg-[#F3EFE4] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-[11px] font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`Increase ${item.name}`}
                            className="px-1.5 py-0.5 hover:bg-[#F3EFE4] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#9B5151] hover:text-[#B92B1D] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-xs font-bold text-[#0B4624] tabular-nums shrink-0">
                      {formatPKR(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code */}
              <div className="space-y-2 pt-2 border-t border-[#EFECE4]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#15241B] inline-flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#B68B3C]" />
                    Promo Code
                  </span>
                  {!appliedPromo && (
                    <button
                      type="button"
                      onClick={() => handleApplyPromo('HIKMAT10')}
                      className="text-[11px] font-bold text-[#0B4624] hover:underline cursor-pointer"
                    >
                      Use HIKMAT10 (10% off)
                    </button>
                  )}
                </div>

                {appliedPromo ? (
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#EDF6EF] border border-[#C6E0CB] text-xs">
                    <span className="font-bold text-[#0B5229]">
                      {appliedPromo} applied (-{formatPKR(promoDiscount)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setPromoInput('');
                      }}
                      className="text-[#9B3B2E] font-semibold hover:underline cursor-pointer"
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
                      placeholder="HIKMAT10 / WELCOME15 / KARAR200"
                      className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#D4DBD3] focus:outline-none focus:border-[#0B4624]"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyPromo()}
                      className="px-4 py-2 rounded-lg bg-[#113A24] hover:bg-[#195234] text-white text-xs font-semibold cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                )}
                {promoError && <p className="text-[11px] text-[#C93B2B]">{promoError}</p>}
              </div>

              {/* Totals */}
              <div className="space-y-1.5 text-xs sm:text-sm pt-2 border-t border-[#EFECE4]">
                <div className="flex justify-between text-[#55645A]">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium">{formatPKR(subtotal)}</span>
                </div>
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-[#0B6633] font-semibold">
                    <span>Promo ({appliedPromo})</span>
                    <span className="tabular-nums">-{formatPKR(promoDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#55645A]">
                  <span>Delivery ({deliveryMethod === 'express' ? 'Express' : 'Standard'})</span>
                  <span className="tabular-nums font-semibold">
                    {deliveryFee === 0 ? (
                      <span className="text-[#0B6633]">FREE</span>
                    ) : (
                      formatPKR(deliveryFee)
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-lg font-bold text-[#0B4624] pt-2 border-t border-[#E5DEC9]">
                  <span>Total Payable</span>
                  <span className="tabular-nums">{formatPKR(total)}</span>
                </div>
              </div>

              {submitError && (
                <div className="p-3 rounded-lg bg-[#FDF0EE] border border-[#F2C6BE] text-xs font-semibold text-[#B92B1D]">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                form="full-checkout-form"
                disabled={submittingOrder}
                className="w-full py-3.5 rounded-lg bg-[#0B4624] hover:bg-[#125A31] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer shadow-xs"
              >
                {submittingOrder ? 'Placing Order...' : `Place Order · ${formatPKR(total)}`}
              </button>

              <div className="flex items-center justify-center gap-4 text-[11px] text-[#5B6B60] pt-1">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0B4624]" />
                  100% Pure Unani
                </span>
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#0B4624]" />
                  Discreet Parcel
                </span>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- 2. ORDER HISTORY & TRACKING PAGE ---------------- */
interface OrdersPageProps {
  orders: OrderRecord[];
  products: Product[];
  onSyncOrder?: (order: OrderRecord) => void;
  onReorderItems: (items: { productId: string; quantity: number }[]) => void;
  onNavigate: (page: PageRoute) => void;
}

const ORDER_STEPS: OrderRecord['status'][] = [
  'Order Placed',
  'Hakeem Verified & Packed',
  'Dispatched via Courier',
  'Delivered',
];

export function OrdersPage({
  orders,
  onSyncOrder,
  onReorderItems,
  onNavigate,
}: OrdersPageProps) {
  const [lookupQuery, setLookupQuery] = useState('');
  const [trackRef, setTrackRef] = useState('');
  const [trackPhone, setTrackPhone] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);

  React.useEffect(() => {
    if (orders.length === 0 || !onSyncOrder) return;
    let active = true;
    orders.slice(0, 5).forEach(async (o) => {
      try {
        const res = await fetch(
          `/api/orders/lookup?orderRef=${encodeURIComponent(o.orderRef)}&phone=${encodeURIComponent(o.phone)}`
        );
        if (!res.ok || !active) return;
        const fresh = (await res.json()) as OrderRecord;
        if (fresh.status !== o.status) {
          onSyncOrder(fresh);
        }
      } catch {
        // ignore background sync errors
      }
    });
    return () => {
      active = false;
    };
  }, [orders.length]);

  const handleServerTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    setTrackingLoading(true);
    try {
      const res = await fetch(
        `/api/orders/lookup?orderRef=${encodeURIComponent(trackRef.trim())}&phone=${encodeURIComponent(trackPhone.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setTrackError(data?.error || 'Order not found.');
        return;
      }
      onSyncOrder?.(data as OrderRecord);
      setLookupQuery((data as OrderRecord).orderRef);
    } catch {
      setTrackError('Could not connect to server.');
    } finally {
      setTrackingLoading(false);
    }
  };

  const normalized = lookupQuery.trim().toLowerCase();
  const visibleOrders = normalized
    ? orders.filter(
        (o) =>
          o.orderRef.toLowerCase().includes(normalized) ||
          o.phone.toLowerCase().includes(normalized) ||
          o.customerName.toLowerCase().includes(normalized)
      )
    : orders;

  return (
    <div className="bg-[#FAF8F4] min-h-[75vh]">
      <StoreBreadcrumb
        items={[
          { label: 'Home', onClick: () => onNavigate('home') },
          { label: 'My Orders & Tracking' },
        ]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#14271C]">
              My Orders &amp; Shipment Tracking
            </h1>
            <p className="text-xs sm:text-sm text-[#546459] mt-1">
              Track parcel status, inspect receipts, or reorder your monthly Unani refills in one tap.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#6B7A6F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              placeholder="Search Order # (e.g. KM-...)"
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-[#CFD8D0] rounded-lg focus:outline-none focus:border-[#0B4624]"
            />
          </div>
        </div>

        {/* Live Server Order Lookup */}
        <form
          onSubmit={handleServerTrack}
          className="bg-white rounded-2xl border border-[#DCE2DA] p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <span className="text-xs font-bold text-[#14271C] whitespace-nowrap">
            Live Order Lookup:
          </span>
          <input
            required
            type="text"
            value={trackRef}
            onChange={(e) => setTrackRef(e.target.value)}
            placeholder="Order Ref (e.g. KM-1040)"
            className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#CFD8D0]"
          />
          <input
            required
            type="tel"
            value={trackPhone}
            onChange={(e) => setTrackPhone(e.target.value)}
            placeholder="Phone (or last 4 digits)"
            className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#CFD8D0]"
          />
          <button
            type="submit"
            disabled={trackingLoading}
            className="px-4 py-2 rounded-lg bg-[#0B4624] hover:bg-[#125A31] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {trackingLoading ? 'Checking...' : 'Check Status'}
          </button>
        </form>
        {trackError && (
          <div className="p-3 rounded-xl bg-[#FDF0EE] border border-[#F2C6BE] text-xs font-semibold text-[#B92B1D]">
            {trackError}
          </div>
        )}

        {visibleOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E4E7E0] p-10 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#F3EFE4] flex items-center justify-center text-[#0B4624]">
              <Package className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-bold text-[#15241B]">
              {orders.length === 0 ? 'No orders placed yet' : `No order matching "${lookupQuery}"`}
            </h2>
            <p className="text-xs sm:text-sm text-[#5E6D62] max-w-md mx-auto">
              {orders.length === 0
                ? 'Once you place an order via Checkout or the Cart Drawer, your tracking reference and receipt will appear here.'
                : 'Check your Order ID or phone number and try again.'}
            </p>
            <button
              type="button"
              onClick={() => (orders.length === 0 ? onNavigate('remedies') : setLookupQuery(''))}
              className="px-5 py-2.5 rounded-lg bg-[#0B4624] hover:bg-[#125A31] text-white text-xs font-semibold cursor-pointer"
            >
              {orders.length === 0 ? 'Shop Herbal Remedies' : 'Show All Orders'}
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {visibleOrders.map((order) => {
              const currentStepIdx = Math.max(0, ORDER_STEPS.indexOf(order.status));
              return (
                <div
                  key={order.orderRef}
                  className="bg-white rounded-2xl border border-[#DCE2DA] overflow-hidden shadow-xs"
                >
                  <div className="px-5 py-4 bg-[#F5F8F5] border-b border-[#E4E7E0] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <div>
                        <span className="text-[#5E6D62]">Order Reference</span>
                        <div className="font-bold text-sm text-[#14271C]">#{order.orderRef}</div>
                      </div>
                      <div>
                        <span className="text-[#5E6D62]">Date</span>
                        <div className="font-semibold text-[#14271C]">{order.createdAt}</div>
                      </div>
                      <div>
                        <span className="text-[#5E6D62]">Destination</span>
                        <div className="font-semibold text-[#14271C]">{order.city}</div>
                      </div>
                      <div>
                        <span className="text-[#5E6D62]">Total</span>
                        <div className="font-bold text-[#0B4624] tabular-nums">
                          {formatPKR(order.total)}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onReorderItems(
                          order.items.map((i) => ({ productId: i.id, quantity: i.quantity }))
                        )
                      }
                      className="px-3.5 py-2 rounded-lg bg-[#0B4624] hover:bg-[#125A31] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reorder All
                    </button>
                  </div>

                  <div className="p-5 space-y-5">
                    {/* 4-Step Tracking Timeline */}
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold text-[#0B4624] mb-3">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          Status: {order.status}
                        </span>
                        <span className="text-[#5E6D62]">ETA: {order.estimatedDelivery}</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {ORDER_STEPS.map((stepName, idx) => {
                          const done = idx <= currentStepIdx;
                          return (
                            <div
                              key={stepName}
                              className={`p-2.5 rounded-lg border text-[11px] font-semibold flex items-center gap-2 ${
                                done
                                  ? 'bg-[#EDF5EF] border-[#BBD9C1] text-[#0B4624]'
                                  : 'bg-[#FAF9F6] border-[#ECE9E0] text-[#7D8A80]'
                              }`}
                            >
                              <span
                                className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center shrink-0 ${
                                  done ? 'bg-[#0B4624] text-white' : 'bg-[#E2E6E0] text-[#66746A]'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              <span className="truncate">{stepName}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Items */}
                    <div className="divide-y divide-[#F0EFE9] border-t border-[#F0EFE9] pt-2">
                      {order.items.map((item) => (
                        <div key={item.id} className="py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-lg bg-[#FAF8F4] border border-[#ECEAE2] overflow-hidden shrink-0">
                              <ProductVisual visual={item.visual} label={item.name} className="w-full h-full" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-[#15241B] truncate">{item.name}</div>
                              <div className="text-xs text-[#617066]">Qty: {item.quantity}</div>
                            </div>
                          </div>
                          <div className="font-bold text-[#143D26] tabular-nums shrink-0">
                            {formatPKR(item.price * item.quantity)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- 3. WISHLIST / SAVED REMEDIES PAGE ---------------- */
interface WishlistPageProps {
  products: Product[];
  wishlistIds: string[];
  cartItems: CartItem[];
  onToggleWishlist: (product: Product) => void;
  onAddToCart: (product: Product, qty?: number) => void;
  onUpdateCartQty: (id: string, delta: number) => void;
  onOpenCart: () => void;
  onOpenProduct: (product: Product) => void;
  onNavigate: (page: PageRoute) => void;
}

export function WishlistPage({
  products,
  wishlistIds,
  cartItems,
  onToggleWishlist,
  onAddToCart,
  onUpdateCartQty,
  onOpenCart,
  onOpenProduct,
  onNavigate,
}: WishlistPageProps) {
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="bg-[#FAF8F4] min-h-[75vh]">
      <StoreBreadcrumb
        items={[
          { label: 'Home', onClick: () => onNavigate('home') },
          { label: 'Saved Wishlist' },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E3DFD5]">
          <div>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#14271C]">
              Saved Herbal Wishlist ({savedProducts.length})
            </h1>
            <p className="text-xs sm:text-sm text-[#546459] mt-1">
              Keep your preferred Unani remedies handy and move them to your cart anytime.
            </p>
          </div>
          {savedProducts.length > 0 && (
            <button
              type="button"
              onClick={() => {
                savedProducts.forEach((p) => onAddToCart(p, 1));
                onOpenCart();
              }}
              className="px-5 py-2.5 rounded-lg bg-[#0B4624] hover:bg-[#125A31] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Add All Saved to Cart
            </button>
          )}
        </div>

        {savedProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E4E7E0] p-12 text-center space-y-3 mt-6">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#FDF0EE] text-[#C94A33] flex items-center justify-center">
              <Heart className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-bold text-[#15241B]">Your wishlist is empty</h2>
            <p className="text-xs sm:text-sm text-[#5E6D62] max-w-md mx-auto">
              Tap the heart icon on any herbal remedy or Jari Booti pack to save it here for quick reordering.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('remedies')}
              className="px-6 py-2.5 rounded-lg bg-[#0B4624] hover:bg-[#125A31] text-white text-xs font-semibold cursor-pointer"
            >
              Explore All Remedies
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 mt-6">
            {savedProducts.map((product) => (
              <div
                key={product.id}
                className="rounded-2xl border border-[#E4E7E0] bg-white p-4 flex flex-col justify-between relative hover:shadow-md transition-all"
              >
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product)}
                  aria-label={`Remove ${product.name} from wishlist`}
                  className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white border border-[#EAEAE5] shadow-2xs hover:bg-[#FDF0EE] cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-[#C94A33] text-[#C94A33]" />
                </button>
                <div>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="w-full h-44 rounded-xl bg-white overflow-hidden flex items-center justify-center cursor-pointer"
                  >
                    <ProductVisual visual={product.visual} customImage={product.customImage} label={product.name} className="w-full h-full" />
                  </button>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#5F6F64]">
                    <span>{product.categoryLabel}</span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-[#15241B]">
                      <Star className="w-3 h-3 fill-[#E6B83A] text-[#E6B83A]" />
                      {product.rating.toFixed(1)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="mt-1 text-left text-sm font-bold text-[#15241B] leading-snug hover:text-[#0B4624] cursor-pointer"
                  >
                    {product.name}
                  </button>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F0EFE9]">
                  <div className="flex items-baseline gap-2 tabular-nums mb-3">
                    <span className="text-base font-bold text-[#143D26]">{formatPKR(product.price)}</span>
                    {product.originalPrice && (
                      <span className="text-xs line-through text-[#89948C]">
                        PKR {product.originalPrice.toLocaleString('en-PK')}
                      </span>
                    )}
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
