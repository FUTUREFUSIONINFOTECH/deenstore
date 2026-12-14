import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Check,
  ChevronRight,
  Home,
  KeyRound,
  LayoutGrid,
  LogOut,
  Minus,
  PackageCheck,
  Plus,
  Printer,
  QrCode,
  ScrollText,
  Search,
  ShoppingBag,
  Tag,
  Trash2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  CATEGORY_LABELS,
  HERO_IMAGE_URL,
  formatINR,
  generateBarcodeBars,
} from '../data/seedData';
import { Order, PaymentMethod, Product, ProductCategory } from '../types';
import { CustomerAuthPanel } from './CustomerAuthPanel';
import { ProductVisual } from './ProductVisual';

type MobileTab = 'home' | 'category' | 'orders_service' | 'profile';

export function CustomerMobileApp() {
  const {
    state,
    cart,
    currentCustomer,
    logoutCustomer,
    addToCart,
    updateCartQty,
    removeFromCart,
    placeOrder,
    createServiceRequest,
    markNotificationRead,
  } = useStore();

  const [tab, setTab] = useState<MobileTab>('home');
  const [ordersSubTab, setOrdersSubTab] = useState<'tracker' | 'notifications'>('tracker');
  const [category, setCategory] = useState<'all' | ProductCategory>('all');
  const [search, setSearch] = useState('');
  const [cartSheetOpen, setCartSheetOpen] = useState(false);
  const [serviceSheetOpen, setServiceSheetOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Checkout & service profile fields (auto-synced with signed-in customer)
  const [custName, setCustName] = useState(currentCustomer?.name || 'Senthil Nathan');
  const [bizName, setBizName] = useState(
    currentCustomer?.businessName || 'Fresh Brew Roastery & Cafe'
  );
  const [phone, setPhone] = useState(currentCustomer?.phone || '9894011208');
  const [address, setAddress] = useState(
    currentCustomer?.address || '142 Avinashi Road, Peelamedu, Coimbatore 641004'
  );
  const [needsInstall, setNeedsInstall] = useState(true);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('online_upi');

  // Service booking state
  const [srvDevice, setSrvDevice] = useState('Deen TP-80 Pro POS Receipt Printer');
  const [srvIssue, setSrvIssue] = useState(
    'Paper jam in auto-cutter and faint thermal print'
  );
  const [srvPay, setSrvPay] = useState<'online_upi' | 'cash_on_visit'>('cash_on_visit');

  useEffect(() => {
    if (currentCustomer) {
      setCustName(currentCustomer.name);
      setBizName(currentCustomer.businessName);
      setPhone(currentCustomer.phone);
      setAddress(currentCustomer.address);
    }
  }, [currentCustomer]);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const activeOtpTask = state.serviceTasks.find(
    (t) => t.otp && t.status !== 'completed'
  );

  const filteredProducts = useMemo(() => {
    return state.products.filter((p) => {
      const catMatch = category === 'all' || p.category === category;
      const q = search.trim().toLowerCase();
      const qMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.specs.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [state.products, category, search]);

  const detailedCart = cart
    .map((ci) => {
      const product = state.products.find((p) => p.id === ci.productId);
      return product ? { ...ci, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = detailedCart.reduce((s, item) => s + item.product.price * item.qty, 0);
  const hasPrinter = detailedCart.some((i) => i.product.isInstallationEligible);
  const installFee = hasPrinter && needsInstall ? 499 : 0;
  const total = subtotal + installFee;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim() || !phone.trim() || !address.trim()) return;
    const ord = placeOrder({
      customerName: custName,
      businessName: bizName,
      phone,
      address,
      needsInstallation: hasPrinter && needsInstall,
      paymentMethod: payMethod,
    });
    if (ord) {
      setLastPlacedOrder(ord);
      setCartSheetOpen(false);
      setOrdersSubTab('tracker');
      setTab('orders_service');
      showToast(`Order ${ord.id} confirmed!`);
    }
  };

  const handleBookService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim() || !phone.trim() || !srvIssue.trim()) return;
    const task = createServiceRequest({
      customerName: custName,
      businessName: bizName,
      phone,
      address,
      deviceModel: srvDevice,
      issueSummary: srvIssue,
      paymentMethod: srvPay,
    });
    setSrvIssue('');
    setServiceSheetOpen(false);
    setOrdersSubTab('tracker');
    setTab('orders_service');
    showToast(`Ticket ${task.id} sent to Store`);
  };

  return (
    <div className="relative flex h-full flex-col bg-slate-100 text-slate-900">
      {/* Native Android Top App Bar */}
      <header className="flex items-center justify-between bg-header-tint px-4 py-3 text-white shrink-0">
        <div className="min-w-0">
          <div className="font-display text-[15px] font-bold tracking-tight leading-tight">
            Deen Store
          </div>
          <div className="truncate text-[11px] text-white/75">
            {currentCustomer
              ? `${currentCustomer.businessName}`
              : 'Thermal POS & Field Service'}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setOrdersSubTab('notifications');
              setTab('orders_service');
            }}
            aria-label="Store notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand px-1 font-mono text-[9px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setCartSheetOpen(true)}
            aria-label="Open cart"
            className="relative flex h-10 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-bold text-slate-900 shadow-sm transition-transform active:scale-95"
          >
            <ShoppingBag className="h-4 w-4 text-brand" />
            <span className="font-mono tabular-nums">{cartCount}</span>
          </button>
        </div>
      </header>

      {/* Floating Native Snackbar Toast */}
      {toast && (
        <div className="mx-3 mt-2.5 flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-white shadow-md shrink-0">
          <Check className="h-4 w-4 text-emerald-400 shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {/* Main Scrollable App Viewport */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-4">
        {/* HOME TAB */}
        {tab === 'home' && (
          <>
            {/* Quick Search Bar */}
            <button
              type="button"
              onClick={() => setTab('category')}
              className="flex h-11 w-full items-center gap-2.5 rounded-2xl bg-white px-4 text-left text-xs text-slate-400 shadow-sm ring-1 ring-slate-200/70"
            >
              <Search className="h-4 w-4 text-slate-400 shrink-0" />
              <span>Search thermal printers, labels, paper rolls...</span>
            </button>

            {/* Full-Bleed Hero Banner with Scrim */}
            <div className="relative h-44 overflow-hidden rounded-2xl bg-slate-900 shadow-sm">
              <img
                src={HERO_IMAGE_URL}
                alt="Deen Store thermal hardware"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <div className="text-[10px] font-medium text-white/80">
                  Sales · On-Site Setup · Service
                </div>
                <h2 className="mt-0.5 font-display text-base font-bold leading-snug">
                  POS printers &amp; consumables delivered fast
                </h2>
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTab('category')}
                    className="rounded-xl bg-brand px-3.5 py-2 text-[11px] font-semibold text-white shadow-sm"
                  >
                    Shop Catalog
                  </button>
                  <button
                    type="button"
                    onClick={() => setServiceSheetOpen(true)}
                    className="rounded-xl bg-white/15 px-3 py-2 text-[11px] font-semibold text-white backdrop-blur-sm"
                  >
                    Book Service
                  </button>
                </div>
              </div>
            </div>

            {/* Active Visit OTP Banner */}
            {activeOtpTask && (
              <button
                type="button"
                onClick={() => {
                  setOrdersSubTab('tracker');
                  setTab('orders_service');
                }}
                className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white p-3.5 text-left shadow-sm ring-1 ring-brand-soft"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand shrink-0">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900">
                      Engineer Assigned · {activeOtpTask.assignedEngineerName}
                    </div>
                    <div className="truncate text-[11px] text-slate-500">
                      {activeOtpTask.id} · {activeOtpTask.deviceModel}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-slate-900 px-2.5 py-1.5 text-center shrink-0">
                  <div className="text-[8px] font-medium text-slate-300">OTP</div>
                  <div className="font-mono text-xs font-bold tracking-widest text-white">
                    {activeOtpTask.otp}
                  </div>
                </div>
              </button>
            )}

            {/* Category Quick-Access Row */}
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900">Shop by Category</h3>
                <button
                  type="button"
                  onClick={() => {
                    setCategory('all');
                    setTab('category');
                  }}
                  className="text-[11px] font-semibold text-brand"
                >
                  See All
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    ['thermal_printer', 'Printers', Printer],
                    ['barcode_label', 'Labels', Tag],
                    ['paper_roll', 'Paper Rolls', ScrollText],
                  ] as const
                ).map(([catId, label, Icon]) => {
                  const count = state.products.filter((p) => p.category === catId).length;
                  return (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => {
                        setCategory(catId);
                        setTab('category');
                      }}
                      className="flex flex-col items-center gap-1.5 rounded-2xl bg-white p-3 text-center shadow-sm ring-1 ring-slate-200/70 transition-transform active:scale-95"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-[11px] font-semibold text-slate-900">
                        {label}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                        {count} items
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Popular Hardware & Consumables */}
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900">Popular in Store</h3>
                {!currentCustomer && (
                  <button
                    type="button"
                    onClick={() => setTab('profile')}
                    className="text-[11px] font-semibold text-brand"
                  >
                    Sign In
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {state.products.slice(0, 4).map((prod) => (
                  <div
                    key={prod.id}
                    className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70"
                  >
                    <button
                      type="button"
                      onClick={() => setDetailProduct(prod)}
                      className="text-left"
                    >
                      <ProductVisual product={prod} className="aspect-[4/3] w-full" />
                      <div className="px-2.5 pt-2">
                        <div className="line-clamp-2 text-[11px] font-semibold leading-snug text-slate-900">
                          {prod.name}
                        </div>
                      </div>
                    </button>
                    <div className="mt-auto flex items-center justify-between gap-1 px-2.5 pb-2.5 pt-2">
                      <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                        {formatINR(prod.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(prod.id, 1);
                          showToast(`Added ${prod.sku}`);
                        }}
                        className="flex h-8 items-center justify-center rounded-lg bg-slate-900 px-2.5 text-[11px] font-semibold text-white active:scale-95"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* SHOP / CATEGORY TAB */}
        {tab === 'category' && (
          <>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search model, SKU, or specs..."
                className="h-11 w-full rounded-2xl bg-white pl-10 pr-3.5 text-xs text-slate-900 shadow-sm ring-1 ring-slate-200/80 focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {(Object.keys(CATEGORY_LABELS) as ('all' | ProductCategory)[]).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`h-9 rounded-full px-3.5 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      category === cat
                        ? 'bg-brand text-white shadow-sm'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200/80'
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                )
              )}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
                <p className="text-xs font-medium text-slate-700">
                  No products match your filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCategory('all');
                    setSearch('');
                  }}
                  className="mt-2.5 rounded-xl bg-brand-soft px-4 py-2 text-xs font-semibold text-brand"
                >
                  Reset Catalog Filters
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="overflow-hidden rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200/70 space-y-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => setDetailProduct(prod)}
                      className="flex w-full gap-3 text-left"
                    >
                      <ProductVisual
                        product={prod}
                        className="h-22 w-24 shrink-0 rounded-xl"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[10px] font-medium text-slate-500">
                          {CATEGORY_LABELS[prod.category]} ·{' '}
                          <span className="font-mono">{prod.sku}</span>
                        </div>
                        <div className="mt-0.5 text-[13px] font-bold leading-snug text-slate-900">
                          {prod.name}
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500 line-clamp-2">
                          {prod.description}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[10px]">
                      <span className="truncate font-mono text-slate-500 pr-2">
                        {prod.specs}
                      </span>
                      <span
                        className={`font-semibold shrink-0 ${
                          prod.stock > 0 ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {prod.stock > 0 ? `${prod.stock} in stock` : 'Out'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <div>
                        <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                          {formatINR(prod.price)}
                        </span>
                        {prod.isInstallationEligible && (
                          <div className="text-[10px] text-slate-500">
                            On-site install available
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={prod.stock === 0}
                        onClick={() => {
                          addToCart(prod.id, 1);
                          showToast(`Added ${prod.sku}`);
                        }}
                        className="h-10 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-hover disabled:bg-slate-300 active:scale-95"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* UNIFIED ORDERS & SERVICES TAB */}
        {tab === 'orders_service' && (
          <div className="space-y-3.5">
            {/* Segmented Control */}
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-200/80 p-1">
              <button
                type="button"
                onClick={() => setOrdersSubTab('tracker')}
                className={`h-9 rounded-xl text-xs font-semibold transition-colors ${
                  ordersSubTab === 'tracker'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Orders &amp; Services
              </button>
              <button
                type="button"
                onClick={() => setOrdersSubTab('notifications')}
                className={`h-9 rounded-xl text-xs font-semibold transition-colors ${
                  ordersSubTab === 'notifications'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Notifications ({unreadCount})
              </button>
            </div>

            {ordersSubTab === 'tracker' ? (
              <>
                {lastPlacedOrder && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-950">
                    <PackageCheck className="mt-0.5 h-4 w-4 text-emerald-700 shrink-0" />
                    <div>
                      <div className="font-bold">
                        Order {lastPlacedOrder.id} Confirmed —{' '}
                        {formatINR(lastPlacedOrder.totalAmount)}
                      </div>
                      <div className="mt-0.5 text-[11px] text-emerald-800">
                        {lastPlacedOrder.needsInstallation
                          ? 'Installation ticket queued at Store Dispatch.'
                          : 'Order queued for store dispatch.'}
                      </div>
                    </div>
                  </div>
                )}

                {/* Prominent Native Action CTA */}
                <button
                  type="button"
                  onClick={() => setServiceSheetOpen(true)}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand px-4 text-xs font-bold text-white shadow-sm active:scale-[0.99]"
                >
                  <Wrench className="h-4 w-4" />
                  Request Printer Service or Repair (₹650)
                </button>

                {/* Placed Orders + Linked Services Together */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-0.5">
                    <h3 className="text-xs font-bold text-slate-900">
                      My Orders &amp; Linked Services ({state.orders.length})
                    </h3>
                    <span className="text-[11px] text-slate-500">Order + OTP</span>
                  </div>

                  {state.orders.map((ord) => {
                    const linkedSrv = state.serviceTasks.find(
                      (t) => t.orderId === ord.id
                    );
                    return (
                      <div
                        key={ord.id}
                        className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-900">
                              <span>{ord.id}</span>
                              <span className="text-slate-300">·</span>
                              <span className="capitalize text-brand">
                                {ord.orderStatus.replace('_', ' ')}
                              </span>
                            </div>
                            <div className="mt-1 text-xs font-semibold text-slate-900">
                              {ord.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-500">
                              Payment: {ord.paymentStatus.replace('_', ' ')}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                              {formatINR(ord.totalAmount)}
                            </div>
                          </div>
                        </div>

                        {linkedSrv && (
                          <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
                            <div className="min-w-0">
                              <div className="font-mono text-[10px] font-semibold text-slate-500">
                                {linkedSrv.id} ·{' '}
                                {linkedSrv.type === 'installation'
                                  ? 'Installation'
                                  : 'Service'}
                              </div>
                              <div className="truncate text-[11px] font-semibold text-slate-800">
                                {linkedSrv.assignedEngineerName
                                  ? `${linkedSrv.assignedEngineerName} (${linkedSrv.assignedEngineerPhone})`
                                  : 'Awaiting Store Engineer'}
                              </div>
                            </div>
                            {linkedSrv.otp && linkedSrv.status !== 'completed' && (
                              <div className="rounded-lg bg-brand-soft px-2.5 py-1 text-right shrink-0">
                                <div className="text-[9px] font-semibold text-brand">
                                  OTP
                                </div>
                                <div className="font-mono text-sm font-bold tracking-widest text-slate-900">
                                  {linkedSrv.otp}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px]">
                          <span className="text-slate-500 truncate pr-2">
                            {ord.businessName}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (ord.items[0]?.name) setSrvDevice(ord.items[0].name);
                              setSrvIssue(`Support / service for Order ${ord.id}`);
                              setServiceSheetOpen(true);
                            }}
                            className="inline-flex items-center gap-1 font-semibold text-brand shrink-0"
                          >
                            Book Repair
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* All Service Visits & OTPs */}
                <div className="space-y-2.5">
                  <h3 className="px-0.5 text-xs font-bold text-slate-900">
                    All Service Visits &amp; Live OTPs
                  </h3>
                  {state.serviceTasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-200/70"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          <div className="font-mono text-[11px] font-semibold text-slate-900">
                            {task.id} ·{' '}
                            <span
                              className={
                                task.status === 'completed'
                                  ? 'text-emerald-700'
                                  : task.status === 'pending_assignment'
                                    ? 'text-amber-700'
                                    : 'text-brand'
                              }
                            >
                              {task.status.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="mt-0.5 text-xs font-bold text-slate-900">
                            {task.deviceModel}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-600 line-clamp-2">
                            {task.issueSummary}
                          </div>
                          <div className="mt-1.5 text-[11px] text-slate-500">
                            {task.assignedEngineerName
                              ? `Engineer: ${task.assignedEngineerName}`
                              : 'Awaiting Store Dispatch'}{' '}
                            ·{' '}
                            <span className="font-mono text-slate-700">
                              {formatINR(task.serviceFee)}
                            </span>
                          </div>
                        </div>
                        {task.otp && task.status !== 'completed' && (
                          <div className="rounded-xl bg-brand-soft px-3 py-1.5 text-right shrink-0">
                            <div className="flex items-center justify-end gap-1 text-[9px] font-semibold text-brand">
                              <KeyRound className="h-3 w-3" />
                              OTP
                            </div>
                            <div className="font-mono text-base font-bold tracking-widest text-slate-900">
                              {task.otp}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70 divide-y divide-slate-100">
                {state.notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="flex w-full items-start justify-between gap-3 p-4 text-left"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900">
                        {n.title}
                        {!n.read && (
                          <span className="ml-1.5 font-semibold text-brand">· New</span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                        {n.message}
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0 tabular-nums">
                      {new Date(n.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE, AUTH & STORE-ISSUED MACHINE BARCODES TAB */}
        {tab === 'profile' && (
          <div className="space-y-3.5">
            {!currentCustomer ? (
              <CustomerAuthPanel
                compact
                onSuccess={() => showToast('Signed in successfully')}
              />
            ) : (
              <>
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft font-display text-base font-bold text-brand shrink-0">
                      {currentCustomer.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-slate-900">
                        {currentCustomer.name}
                      </div>
                      <div className="truncate text-xs text-slate-500">
                        {currentCustomer.businessName}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={logoutCustomer}
                    aria-label="Sign out"
                    className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 shrink-0"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>

                {/* Android Grouped Details List */}
                <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70 divide-y divide-slate-100 text-xs">
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-slate-500">Username</span>
                    <span className="font-mono font-semibold text-slate-900">
                      @{currentCustomer.username}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-slate-500">Email</span>
                    <span className="font-medium text-slate-900">
                      {currentCustomer.email}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-slate-500">Mobile</span>
                    <span className="font-mono font-medium text-slate-900">
                      {currentCustomer.phone}
                    </span>
                  </div>
                  <div className="px-4 py-3">
                    <div className="text-slate-500">Delivery Address</div>
                    <div className="mt-0.5 font-medium text-slate-900">
                      {currentCustomer.address}
                    </div>
                  </div>
                </div>

                {/* Store-Issued Machine Barcodes */}
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">
                      Registered Machine Barcodes (
                      {currentCustomer.registeredMachines.length})
                    </span>
                    <span className="text-[10px] text-slate-500">Store Issued</span>
                  </div>
                  {currentCustomer.registeredMachines.length === 0 ? (
                    <p className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                      No machine barcodes linked yet.
                    </p>
                  ) : (
                    currentCustomer.registeredMachines.map((mch) => {
                      const bars = generateBarcodeBars(mch.serialBarcode);
                      const maxW =
                        bars.length > 0
                          ? bars[bars.length - 1].x + bars[bars.length - 1].width
                          : 120;
                      return (
                        <div
                          key={mch.id}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-3"
                        >
                          <div className="truncate text-xs font-semibold text-slate-900">
                            {mch.modelName}
                          </div>
                          {mch.orderId && (
                            <div className="font-mono text-[10px] text-slate-500">
                              Order: {mch.orderId}
                            </div>
                          )}
                          <div className="mt-2 rounded-lg bg-white p-2.5 border border-slate-200">
                            <svg
                              viewBox={`0 0 ${Math.max(120, maxW)} 48`}
                              className="h-11 w-full"
                            >
                              {bars.map((b, idx) => (
                                <rect
                                  key={idx}
                                  x={b.x}
                                  y="2"
                                  width={b.width}
                                  height="30"
                                  fill="#0F172A"
                                />
                              ))}
                              <text
                                x={Math.max(120, maxW) / 2}
                                y="44"
                                textAnchor="middle"
                                fontFamily="monospace"
                                fontSize="9"
                                fontWeight="600"
                                fill="#0F172A"
                              >
                                {mch.serialBarcode}
                              </text>
                            </svg>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Material 3 Bottom Navigation Bar */}
      <nav className="grid grid-cols-4 border-t border-slate-200 bg-white px-2 py-1.5 shrink-0">
        {(
          [
            ['home', 'Home', Home],
            ['category', 'Shop', LayoutGrid],
            ['orders_service', 'Orders', Wrench],
            ['profile', 'Profile', User],
          ] as const
        ).map(([id, label, Icon]) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className="flex min-h-[48px] flex-col items-center justify-center gap-1"
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                  active ? 'bg-brand-soft text-brand' : 'text-slate-500'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span
                className={`text-[10px] leading-none ${
                  active ? 'font-bold text-slate-900' : 'font-medium text-slate-500'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* PRODUCT DETAIL BOTTOM SHEET */}
      {detailProduct && (
        <div className="absolute inset-0 z-30 flex flex-col justify-end bg-slate-950/55 backdrop-blur-[1px]">
          <div className="max-h-[88%] overflow-y-auto rounded-t-3xl bg-white p-4 space-y-3.5">
            <div className="mx-auto h-1 w-10 rounded-full bg-slate-300" />
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-slate-500">
                  {CATEGORY_LABELS[detailProduct.category]} · {detailProduct.sku}
                </div>
                <h3 className="mt-0.5 text-base font-bold text-slate-900">
                  {detailProduct.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ProductVisual
              product={detailProduct}
              className="aspect-[4/3] w-full rounded-2xl"
            />
            <p className="text-xs leading-relaxed text-slate-600">
              {detailProduct.description}
            </p>
            <div className="rounded-xl bg-slate-50 p-3 font-mono text-[11px] text-slate-700">
              {detailProduct.specs}
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <div>
                <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                  {formatINR(detailProduct.price)}
                </div>
                <div className="text-[11px] text-emerald-700">
                  {detailProduct.stock} units in store
                </div>
              </div>
              <button
                type="button"
                disabled={detailProduct.stock === 0}
                onClick={() => {
                  addToCart(detailProduct.id, 1);
                  showToast(`Added ${detailProduct.sku}`);
                  setDetailProduct(null);
                }}
                className="h-11 rounded-xl bg-brand px-5 text-xs font-bold text-white"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SERVICE REQUEST BOTTOM SHEET */}
      {serviceSheetOpen && (
        <div className="absolute inset-0 z-30 flex flex-col justify-end bg-slate-950/55 backdrop-blur-[1px]">
          <div className="max-h-[90%] overflow-y-auto rounded-t-3xl bg-white p-4 space-y-3">
            <div className="mx-auto h-1 w-10 rounded-full bg-slate-300" />
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Book Printer Service or Repair
                </h3>
                <p className="text-[11px] text-slate-500">
                  On-site diagnostic &amp; calibration fee: ₹650
                </p>
              </div>
              <button
                type="button"
                onClick={() => setServiceSheetOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleBookService} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder="Your Name"
                  className="h-10 rounded-xl border border-slate-300 px-3 text-xs"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone"
                  className="h-10 rounded-xl border border-slate-300 px-3 text-xs"
                />
              </div>
              <input
                type="text"
                value={bizName}
                onChange={(e) => setBizName(e.target.value)}
                placeholder="Shop / Business Name"
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              />
              <select
                value={srvDevice}
                onChange={(e) => setSrvDevice(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
              >
                {state.products
                  .filter((p) => p.category === 'thermal_printer')
                  .map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                <option value="Other Thermal / Barcode Printer">
                  Other Thermal / Barcode Printer
                </option>
              </select>
              <textarea
                rows={2}
                required
                value={srvIssue}
                onChange={(e) => setSrvIssue(e.target.value)}
                placeholder="Describe issue (e.g. paper jam, printhead faint)"
                className="w-full rounded-xl border border-slate-300 p-3 text-xs"
              />
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Site Address"
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSrvPay('cash_on_visit')}
                  className={`h-10 rounded-xl border text-[11px] font-semibold ${
                    srvPay === 'cash_on_visit'
                      ? 'border-brand bg-brand-soft text-brand-deep'
                      : 'border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  Pay After Visit
                </button>
                <button
                  type="button"
                  onClick={() => setSrvPay('online_upi')}
                  className={`h-10 rounded-xl border text-[11px] font-semibold ${
                    srvPay === 'online_upi'
                      ? 'border-brand bg-brand-soft text-brand-deep'
                      : 'border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  Pre-Pay ₹650 UPI
                </button>
              </div>
              <button
                type="submit"
                className="h-11 w-full rounded-xl bg-brand text-xs font-bold text-white"
              >
                Submit Service Request
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CART & CHECKOUT BOTTOM SHEET */}
      {cartSheetOpen && (
        <div className="absolute inset-0 z-30 flex flex-col justify-end bg-slate-950/55 backdrop-blur-[1px]">
          <div className="max-h-[92%] overflow-y-auto rounded-t-3xl bg-white p-4 space-y-3">
            <div className="mx-auto h-1 w-10 rounded-full bg-slate-300" />
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-sm font-bold text-slate-900">
                Your Order Cart ({cartCount})
              </span>
              <button
                type="button"
                onClick={() => setCartSheetOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {detailedCart.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">Cart is empty.</p>
            ) : (
              <form onSubmit={handleCheckout} className="space-y-3">
                <div className="divide-y divide-slate-100">
                  {detailedCart.map(({ product, qty }) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold text-slate-900">
                          {product.name}
                        </div>
                        <div className="font-mono text-[10px] text-slate-500">
                          {product.sku} · {formatINR(product.price)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, qty - 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center font-mono font-semibold">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, qty + 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {hasPrinter && (
                  <label className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-800">
                    <input
                      type="checkbox"
                      checked={needsInstall}
                      onChange={(e) => setNeedsInstall(e.target.checked)}
                      className="h-4 w-4 rounded accent-brand"
                    />
                    Request On-Site Installation (+₹499)
                  </label>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPayMethod('online_upi')}
                    className={`h-10 rounded-xl border text-[11px] font-semibold ${
                      payMethod === 'online_upi'
                        ? 'border-brand bg-brand-soft text-brand-deep'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    Online UPI / Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayMethod('cash_on_delivery')}
                    className={`h-10 rounded-xl border text-[11px] font-semibold ${
                      payMethod === 'cash_on_delivery'
                        ? 'border-brand bg-brand-soft text-brand-deep'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    Cash &amp; Carry / COD
                  </button>
                </div>

                {payMethod === 'online_upi' && (
                  <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700">
                    <QrCode className="h-6 w-6 text-brand shrink-0" />
                    <span className="font-mono">deenstore@okicici</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    placeholder="Contact Name"
                    className="h-10 rounded-xl border border-slate-300 px-3 text-xs"
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone"
                    className="h-10 rounded-xl border border-slate-300 px-3 text-xs"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  placeholder="Shop / Business Name"
                  className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
                />
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Delivery & Installation Address"
                  className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
                />

                <div className="space-y-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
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
                  <div className="flex justify-between border-t border-slate-200 pt-1.5 text-sm font-bold text-slate-900">
                    <span>Total Payable</span>
                    <span className="font-mono tabular-nums">{formatINR(total)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-brand text-xs font-bold text-white"
                >
                  Confirm Order ({formatINR(total)})
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
