import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Check,
  KeyRound,
  LogOut,
  PackageCheck,
  Printer,
  ScrollText,
  ShoppingBag,
  Tag,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  CATEGORY_LABELS,
  HERO_IMAGE_URL,
  formatINR,
  generateBarcodeBars,
} from '../data/seedData';
import { Order, ProductCategory } from '../types';
import { CartDrawer } from './CartDrawer';
import { CustomerAuthPanel } from './CustomerAuthPanel';
import { ProductVisual } from './ProductVisual';

interface CustomerPortalProps {
  onSwitchPortal: (portal: 'customer' | 'store' | 'engineer') => void;
  embedded?: boolean;
}

const CATEGORY_CARDS: {
  id: ProductCategory;
  title: string;
  subtitle: string;
  icon: typeof Printer;
}[] = [
  {
    id: 'thermal_printer',
    title: 'Thermal Printers',
    subtitle: '80mm POS billing, desktop barcode & mobile Bluetooth printers',
    icon: Printer,
  },
  {
    id: 'barcode_label',
    title: 'Barcode Labels',
    subtitle: 'Die-cut adhesive retail SKU stickers & 4×6 shipping rolls',
    icon: Tag,
  },
  {
    id: 'paper_roll',
    title: 'Paper Rolls',
    subtitle: 'BPA-free 80mm & 57mm thermal receipt paper roll packs',
    icon: ScrollText,
  },
];

