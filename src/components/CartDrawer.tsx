import { useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, QrCode, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../data/seedData';
import { Order, PaymentMethod } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderComplete: (order: Order) => void;
}

export function CartDrawer({ isOpen, onClose, onOrderComplete }: CartDrawerProps) {
  const { state, cart, currentCustomer, updateCartQty, removeFromCart, placeOrder } = useStore();
  const [customerName, setCustomerName] = useState(currentCustomer?.name || 'Raghavendra Rao');
  const [businessName, setBusinessName] = useState(
    currentCustomer?.businessName || 'Annapoorna Mart & Bakery'
  );
  const [phone, setPhone] = useState(currentCustomer?.phone || '+91 98405 33190');
  const [address, setAddress] = useState(
    currentCustomer?.address || '45 Race Course Road, Coimbatore 641018'
  );
  const [needsInstallation, setNeedsInstallation] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('online_upi');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (currentCustomer) {
      setCustomerName(currentCustomer.name);
      setBusinessName(currentCustomer.businessName);
      setPhone(currentCustomer.phone);
      setAddress(currentCustomer.address);
    }
  }, [currentCustomer, isOpen]);

  if (!isOpen) return null;

  const detailedItems = cart
    .map((ci) => {
      const product = state.products.find((p) => p.id === ci.productId);
      return product ? { ...ci, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = detailedItems.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );
  const hasPrinter = detailedItems.some((item) => item.product.isInstallationEligible);
  const installFee = hasPrinter && needsInstallation ? 499 : 0;
  const total = subtotal + installFee;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError('Please enter your name, phone number, and delivery address.');
      return;
    }
    setFormError('');
    const order = placeOrder({
      customerName,
      businessName,
      phone,
      address,
      needsInstallation: hasPrinter && needsInstallation,
      paymentMethod,
    });
    if (order) {
      onOrderComplete(order);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[2px]">
      <div className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Your Order Cart</h2>
            <p className="text-xs text-slate-500">
              {detailedItems.length} line item{detailedItems.length === 1 ? '' : 's'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {detailedItems.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-medium text-slate-700">Your cart is empty.</p>
              <p className="mt-1 text-xs text-slate-500">
                Add a thermal printer, barcode roll, or paper pack to place a demo order.
              </p>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-6">
              {/* Items */}
              <div className="divide-y divide-slate-200 border-b border-slate-200">
                {detailedItems.map(({ product, qty }) => (
                  <div key={product.id} className="flex items-center justify-between gap-4 py-3.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                        {product.sku} · {formatINR(product.price)} each
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center rounded-lg border border-slate-300 bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, qty - 1)}
                          aria-label={`Decrease quantity for ${product.name}`}
                          className="p-1.5 text-slate-600 hover:text-slate-900"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, qty + 1)}
                          aria-label={`Increase quantity for ${product.name}`}
                          className="p-1.5 text-slate-600 hover:text-slate-900"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Installation Option */}
              {hasPrinter && (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <input
                    type="checkbox"
                    checked={needsInstallation}
                    onChange={(e) => setNeedsInstallation(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-brand"
                  />
                  <div className="text-xs leading-relaxed">
                    <div className="font-semibold text-slate-900">
                      Request On-Site Engineer Installation (+{formatINR(499)})
                    </div>
                    <p className="mt-0.5 text-slate-600">
                      Store dispatches a field engineer to configure USB/LAN drivers, load label rolls, and verify completion with your 4-digit OTP.
                    </p>
                  </div>
                </label>
              )}

              {/* Payment Mode */}
              <div>
                <span className="block text-xs font-semibold text-slate-800">
                  Payment Method
                </span>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('online_upi')}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      paymentMethod === 'online_upi'
                        ? 'border-brand bg-brand-soft text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-semibold">Online UPI / Card</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      Pre-paid instant confirmation
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash_on_delivery')}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      paymentMethod === 'cash_on_delivery'
                        ? 'border-brand bg-brand-soft text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-semibold">Cash &amp; Carry / COD</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      Pay engineer on delivery/visit
                    </div>
                  </button>
                </div>

                {paymentMethod === 'online_upi' && (
                  <div className="mt-3 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                    <QrCode className="h-8 w-8 shrink-0 text-brand" strokeWidth={1.5} />
                    <div>
                      <div className="font-semibold text-slate-900">
                        UPI ID: <span className="font-mono">deenstore@okicici</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Demo checkout marks online payment as settled immediately.
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Delivery Details */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Contact Name
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-brand focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Store / Business Name
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-brand focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Delivery &amp; Installation Address
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-brand focus:outline-none"
                  />
                </div>
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-700">{formError}</p>
              )}
            </form>
          )}
        </div>

        {detailedItems.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Hardware &amp; Consumables Subtotal</span>
                <span className="font-mono tabular-nums text-slate-900">
                  {formatINR(subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Engineer Installation</span>
                <span className="font-mono tabular-nums text-slate-900">
                  {installFee > 0 ? formatINR(installFee) : 'Not selected'}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-semibold text-slate-900">
                <span>Total Payable</span>
                <span className="font-mono tabular-nums">{formatINR(total)}</span>
              </div>
            </div>
            <button
              type="submit"
              form="checkout-form"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              <CheckCircle2 className="h-4 w-4" />
              Confirm Order ({formatINR(total)})
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
