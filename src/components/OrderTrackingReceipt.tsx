import React from 'react';
import { Download, FileText, MapPin, Printer, Truck } from 'lucide-react';
import {
  OrderRecord,
  formatPKR,
  getDefaultTrackingLocation,
  getOrderPaymentStatus,
  getPaymentMethodLabel,
} from '../data/catalog';
import { ProductVisual } from './ApothecaryArt';

export const ORDER_STEPS: OrderRecord['status'][] = [
  'Order Placed',
  'Hakeem Verified & Packed',
  'Dispatched via Courier',
  'Delivered',
];

export function downloadOrderReceipt(order: OrderRecord) {
  const paymentStatus = getOrderPaymentStatus(order);
  const paymentLabel = getPaymentMethodLabel(order.paymentMethod);
  const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const location =
    order.trackingLocation || getDefaultTrackingLocation(order.status, order.city);

  const lines = [
    '====================================================',
    '           KARAR MATAB UNANI DISPENSARY             ',
    '               OFFICIAL ORDER RECEIPT               ',
    '====================================================',
    `Order Reference : #${order.orderRef}`,
    `Order Date      : ${order.createdAt}`,
    `Order Status    : ${order.status}`,
    `Current Location: ${location}`,
    `Estimated ETA   : ${order.estimatedDelivery}`,
    '----------------------------------------------------',
    'CUSTOMER & DELIVERY DETAILS',
    `Name            : ${order.customerName}`,
    `Phone           : ${order.phone}`,
    ...(order.email ? [`Email           : ${order.email}`] : []),
    `City            : ${order.city}${order.postalCode ? ` (${order.postalCode})` : ''}`,
    `Address         : ${order.address}`,
    `Delivery Speed  : ${order.deliveryMethod === 'express' ? 'Priority Express' : 'Standard Delivery'}`,
    ...(order.notes ? [`Special Note    : ${order.notes}`] : []),
    '----------------------------------------------------',
    `ORDERED ITEMS (${order.items.length} products, ${totalUnits} total units)`,
    ...order.items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name}${item.subtitle ? ` (${item.subtitle})` : ''}\n   Qty: ${item.quantity} x ${formatPKR(item.price)} = ${formatPKR(item.price * item.quantity)}`
    ),
    '----------------------------------------------------',
    'PAYMENT SUMMARY',
    `Subtotal        : ${formatPKR(order.subtotal)}`,
    ...(order.discountAmount > 0
      ? [`Promo Discount  : -${formatPKR(order.discountAmount)}`]
      : []),
    `Delivery Fee    : ${order.deliveryFee === 0 ? 'FREE' : formatPKR(order.deliveryFee)}`,
    `Grand Total     : ${formatPKR(order.total)}`,
    `Payment Method  : ${paymentLabel}`,
    `Payment Status  : ${
      paymentStatus === 'Paid'
        ? `PAID (${formatPKR(order.total)} received)`
        : order.paymentMethod === 'cod'
          ? `NOT PAID YET — Pay ${formatPKR(order.total)} Cash on Delivery`
          : `NOT PAID YET / PENDING VERIFICATION (${formatPKR(order.total)})`
    }`,
    '====================================================',
    '   Thank you for trusting pure Unani herbal care.   ',
    '====================================================',
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Karar-Matab-Receipt-${order.orderRef}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function OrderTrackingPipeline({
  order,
  compact = false,
}: {
  order: OrderRecord;
  compact?: boolean;
}) {
  const currentStepIdx = Math.max(0, ORDER_STEPS.indexOf(order.status));
  const currentLocation =
    order.trackingLocation || getDefaultTrackingLocation(order.status, order.city);
  const progressPercent = Math.max(12, Math.round(((currentStepIdx + 0.5) / ORDER_STEPS.length) * 100));
  const updatedLabel = order.trackingUpdatedAt
    ? new Date(order.trackingUpdatedAt).toLocaleString('en-PK', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : order.createdAt;

  return (
    <div className="rounded-xl border border-[#DCE5DC] bg-[#F7FAF7] p-4 sm:p-5 space-y-4 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center gap-2 font-bold text-[#0B4624]">
          <span className="relative flex h-3 w-3">
            {order.status !== 'Delivered' && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#16B753] opacity-75" />
            )}
            <span className="relative inline-flex rounded-full h-3 w-3 bg-[#0B4624]" />
          </span>
          <span className="text-sm font-serif-display font-bold">Live Status: {order.status}</span>
        </div>
        <span className="text-xs font-semibold text-[#4B5D51] bg-white px-2.5 py-1 rounded-md border border-[#D5E0D6]">
          ETA: {order.estimatedDelivery}
        </span>
      </div>

      {/* Animated Delivery Van / Truck Path Tracker */}
      <div className="relative pt-2 pb-1">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#5A6C60] mb-2 px-1">
          <span>Dispensary (Lahore)</span>
          <span>In Transit</span>
          <span>Delivered to {order.city}</span>
        </div>
        <div className="relative w-full h-3 rounded-full bg-[#E2EAE3] overflow-visible">
          <div
            className="absolute top-0 left-0 h-full rounded-full bg-gradient-to-r from-[#0B4624] via-[#168A47] to-[#22C55E] transition-all duration-700"
            style={{ width: `${progressPercent}%` }}
          />
          {/* Moving Delivery Van Icon */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-700 z-10"
            style={{ left: `${Math.min(96, Math.max(8, progressPercent))}%` }}
          >
            <div className="relative group">
              <div className="w-8 h-8 rounded-full bg-[#0B4624] text-[#E5BC4A] border-2 border-white shadow-md flex items-center justify-center animate-bounce">
                <Truck className="w-4 h-4" />
              </div>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-0.5 rounded bg-[#112D1C] text-white text-[10px] font-bold whitespace-nowrap shadow-sm pointer-events-none">
                {order.status}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Current Hub / Location Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl bg-white border border-[#DCE5DC] px-3.5 py-2.5 text-xs shadow-2xs">
        <div className="flex items-start sm:items-center gap-2.5 text-[#14271C]">
          <div className="w-7 h-7 rounded-lg bg-[#EBF4EE] text-[#0B4624] flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#637267]">
              Current Parcel Checkpoint
            </div>
            <div className="font-bold text-[#0B4624]">{currentLocation}</div>
          </div>
        </div>
        <span className="text-[11px] text-[#6A796E] shrink-0 sm:text-right">
          Last Checkpoint Update: {updatedLabel}
        </span>
      </div>

      {/* 4-Step Stages Grid */}
      <div className={`grid gap-2 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
        {ORDER_STEPS.map((stepName, idx) => {
          const done = idx <= currentStepIdx;
          const active = idx === currentStepIdx;
          return (
            <div
              key={stepName}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
                active
                  ? 'bg-[#E5F3E9] border-[#0B4624] text-[#0B4624] shadow-2xs ring-1 ring-[#0B4624]/20'
                  : done
                    ? 'bg-[#EDF5EF] border-[#BBD9C1] text-[#174A2B]'
                    : 'bg-[#FAF9F6] border-[#ECE9E0] text-[#7D8A80]'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center shrink-0 font-bold ${
                  done ? 'bg-[#0B4624] text-white' : 'bg-[#E2E6E0] text-[#66746A]'
                }`}
              >
                {done && idx < currentStepIdx ? '✓' : idx + 1}
              </span>
              <span className="leading-tight truncate">{stepName}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function OfficialOrderReceiptCard({
  order,
  compact = false,
}: {
  order: OrderRecord;
  compact?: boolean;
}) {
  const paymentStatus = getOrderPaymentStatus(order);
  const paymentLabel = getPaymentMethodLabel(order.paymentMethod);
  const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const isPaid = paymentStatus === 'Paid';

  return (
    <div className="border border-[#D8E0D6] rounded-xl overflow-hidden bg-white">
      {/* Receipt Header */}
      <div className="px-4 py-3 bg-[#F5F8F5] border-b border-[#DCE4DC] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#0B4624]" />
          <div>
            <div className="text-xs font-bold text-[#14271C]">
              Official Order Receipt &middot; #{order.orderRef}
            </div>
            <div className="text-[11px] text-[#5B6B60]">
              Issued {order.createdAt} &middot; {order.items.length}{' '}
              {order.items.length === 1 ? 'product' : 'products'} ({totalUnits}{' '}
              {totalUnits === 1 ? 'unit' : 'units'})
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => downloadOrderReceipt(order)}
            className="px-2.5 py-1.5 rounded-md border border-[#C6D3C7] bg-white hover:bg-[#EDF5EF] text-[11px] font-semibold text-[#0B4624] inline-flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Receipt</span>
          </button>
          {!compact && (
            <button
              type="button"
              onClick={() => window.print()}
              className="px-2.5 py-1.5 rounded-md border border-[#C6D3C7] bg-white hover:bg-[#EDF5EF] text-[11px] font-semibold text-[#15241B] inline-flex items-center gap-1 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          )}
        </div>
      </div>

      {/* Payment Paid vs Pending Status Strip */}
      <div
        className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 text-xs ${
          isPaid
            ? 'bg-[#EAF6ED] border-[#C5E2CC] text-[#0B4E26]'
            : 'bg-[#FEF7E6] border-[#F0DCA7] text-[#7A5106]'
        }`}
      >
        <div className="flex items-center gap-2 font-bold">
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${
              isPaid ? 'bg-[#0B4624] text-white' : 'bg-[#B87A14] text-white'
            }`}
          >
            {isPaid ? 'Payment Paid' : 'Not Paid Yet'}
          </span>
          <span>
            {isPaid
              ? `Paid in full (${formatPKR(order.total)}) via ${paymentLabel}`
              : order.paymentMethod === 'cod'
                ? `Cash on Delivery — Pay ${formatPKR(order.total)} when parcel arrives`
                : `Payment Pending (${formatPKR(order.total)}) via ${paymentLabel}`}
          </span>
        </div>
        <span className="text-[11px] font-semibold">{paymentLabel}</span>
      </div>

      {/* Customer & Delivery Details */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 px-4 py-3 bg-[#FCFBF8] border-b border-[#ECEAE2] text-xs">
        <div>
          <div className="text-[11px] text-[#637267]">Customer</div>
          <div className="font-bold text-[#14271C]">{order.customerName}</div>
          <div className="text-[11px] text-[#4E5E53]">{order.phone}</div>
        </div>
        <div className="sm:col-span-2">
          <div className="text-[11px] text-[#637267]">Delivery Address</div>
          <div className="font-semibold text-[#14271C]">
            {order.address}, {order.city}
            {order.postalCode ? ` (${order.postalCode})` : ''}
          </div>
          <div className="text-[11px] text-[#4E5E53]">
            {order.deliveryMethod === 'express' ? 'Priority Express' : 'Standard Delivery'} &middot;{' '}
            {order.estimatedDelivery}
          </div>
        </div>
      </div>

      {/* Ordered Products & Quantities */}
      <div className="divide-y divide-[#F0EFE9] px-4">
        {order.items.map((item, idx) => (
          <div
            key={`${item.id}-${idx}`}
            className="py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              {!compact && (
                <div className="w-10 h-10 rounded-lg bg-[#FAF8F4] border border-[#ECEAE2] shrink-0 overflow-hidden">
                  <ProductVisual visual={item.visual} label={item.name} className="w-full h-full" />
                </div>
              )}
              <div className="min-w-0">
                <div className="font-bold text-[#15241B] truncate">{item.name}</div>
                <div className="text-[11px] text-[#617066] tabular-nums">
                  Qty: <strong>{item.quantity}</strong> &times; {formatPKR(item.price)}
                  {item.subtitle ? ` · ${item.subtitle}` : ''}
                </div>
              </div>
            </div>
            <div className="font-bold text-[#143D26] tabular-nums shrink-0">
              {formatPKR(item.price * item.quantity)}
            </div>
          </div>
        ))}
      </div>

      {/* Totals Breakdown */}
      <div className="bg-[#FAF8F4] px-4 py-3 border-t border-[#E4E7E0] space-y-1.5 text-xs sm:text-sm">
        <div className="flex justify-between text-[#55645A]">
          <span>Subtotal ({totalUnits} units)</span>
          <span className="tabular-nums">{formatPKR(order.subtotal)}</span>
        </div>
        {order.discountAmount > 0 && (
          <div className="flex justify-between text-[#0B6633] font-semibold">
            <span>Promo Discount</span>
            <span className="tabular-nums">-{formatPKR(order.discountAmount)}</span>
          </div>
        )}
        <div className="flex justify-between text-[#55645A]">
          <span>Shipping Fee</span>
          <span className="tabular-nums">
            {order.deliveryFee === 0 ? 'FREE' : formatPKR(order.deliveryFee)}
          </span>
        </div>
        <div className="flex justify-between text-base font-bold text-[#0B4624] pt-2 border-t border-[#E4DFD3]">
          <span>{isPaid ? 'Total Paid' : 'Total Payable'}</span>
          <span className="tabular-nums">{formatPKR(order.total)}</span>
        </div>
      </div>
    </div>
  );
}