export function CustomerPortal({ onSwitchPortal, embedded = false }: CustomerPortalProps) {
  const {
    state,
    cart,
    currentCustomer,
    logoutCustomer,
    addToCart,
    createServiceRequest,
    markNotificationRead,
  } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<'all' | ProductCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);

  // Service booking state (auto-synced with signed-in customer)
  const [srvCustomerName, setSrvCustomerName] = useState(
    currentCustomer?.name || 'Senthil Nathan'
  );
  const [srvBusinessName, setSrvBusinessName] = useState(
    currentCustomer?.businessName || 'Fresh Brew Roastery & Cafe'
  );
  const [srvPhone, setSrvPhone] = useState(currentCustomer?.phone || '9894011208');
  const [srvAddress, setSrvAddress] = useState(
    currentCustomer?.address || '142 Avinashi Road, Peelamedu, Coimbatore 641004'
  );
  const [srvDeviceModel, setSrvDeviceModel] = useState(
    'Deen TP-80 Pro POS Receipt Printer'
  );
  const [srvIssue, setSrvIssue] = useState(
    'Paper jam in auto-cutter and faint thermal print'
  );
  const [srvPayment, setSrvPayment] = useState<'online_upi' | 'cash_on_visit'>(
    'cash_on_visit'
  );

  useEffect(() => {
    if (currentCustomer) {
      setSrvCustomerName(currentCustomer.name);
      setSrvBusinessName(currentCustomer.businessName);
      setSrvPhone(currentCustomer.phone);
      setSrvAddress(currentCustomer.address);
    }
  }, [currentCustomer]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;

  const filteredProducts = useMemo(() => {
    return state.products.filter((prod) => {
      const matchesCat =
        selectedCategory === 'all' || prod.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        prod.name.toLowerCase().includes(q) ||
        prod.sku.toLowerCase().includes(q) ||
        prod.specs.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [state.products, selectedCategory, searchQuery]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleCategorySelect = (cat: ProductCategory) => {
    setSelectedCategory(cat);
    const el = document.getElementById('catalog');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBookService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvCustomerName.trim() || !srvPhone.trim() || !srvIssue.trim()) return;
    const task = createServiceRequest({
      customerName: srvCustomerName,
      businessName: srvBusinessName,
      phone: srvPhone,
      address: srvAddress,
      deviceModel: srvDeviceModel,
      issueSummary: srvIssue,
      paymentMethod: srvPayment,
    });
    showToast(`Service ticket ${task.id} sent to Store Dispatch`);
    setSrvIssue('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-3.5">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Deen Store
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a
              href="#categories"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Categories
            </a>
            <a
              href="#catalog"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Shop Items
            </a>
            <a
              href="#tracking-service"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Orders &amp; Service
            </a>
            <a
              href="#customer-profile"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              {currentCustomer ? currentCustomer.name.split(' ')[0] : 'Sign In'}
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="tabular-nums">Cart ({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Non-sticky Workspace Role Switcher Strip (hidden when inside MonitorFrame) */}
      {!embedded && (
        <div className="border-b border-slate-200 bg-slate-100/90">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-2.5">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-medium text-slate-800">Active Application:</span>
              <span>Customer E-Commerce &amp; Service Website</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-slate-200/80 p-1">
              <button
                type="button"
                onClick={() => onSwitchPortal('customer')}
                className="rounded-md bg-white px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm whitespace-nowrap shrink-0"
              >
                Customer Store
              </button>
              <button
                type="button"
                onClick={() => onSwitchPortal('store')}
                className="rounded-md px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                Store &amp; Owner Portal
              </button>
              <button
                type="button"
                onClick={() => onSwitchPortal('engineer')}
                className="rounded-md px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                Service Engineer App
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg">
          <Check className="h-4 w-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Home Hero Section */}
      <section id="top" className="bg-white py-12 lg:py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-10 px-6 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-brand">
              Sales · On-Site Installation · Authorized Service
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl text-balance">
              Thermal printers, barcode labels, and paper rolls built for daily retail.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
              Sign in or register your store account, browse by category, order printers and label rolls, and track installation or repair engineers using your 4-digit verification OTP.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#categories"
                className="inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover whitespace-nowrap shrink-0"
              >
                Explore Categories
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#customer-profile"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <UserCheck className="h-4 w-4 text-slate-600" />
                {currentCustomer ? 'Profile & Machine Barcodes' : 'Sign In / Register'}
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <img
                src={HERO_IMAGE_URL}
                alt="Thermal receipt printer, barcode label printer, and paper rolls on retail counter"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Category Selection Section */}
      <section id="categories" className="border-t border-slate-200 bg-slate-50 py-12">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                Shop by Category
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Select a hardware or consumable category to browse store inventory.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon;
              const count = state.products.filter((p) => p.category === cat.id).length;
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`flex items-start gap-4 rounded-xl border p-5 text-left transition-all ${
                    isSelected
                      ? 'border-brand bg-brand-soft'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
                  }`}
                >
                  <div className="rounded-lg bg-slate-900 p-3 text-white shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900">
                        {cat.title}
                      </h3>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        ({count})
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {cat.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Catalog Section */}
      <section id="catalog" className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
                Hardware &amp; Consumables Catalog
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Live stock synced with our Store Console. Printers include on-site installation option and Store-issued machine barcode.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search model or SKU..."
                className="w-56 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand focus:outline-none"
              />
              <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                {(Object.keys(CATEGORY_LABELS) as ('all' | ProductCategory)[]).map(
                  (catKey) => (
                    <button
                      key={catKey}
                      type="button"
                      onClick={() => setSelectedCategory(catKey)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        selectedCategory === catKey
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {CATEGORY_LABELS[catKey]}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-12 text-center">
              <p className="text-sm font-medium text-slate-700">
                No products match your filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                }}
                className="mt-3 text-xs font-semibold text-brand hover:underline"
              >
                Reset catalog filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <ProductVisual product={product} className="aspect-[4/3] w-full" />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{CATEGORY_LABELS[product.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{product.sku}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`tabular-nums ${
                          product.stock > 0 ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                      </span>
                    </div>

                    <h3 className="mt-2 text-base font-semibold leading-snug text-slate-900">
                      {product.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 line-clamp-2">
                      {product.description}
                    </p>
                    <p className="mt-3 font-mono text-[11px] text-slate-500">
                      {product.specs}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-4 border-t border-slate-100 pt-4">
                      <div>
                        <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                          {formatINR(product.price)}
                        </div>
                        {product.isInstallationEligible && (
                          <div className="text-[11px] text-slate-500">
                            On-site install available
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={product.stock === 0}
                        onClick={() => {
                          addToCart(product.id, 1);
                          showToast(`Added ${product.name} to cart`);
                        }}
                        className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap shrink-0"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Customer Account, Profile & Store-Issued Machine Barcodes */}
      <section
        id="customer-profile"
        className="border-t border-slate-200 bg-slate-50 py-14"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                Customer Profile &amp; Store-Issued Machine Barcodes
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Barcodes generated at the Store source appear directly in your profile once linked to your machine.
              </p>
            </div>
            {currentCustomer && (
              <button
                type="button"
                onClick={logoutCustomer}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            )}
          </div>

          {!currentCustomer ? (
            <div className="mx-auto max-w-xl">
              <CustomerAuthPanel
                onSuccess={() => showToast('Signed in to customer account')}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
                <div className="text-xs font-medium text-brand">Signed-In Account</div>
                <h3 className="mt-1 text-xl font-semibold text-slate-900">
                  {currentCustomer.name}
                </h3>
                <p className="text-sm font-medium text-slate-700">
                  {currentCustomer.businessName}
                </p>
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                  <div>
                    <span className="text-slate-400">Username: </span>
                    <span className="font-mono text-slate-900">
                      @{currentCustomer.username}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Email: </span>
                    <span className="text-slate-900">{currentCustomer.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Mobile: </span>
                    <span className="font-mono text-slate-900">
                      {currentCustomer.phone}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Address: </span>
                    <span className="text-slate-900">{currentCustomer.address}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">
                    Registered Machine Barcodes ({currentCustomer.registeredMachines.length})
                  </h3>
                  <span className="text-xs text-slate-500">
                    Issued by Store Desk
                  </span>
                </div>

                {currentCustomer.registeredMachines.length === 0 ? (
                  <p className="mt-6 rounded-lg bg-slate-50 p-6 text-center text-xs text-slate-500">
                    No machine barcodes linked yet. Place a printer order or generate one from the Store Portal.
                  </p>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {currentCustomer.registeredMachines.map((mch) => {
                      const bars = generateBarcodeBars(mch.serialBarcode);
                      const maxW =
                        bars.length > 0
                          ? bars[bars.length - 1].x + bars[bars.length - 1].width
                          : 140;
                      return (
                        <div
                          key={mch.id}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                        >
                          <div className="text-xs font-semibold text-slate-900 truncate">
                            {mch.modelName}
                          </div>
                          {mch.orderId && (
                            <div className="font-mono text-[11px] text-slate-500">
                              Order: {mch.orderId}
                            </div>
                          )}
                          <div className="mt-3 rounded border border-slate-200 bg-white p-3">
                            <svg
                              viewBox={`0 0 ${Math.max(120, maxW)} 52`}
                              className="h-12 w-full"
                              aria-label={`Machine barcode ${mch.serialBarcode}`}
                            >
                              {bars.map((bar, idx) => (
                                <rect
                                  key={idx}
                                  x={bar.x}
                                  y="2"
                                  width={bar.width}
                                  height="34"
                                  fill="#0F172A"
                                />
                              ))}
                              <text
                                x={Math.max(120, maxW) / 2}
                                y="48"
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
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Unified Customer Orders, Linked Services, OTP & Service Booking */}
      <section
        id="tracking-service"
        className="border-t border-slate-200 bg-white py-14"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
                Orders, Linked Services &amp; Live OTP
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Track all placed orders together with their installation/service engineer, verification OTP, or raise a new repair request in one place.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Bell className="h-4 w-4 text-brand" />
              <span className="tabular-nums">
                {unreadNotifs} unread store update{unreadNotifs === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          {lastPlacedOrder && (
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-start gap-3">
                <PackageCheck className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0" />
                <div>
                  <h3 className="text-sm font-semibold text-emerald-950">
                    Order {lastPlacedOrder.id} Confirmed — {formatINR(lastPlacedOrder.totalAmount)}
                  </h3>
                  <p className="mt-0.5 text-xs text-emerald-800">
                    {lastPlacedOrder.needsInstallation
                      ? 'An installation ticket has been dispatched to the Store Console.'
                      : 'Your order is queued for dispatch.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSwitchPortal('store')}
                className="rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 whitespace-nowrap shrink-0"
              >
                Open Store Portal
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Book a Service / Repair */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 lg:col-span-5">
              <h3 className="text-lg font-semibold text-slate-900">
                Book Printer Service or Repair
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Standard on-site diagnostic &amp; calibration visit fee: ₹650.
              </p>

              <form id="service-book-form" onSubmit={handleBookService} className="mt-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={srvCustomerName}
                      onChange={(e) => setSrvCustomerName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={srvPhone}
                      onChange={(e) => setSrvPhone(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Shop / Business Name
                  </label>
                  <input
                    type="text"
                    value={srvBusinessName}
                    onChange={(e) => setSrvBusinessName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Printer Model
                  </label>
                  <select
                    value={srvDeviceModel}
                    onChange={(e) => setSrvDeviceModel(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand focus:outline-none"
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
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Issue Description
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={srvIssue}
                    onChange={(e) => setSrvIssue(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Site Address
                  </label>
                  <input
                    type="text"
                    required
                    value={srvAddress}
                    onChange={(e) => setSrvAddress(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-700">
                    Service Payment Preference
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSrvPayment('cash_on_visit')}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                        srvPayment === 'cash_on_visit'
                          ? 'border-brand bg-brand-soft text-brand-deep'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      Pay Cash / UPI After Visit
                    </button>
                    <button
                      type="button"
                      onClick={() => setSrvPayment('online_upi')}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                        srvPayment === 'online_upi'
                          ? 'border-brand bg-brand-soft text-brand-deep'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      Pre-Pay Online UPI (₹650)
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-hover"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  Submit Service Request to Store
                </button>
              </form>
            </div>

            {/* Right: Live Notifications, Service OTPs & Orders */}
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">
                    Store &amp; Engineer Notifications
                  </h3>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {state.notifications.length} updates
                  </span>
                </div>
                <div className="mt-4 divide-y divide-slate-100">
                  {state.notifications.slice(0, 4).map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => markNotificationRead(notif.id)}
                      className="flex cursor-pointer items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                      <div>
                        <div className="text-xs font-semibold text-slate-900">
                          {notif.title}
                          {!notif.read && (
                            <span className="ml-2 font-normal text-brand">· New</span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          {notif.message}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                        {new Date(notif.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">
                    My Placed Orders &amp; Linked Services ({state.orders.length})
                  </h3>
                  <span className="text-xs text-slate-500">
                    Orders &amp; post-order service status
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {state.orders.map((ord) => {
                    const linkedService = state.serviceTasks.find(
                      (t) => t.orderId === ord.id
                    );
                    return (
                      <div
                        key={ord.id}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span className="font-mono font-semibold text-slate-900">
                                {ord.id}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize">
                                Order: {ord.orderStatus.replace('_', ' ')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`font-medium ${
                                  ord.paymentStatus === 'pending_cash'
                                    ? 'text-amber-700'
                                    : 'text-emerald-700'
                                }`}
                              >
                                {ord.paymentStatus.replace('_', ' ')}
                              </span>
                            </div>
                            <div className="mt-1 text-xs font-semibold text-slate-900">
                              {ord.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-500">
                              {ord.businessName} · {ord.phone}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                              {formatINR(ord.totalAmount)}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const firstPrinter = ord.items[0]?.name;
                                if (firstPrinter) setSrvDeviceModel(firstPrinter);
                                setSrvIssue(
                                  `Support / service request for Order ${ord.id}`
                                );
                                document
                                  .getElementById('service-book-form')
                                  ?.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className="mt-1 text-[11px] font-semibold text-brand hover:underline"
                            >
                              Request Service
                            </button>
                          </div>
                        </div>

                        {linkedService && (
                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2.5 text-xs">
                            <div className="text-slate-600">
                              <span className="font-mono font-semibold text-slate-900">
                                {linkedService.id}
                              </span>{' '}
                              ·{' '}
                              {linkedService.assignedEngineerName
                                ? `Engineer: ${linkedService.assignedEngineerName} (${linkedService.assignedEngineerPhone})`
                                : 'Installation queued at Store Dispatch'}
                            </div>
                            {linkedService.otp &&
                              linkedService.status !== 'completed' && (
                                <span className="font-mono font-bold text-brand tabular-nums">
                                  OTP: {linkedService.otp}
                                </span>
                              )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900">
                    All Installations &amp; Service Visits
                  </h3>
                  <span className="text-xs text-slate-500">
                    Share OTP only after engineer finishes work
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {state.serviceTasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono font-semibold text-slate-900">
                              {task.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {task.type === 'installation'
                                ? 'New Installation'
                                : 'Service & Repair'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`font-medium ${
                                task.status === 'completed'
                                  ? 'text-emerald-700'
                                  : task.status === 'pending_assignment'
                                    ? 'text-amber-700'
                                    : 'text-brand'
                              }`}
                            >
                              {task.status === 'pending_assignment'
                                ? 'Awaiting Store Assignment'
                                : task.status === 'assigned'
                                  ? 'Engineer Assigned'
                                  : task.status === 'in_progress'
                                    ? 'Engineer On-Site'
                                    : 'Completed & Verified'}
                            </span>
                          </div>
                          <h4 className="mt-1 text-sm font-semibold text-slate-900">
                            {task.businessName} — {task.deviceModel}
                          </h4>
                          <p className="mt-0.5 text-xs text-slate-600">{task.issueSummary}</p>
                        </div>

                        {task.otp && task.status !== 'completed' && (
                          <div className="rounded-lg border border-brand-soft bg-brand-soft px-3.5 py-2 text-right">
                            <div className="flex items-center justify-end gap-1.5 text-[11px] font-medium text-brand">
                              <KeyRound className="h-3.5 w-3.5" />
                              Customer OTP
                            </div>
                            <div className="mt-0.5 font-mono text-xl font-bold tracking-widest text-slate-900 tabular-nums">
                              {task.otp}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-3 text-xs text-slate-600">
                        <div>
                          {task.assignedEngineerName ? (
                            <span>
                              Engineer:{' '}
                              <strong className="text-slate-900">
                                {task.assignedEngineerName}
                              </strong>{' '}
                              ({task.assignedEngineerPhone})
                            </span>
                          ) : (
                            <span>Store desk is assigning an available engineer</span>
                          )}
                        </div>
                        <div className="font-mono tabular-nums">
                          {formatINR(task.serviceFee)} ·{' '}
                          {task.paymentStatus === 'paid_online'
                            ? 'Paid Online'
                            : task.paymentStatus === 'collected_cash'
                              ? 'Paid Cash'
                              : task.paymentStatus === 'collected_upi'
                                ? 'Paid UPI'
                                : 'Cash / UPI on Visit'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-slate-500">
          <span>Deen Store Supplies &amp; Field Service Demo</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onSwitchPortal('store')}
              className="font-medium text-slate-700 hover:text-brand"
            >
              Store &amp; Owner Portal
            </button>
            <button
              type="button"
              onClick={() => onSwitchPortal('engineer')}
              className="font-medium text-slate-700 hover:text-brand"
            >
              Service Engineer App
            </button>
          </div>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderComplete={(order) => {
          setIsCartOpen(false);
          setLastPlacedOrder(order);
          showToast(`Order ${order.id} confirmed!`);
          const el = document.getElementById('tracking-service');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
      />
    </div>
  );
}
