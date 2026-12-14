import { useMemo, useState } from 'react';
import {
  BarChart3,
  Boxes,
  ClipboardList,
  Download,
  ImagePlus,
  Plus,
  RotateCcw,
  ScanBarcode,
  ShoppingCart,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  CATEGORY_LABELS,
  STUDIO_IMAGE_PRESETS,
  formatINR,
  generateBarcodeBars,
} from '../data/seedData';
import { EngineerAvailability, ProductCategory, ServiceStatus } from '../types';
import { ProductVisual } from './ProductVisual';

interface StorePortalProps {
  onSwitchPortal: (portal: 'customer' | 'store' | 'engineer') => void;
  embedded?: boolean;
}

type StoreTab = 'dispatch' | 'orders' | 'inventory' | 'barcodes' | 'reports' | 'staff';

export function StorePortal({ onSwitchPortal, embedded = false }: StorePortalProps) {
  const {
    state,
    addProduct,
    updateProductStock,
    deleteProduct,
    addStaff,
    updateStaffAvailability,
    assignEngineerToTask,
    markOrderDispatched,
    markOrderCashCollected,
    storeGenerateCustomerBarcode,
    storeGenerateProductBarcode,
    resetDemoData,
  } = useStore();

  const [activeTab, setActiveTab] = useState<StoreTab>('dispatch');
  const [taskFilter, setTaskFilter] = useState<'all' | ServiceStatus>('all');
  const [selectedEngineers, setSelectedEngineers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  // Product onboarding state
  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('thermal_printer');
  const [prodPrice, setProdPrice] = useState('9500');
  const [prodStock, setProdStock] = useState('12');
  const [prodSpecs, setProdSpecs] = useState('80mm · 250mm/s · USB + LAN');
  const [prodDesc, setProdDesc] = useState(
    'Commercial thermal printer with auto-cutter and 1-year store warranty.'
  );
  const [prodImageUrl, setProdImageUrl] = useState<string>(STUDIO_IMAGE_PRESETS[0].url);
  const [prodInstallEligible, setProdInstallEligible] = useState(true);

  // Staff onboarding state
  const [staffName, setStaffName] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffSpecialty, setStaffSpecialty] = useState('POS & Barcode Printer Setup');

  // Store Barcode Generator state
  const [bcCustomerId, setBcCustomerId] = useState(state.customers[0]?.id || '');
  const [bcModel, setBcModel] = useState('Deen TP-80 Pro POS Receipt Printer');
  const [bcCustomCode, setBcCustomCode] = useState('DEEN-MCH-88401');
  const [bcSelectedProductId, setBcSelectedProductId] = useState(
    state.products[0]?.id || ''
  );

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback((cur) => (cur === msg ? null : cur)), 3200);
  };

  // KPIs & Reports Calculations
  const hardwareRevenue = useMemo(
    () => state.orders.reduce((s, o) => s + o.subtotal, 0),
    [state.orders]
  );

  const serviceRevenue = useMemo(
    () => state.serviceTasks.reduce((s, t) => s + t.serviceFee, 0),
    [state.serviceTasks]
  );

  const totalSales = useMemo(() => {
    const orderTotal = state.orders.reduce((s, o) => s + o.totalAmount, 0);
    const standaloneServiceTotal = state.serviceTasks
      .filter((t) => !t.orderId)
      .reduce((s, t) => s + t.serviceFee, 0);
    return orderTotal + standaloneServiceTotal;
  }, [state.orders, state.serviceTasks]);

  const upiTotal = useMemo(() => {
    const ordUpi = state.orders
      .filter((o) => o.paymentStatus === 'paid_online' || o.paymentStatus === 'collected_upi')
      .reduce((s, o) => s + o.totalAmount, 0);
    const srvUpi = state.serviceTasks
      .filter((t) => !t.orderId && (t.paymentStatus === 'paid_online' || t.paymentStatus === 'collected_upi'))
      .reduce((s, t) => s + t.serviceFee, 0);
    return ordUpi + srvUpi;
  }, [state.orders, state.serviceTasks]);

  const cashTotal = useMemo(() => {
    const ordCash = state.orders
      .filter((o) => o.paymentStatus === 'collected_cash')
      .reduce((s, o) => s + o.totalAmount, 0);
    const srvCash = state.serviceTasks
      .filter((t) => !t.orderId && t.paymentStatus === 'collected_cash')
      .reduce((s, t) => s + t.serviceFee, 0);
    return ordCash + srvCash;
  }, [state.orders, state.serviceTasks]);

  const productReportRows = useMemo(() => {
    return state.products.map((prod) => {
      let unitsSold = 0;
      let revenue = 0;
      for (const ord of state.orders) {
        for (const item of ord.items) {
          if (item.productId === prod.id) {
            unitsSold += item.qty;
            revenue += item.qty * item.price;
          }
        }
      }
      return { prod, unitsSold, revenue };
    });
  }, [state.products, state.orders]);

  const pendingAssignments = state.serviceTasks.filter(
    (t) => t.status === 'pending_assignment'
  ).length;
  const activeFieldJobs = state.serviceTasks.filter(
    (t) => t.status === 'assigned' || t.status === 'in_progress'
  ).length;
  const totalStockUnits = state.products.reduce((s, p) => s + p.stock, 0);

  const filteredTasks = useMemo(() => {
    if (taskFilter === 'all') return state.serviceTasks;
    return state.serviceTasks.filter((t) => t.status === taskFilter);
  }, [state.serviceTasks, taskFilter]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 640;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setProdImageUrl(canvas.toDataURL('image/jpeg', 0.8));
          notify('Uploaded product photo ready');
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || !prodSku.trim()) return;
    addProduct({
      name: prodName,
      sku: prodSku,
      category: prodCategory,
      price: Number(prodPrice) || 500,
      stock: Number(prodStock) || 10,
      specs: prodSpecs,
      description: prodDesc,
      imageUrl: prodImageUrl || undefined,
      isInstallationEligible: prodInstallEligible,
    });
    notify(`Onboarded "${prodName}" to live catalog`);
    setProdName('');
    setProdSku('');
  };

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffPhone.trim()) return;
    addStaff({
      name: staffName,
      phone: staffPhone,
      specialty: staffSpecialty,
    });
    notify(`Added service engineer ${staffName}`);
    setStaffName('');
    setStaffPhone('');
  };

  const handleGenerateMachineBarcode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bcCustomerId) return;
    const created = storeGenerateCustomerBarcode(
      bcCustomerId,
      bcModel,
      bcCustomCode
    );
    if (created) {
      notify(`Barcode ${created.serialBarcode} generated & linked to Customer Profile`);
      setBcCustomCode(`DEEN-MCH-${Math.floor(10000 + Math.random() * 89999)}`);
    }
  };

  const handleExportCsv = () => {
    const header = 'SKU,Product Name,Category,Unit Price,Units Sold,Sales Revenue,Remaining Stock\n';
    const body = productReportRows
      .map(
        ({ prod, unitsSold, revenue }) =>
          `"${prod.sku}","${prod.name}","${CATEGORY_LABELS[prod.category]}",${prod.price},${unitsSold},${revenue},${prod.stock}`
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'deen-store-sales-product-report.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify('Exported CSV report');
  };

  const tabTitles: Record<StoreTab, string> = {
    dispatch: 'Installation & Service Dispatch',
    orders: 'Orders & Payment Settlement',
    inventory: 'Product Onboarding & Stock',
    barcodes: 'Store Barcode Generator',
    reports: 'Sales & Product Reports',
    staff: 'Staff & Field Engineers',
  };

  const previewBars = useMemo(
    () => generateBarcodeBars(bcCustomCode || 'DEEN-MCH-88401'),
    [bcCustomCode]
  );
  const previewMaxW =
    previewBars.length > 0
      ? previewBars[previewBars.length - 1].x + previewBars[previewBars.length - 1].width
      : 140;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full border-b border-slate-200 bg-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex h-full flex-col justify-between p-5">
          <div>
            <div className="font-display text-lg font-bold tracking-tight text-slate-900">
              Deen Store
            </div>
            <p className="mt-0.5 text-xs text-slate-500">Store &amp; Owner Console</p>

            <nav className="mt-6 flex gap-1 overflow-x-auto lg:flex-col">
              <button
                type="button"
                onClick={() => setActiveTab('dispatch')}
                className={`flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'dispatch'
                    ? 'bg-brand text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <ClipboardList className="h-4 w-4" />
                  Service Dispatch
                </span>
                {pendingAssignments > 0 && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      activeTab === 'dispatch' ? 'text-white/90' : 'text-amber-700'
                    }`}
                  >
                    {pendingAssignments}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'orders'
                    ? 'bg-brand text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <ShoppingCart className="h-4 w-4" />
                Orders &amp; Sales
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('inventory')}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'inventory'
                    ? 'bg-brand text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Boxes className="h-4 w-4" />
                Products &amp; Photos
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('barcodes')}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'barcodes'
                    ? 'bg-brand text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <ScanBarcode className="h-4 w-4" />
                Barcode Generator
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('reports')}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'reports'
                    ? 'bg-brand text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="h-4 w-4" />
                Sales &amp; Reports
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('staff')}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'staff'
                    ? 'bg-brand text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Users className="h-4 w-4" />
                Staff Management
              </button>
            </nav>
          </div>

          <div className="mt-6 hidden border-t border-slate-200 pt-4 lg:block">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                notify('Demo data restored to initial state');
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <header className="border-b border-slate-200 bg-white px-6 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-500">
              <span>Store Console</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-slate-900">{tabTitles[activeTab]}</span>
            </div>

            {!embedded ? (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => onSwitchPortal('customer')}
                    className="rounded-md px-3 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                  >
                    Customer Store
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchPortal('store')}
                    className="rounded-md bg-white px-3 py-1 text-xs font-semibold text-slate-900 shadow-sm whitespace-nowrap shrink-0"
                  >
                    Store &amp; Owner Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchPortal('engineer')}
                    className="rounded-md px-3 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                  >
                    Service Engineer App
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  notify('Demo data restored to initial state');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto max-w-6xl p-6 space-y-6">
          {feedback && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
              {feedback}
            </div>
          )}

          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Store Sales &amp; Service Value</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {formatINR(totalSales)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Pending Engineer Assignment</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-amber-700 tabular-nums">
                {pendingAssignments}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Active Field Visits</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-brand tabular-nums">
                {activeFieldJobs}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Inventory Units in Stock</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {totalStockUnits}
              </div>
            </div>
          </div>

          {/* TAB 1: DISPATCH */}
          {activeTab === 'dispatch' && (
            <section className="rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Installation &amp; Service Dispatch Queue
                  </h2>
                  <p className="text-xs text-slate-500">
                    Assigning an engineer generates a 4-digit OTP and notifies the Customer Portal.
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                  {(
                    [
                      ['all', 'All'],
                      ['pending_assignment', 'Unassigned'],
                      ['assigned', 'Assigned'],
                      ['completed', 'Completed'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTaskFilter(val)}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        taskFilter === val
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-slate-200">
                {filteredTasks.length === 0 ? (
                  <div className="p-10 text-center text-xs text-slate-500">
                    No service tasks in this status.
                  </div>
                ) : (
                  filteredTasks.map((task) => {
                    const chosenEngId =
                      selectedEngineers[task.id] ||
                      state.staff.find((s) => s.availability === 'available')?.id ||
                      state.staff[0]?.id ||
                      '';

                    return (
                      <div
                        key={task.id}
                        className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:justify-between"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono font-semibold text-slate-900">
                              {task.id}
                            </span>
                            {task.orderId && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono">Order {task.orderId}</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span>
                              {task.type === 'installation'
                                ? 'Installation'
                                : 'Service / Repair'}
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
                              {task.status.replace('_', ' ')}
                            </span>
                          </div>

                          <div className="text-sm font-semibold text-slate-900">
                            {task.businessName} ({task.customerName}) — {task.deviceModel}
                          </div>
                          <p className="text-xs text-slate-600">{task.issueSummary}</p>
                          <div className="text-xs text-slate-500">
                            {task.address} · {task.phone} ·{' '}
                            <span className="font-mono tabular-nums text-slate-800">
                              {formatINR(task.serviceFee)} ({task.paymentStatus.replace('_', ' ')})
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          {task.status === 'pending_assignment' ? (
                            <>
                              <select
                                aria-label={`Select engineer for ${task.id}`}
                                value={chosenEngId}
                                onChange={(e) =>
                                  setSelectedEngineers((prev) => ({
                                    ...prev,
                                    [task.id]: e.target.value,
                                  }))
                                }
                                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-brand focus:outline-none"
                              >
                                {state.staff.map((eng) => (
                                  <option key={eng.id} value={eng.id}>
                                    {eng.name} ({eng.availability.replace('_', ' ')})
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!chosenEngId) return;
                                  assignEngineerToTask(task.id, chosenEngId);
                                  notify(`Engineer assigned & OTP issued for ${task.id}`);
                                }}
                                className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-hover whitespace-nowrap shrink-0"
                              >
                                Assign &amp; Issue OTP
                              </button>
                            </>
                          ) : (
                            <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs">
                              <div>
                                <div className="text-[11px] text-slate-500">Engineer</div>
                                <div className="font-semibold text-slate-900">
                                  {task.assignedEngineerName}
                                </div>
                              </div>
                              {task.otp && (
                                <div className="border-l border-slate-200 pl-4">
                                  <div className="text-[11px] text-slate-500">Issued OTP</div>
                                  <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                                    {task.otp}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          )}

          {/* TAB 2: ORDERS & SALES */}
          {activeTab === 'orders' && (
            <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Customer Orders &amp; Payment Ledger
                </h2>
                <p className="text-xs text-slate-500">
                  Track hardware sales, installation flags, and Cash/UPI settlement status.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Order ID</th>
                      <th className="px-4 py-3 font-semibold">Customer</th>
                      <th className="px-4 py-3 font-semibold">Items</th>
                      <th className="px-4 py-3 font-semibold">Payment</th>
                      <th className="px-4 py-3 font-semibold text-right">Amount</th>
                      <th className="px-6 py-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {state.orders.map((ord) => {
                      const linkedSrv = state.serviceTasks.find((t) => t.orderId === ord.id);
                      return (
                        <tr key={ord.id} className="hover:bg-slate-50/60">
                          <td className="px-6 py-3.5 font-mono font-semibold text-slate-900 whitespace-nowrap">
                            {ord.id}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-slate-900">{ord.businessName}</div>
                            <div className="text-slate-500">
                              {ord.customerName} · {ord.phone}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-slate-700">
                            {ord.items.map((i) => `${i.qty}× ${i.sku}`).join(', ')}
                            {ord.needsInstallation && (
                              <div className="text-[11px] text-brand">
                                + Installation
                                {linkedSrv ? ` (${linkedSrv.id} · ${linkedSrv.status.replace('_', ' ')})` : ''}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`font-medium ${
                                ord.paymentStatus === 'pending_cash'
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                              }`}
                            >
                              {ord.paymentStatus.replace('_', ' ')}
                            </span>
                            <div className="text-[11px] text-slate-500">
                              Order: {ord.orderStatus}
                              {linkedSrv?.otp && linkedSrv.status !== 'completed'
                                ? ` · OTP ${linkedSrv.otp}`
                                : ''}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                            {formatINR(ord.totalAmount)}
                          </td>
                          <td className="px-6 py-3.5 text-right whitespace-nowrap">
                            {ord.orderStatus === 'placed' && !ord.needsInstallation && (
                              <button
                                type="button"
                                onClick={() => {
                                  markOrderDispatched(ord.id);
                                  notify(`Marked ${ord.id} dispatched`);
                                }}
                                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                              >
                                Dispatch Order
                              </button>
                            )}
                            {ord.paymentStatus === 'pending_cash' &&
                              !ord.needsInstallation && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    markOrderCashCollected(ord.id);
                                    notify(`Cash settled for ${ord.id}`);
                                  }}
                                  className="ml-2 rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
                                >
                                  Settle Cash
                                </button>
                              )}
                            {ord.needsInstallation && linkedSrv?.status === 'pending_assignment' && (
                              <button
                                type="button"
                                onClick={() => setActiveTab('dispatch')}
                                className="rounded-md bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-hover"
                              >
                                Assign in Dispatch
                              </button>
                            )}
                            {(ord.orderStatus === 'completed' ||
                              (ord.needsInstallation && linkedSrv?.status !== 'pending_assignment')) && (
                              <span className="text-slate-400">
                                {linkedSrv?.assignedEngineerName
                                  ? `Eng: ${linkedSrv.assignedEngineerName}`
                                  : 'Settled'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* TAB 3: INVENTORY & PHOTO ONBOARDING */}
          {activeTab === 'inventory' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
                <h2 className="text-base font-semibold text-slate-900">
                  Onboard New Product &amp; Photo
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Add thermal printers, barcode labels, or paper rolls directly to the Customer Website.
                </p>

                <form onSubmit={handleCreateProduct} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Product Title
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Deen TP-58 Compact Billing Printer"
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-brand focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700">SKU Code</label>
                      <input
                        type="text"
                        required
                        placeholder="DEEN-TP58-USB"
                        value={prodSku}
                        onChange={(e) => setProdSku(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-brand focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">Category</label>
                      <select
                        value={prodCategory}
                        onChange={(e) => {
                          const cat = e.target.value as ProductCategory;
                          setProdCategory(cat);
                          setProdInstallEligible(cat === 'thermal_printer');
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand focus:outline-none"
                      >
                        <option value="thermal_printer">Thermal Printer</option>
                        <option value="barcode_label">Barcode Labels</option>
                        <option value="paper_roll">Paper Rolls</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        Price (₹)
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-brand focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700">
                        Opening Stock
                      </label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={prodStock}
                        onChange={(e) => setProdStock(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-brand focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Technical Specs
                    </label>
                    <input
                      type="text"
                      value={prodSpecs}
                      onChange={(e) => setProdSpecs(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-brand focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Product Photo (Upload or Choose Studio Preset)
                    </label>
                    <div className="mt-1.5 flex items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100">
                        <ImagePlus className="h-4 w-4 text-brand" />
                        Upload Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="sr-only"
                        />
                      </label>
                      <select
                        value={prodImageUrl}
                        onChange={(e) => setProdImageUrl(e.target.value)}
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-brand focus:outline-none"
                      >
                        {STUDIO_IMAGE_PRESETS.map((preset) => (
                          <option key={preset.url} value={preset.url}>
                            Preset: {preset.label}
                          </option>
                        ))}
                        {prodImageUrl.startsWith('data:') && (
                          <option value={prodImageUrl}>Custom Uploaded Image</option>
                        )}
                      </select>
                    </div>
                    {prodImageUrl && (
                      <div className="mt-2 h-28 w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                        <img
                          src={prodImageUrl}
                          alt="Product preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={prodInstallEligible}
                      onChange={(e) => setProdInstallEligible(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 accent-brand"
                    />
                    Offer on-site installation option at checkout
                  </label>

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-hover"
                  >
                    <Plus className="h-4 w-4" />
                    Add Product to Store
                  </button>
                </form>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900">
                    Live Store Inventory ({state.products.length})
                  </h2>
                  <span className="text-xs text-slate-500">
                    Restock updates reflect immediately on Customer Store
                  </span>
                </div>

                <div className="mt-4 divide-y divide-slate-200">
                  {state.products.map((prod) => (
                    <div
                      key={prod.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <ProductVisual
                          product={prod}
                          className="h-14 w-16 shrink-0 rounded-lg border border-slate-200"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-slate-900">
                            {prod.name}
                          </div>
                          <div className="text-xs text-slate-500 font-mono tabular-nums">
                            {prod.sku} · {CATEGORY_LABELS[prod.category]} · {formatINR(prod.price)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-xs font-semibold text-slate-800 tabular-nums">
                          Stock: {prod.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateProductStock(prod.id, prod.stock + 5)}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          +5 Restock
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(prod.id)}
                          aria-label={`Delete ${prod.name}`}
                          className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: STORE BARCODE GENERATOR (SOURCE SIDE) */}
          {activeTab === 'barcodes' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
                <h2 className="text-base font-semibold text-slate-900">
                  Generate Customer Machine Barcode
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Barcodes are created at the Store source and automatically synced to the Customer Profile.
                </p>

                <form onSubmit={handleGenerateMachineBarcode} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Customer Account
                    </label>
                    <select
                      value={bcCustomerId}
                      onChange={(e) => setBcCustomerId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand focus:outline-none"
                    >
                      {state.customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.businessName} ({c.name} · {c.phone})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Printer / Machine Model
                    </label>
                    <select
                      value={bcModel}
                      onChange={(e) => setBcModel(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-brand focus:outline-none"
                    >
                      {state.products
                        .filter((p) => p.category === 'thermal_printer')
                        .map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Serial / Asset Barcode Code
                    </label>
                    <div className="mt-1 flex gap-2">
                      <input
                        type="text"
                        required
                        value={bcCustomCode}
                        onChange={(e) => setBcCustomCode(e.target.value)}
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-brand focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setBcCustomCode(
                            `DEEN-MCH-${Math.floor(10000 + Math.random() * 89999)}`
                          )
                        }
                        className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Randomize
                      </button>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <div className="mb-2 text-[11px] font-medium text-slate-500">
                      Store Label Output Preview
                    </div>
                    <div className="rounded bg-white p-4 border border-slate-200">
                      <svg
                        viewBox={`0 0 ${Math.max(120, previewMaxW)} 54`}
                        className="h-14 w-full"
                      >
                        {previewBars.map((b, idx) => (
                          <rect
                            key={idx}
                            x={b.x}
                            y="2"
                            width={b.width}
                            height="36"
                            fill="#0F172A"
                          />
                        ))}
                        <text
                          x={Math.max(120, previewMaxW) / 2}
                          y="50"
                          textAnchor="middle"
                          fontFamily="monospace"
                          fontSize="9"
                          fontWeight="600"
                          fill="#0F172A"
                        >
                          {(bcCustomCode || 'DEEN-MCH-88401').toUpperCase()}
                        </text>
                      </svg>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-lg bg-brand px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-hover"
                  >
                    Generate &amp; Link Barcode to Customer Profile
                  </button>
                </form>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
                <h2 className="text-base font-semibold text-slate-900">
                  Product SKU Barcodes
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Generate or refresh store inventory barcodes for shelf &amp; box labels.
                </p>

                <div className="mt-4 flex gap-2">
                  <select
                    value={bcSelectedProductId}
                    onChange={(e) => setBcSelectedProductId(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    {state.products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.sku} — {p.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const code = storeGenerateProductBarcode(bcSelectedProductId);
                      if (code) notify(`Updated product barcode to ${code}`);
                    }}
                    className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                  >
                    Generate SKU Code
                  </button>
                </div>

                <div className="mt-5 divide-y divide-slate-200">
                  {state.products.map((p) => {
                    const code = p.barcodeValue || p.sku;
                    const pBars = generateBarcodeBars(code);
                    const pMax =
                      pBars.length > 0
                        ? pBars[pBars.length - 1].x + pBars[pBars.length - 1].width
                        : 120;
                    return (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-slate-900">
                            {p.name}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500">
                            {p.sku} · Code: {code}
                          </div>
                        </div>
                        <svg
                          viewBox={`0 0 ${Math.max(110, pMax)} 34`}
                          className="h-8 w-28 shrink-0"
                        >
                          {pBars.map((b, i) => (
                            <rect
                              key={i}
                              x={b.x}
                              y="2"
                              width={b.width}
                              height="28"
                              fill="#0F172A"
                            />
                          ))}
                        </svg>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SALES & PRODUCT REPORTS */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Sales, Product &amp; Collection Reports
                  </h2>
                  <p className="text-xs text-slate-500">
                    Real-time revenue breakdown across hardware orders, service visits, UPI, and cash.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Download className="h-4 w-4" />
                  Export CSV Report
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Hardware Sales</div>
                  <div className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                    {formatINR(hardwareRevenue)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Service &amp; Install Revenue</div>
                  <div className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                    {formatINR(serviceRevenue)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Settled via UPI</div>
                  <div className="mt-1 font-mono text-xl font-semibold text-emerald-700 tabular-nums">
                    {formatINR(upiTotal)}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Settled via Cash</div>
                  <div className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                    {formatINR(cashTotal)}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="border-b border-slate-200 px-6 py-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Product Sales &amp; Stock Report
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-6 py-3 font-semibold">SKU</th>
                        <th className="px-4 py-3 font-semibold">Product</th>
                        <th className="px-4 py-3 font-semibold">Category</th>
                        <th className="px-4 py-3 font-semibold text-right">Units Sold</th>
                        <th className="px-4 py-3 font-semibold text-right">Revenue</th>
                        <th className="px-6 py-3 font-semibold text-right">Remaining Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {productReportRows.map(({ prod, unitsSold, revenue }) => (
                        <tr key={prod.id}>
                          <td className="px-6 py-3 font-mono font-semibold text-slate-900">
                            {prod.sku}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-800">
                            {prod.name}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {CATEGORY_LABELS[prod.category]}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-900">
                            {unitsSold}
                          </td>
                          <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-slate-900">
                            {formatINR(revenue)}
                          </td>
                          <td
                            className={`px-6 py-3 text-right font-mono tabular-nums ${
                              prod.stock <= 10 ? 'text-amber-700 font-semibold' : 'text-slate-700'
                            }`}
                          >
                            {prod.stock}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: STAFF MANAGEMENT */}
          {activeTab === 'staff' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Add Field Service Engineer
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Default Engineer App password: <span className="font-mono">pass123</span>
                </p>

                <form onSubmit={handleCreateStaff} className="mt-5 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Engineer Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Vigneshwaran S"
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98400 12345"
                      value={staffPhone}
                      onChange={(e) => setStaffPhone(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-brand focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      Technical Specialty
                    </label>
                    <input
                      type="text"
                      required
                      value={staffSpecialty}
                      onChange={(e) => setStaffSpecialty(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-brand focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-hover"
                  >
                    <UserPlus className="h-4 w-4" />
                    Add Engineer
                  </button>
                </form>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden lg:col-span-8">
                <div className="border-b border-slate-200 px-6 py-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    Service Team Roster &amp; Collections
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-6 py-3 font-semibold">Engineer</th>
                        <th className="px-4 py-3 font-semibold">Availability</th>
                        <th className="px-4 py-3 font-semibold text-right">Jobs</th>
                        <th className="px-4 py-3 font-semibold text-right">Cash</th>
                        <th className="px-6 py-3 font-semibold text-right">UPI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {state.staff.map((eng) => (
                        <tr key={eng.id}>
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-3">
                              {eng.photoUrl ? (
                                <img
                                  src={eng.photoUrl}
                                  alt={eng.name}
                                  className="h-8 w-8 rounded-full object-cover border border-slate-200 shrink-0"
                                />
                              ) : (
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 font-mono text-[11px] font-bold text-slate-700 shrink-0">
                                  {eng.name.slice(0, 2).toUpperCase()}
                                </div>
                              )}
                              <div>
                                <div className="font-semibold text-slate-900">
                                  {eng.name}{' '}
                                  <span className="font-mono text-[10px] text-slate-500">
                                    ({eng.employeeCode})
                                  </span>
                                </div>
                                <div className="text-slate-500">
                                  {eng.specialty} · {eng.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              aria-label={`Availability for ${eng.name}`}
                              value={eng.availability}
                              onChange={(e) =>
                                updateStaffAvailability(
                                  eng.id,
                                  e.target.value as EngineerAvailability
                                )
                              }
                              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800"
                            >
                              <option value="available">Available</option>
                              <option value="on_job">On Job</option>
                              <option value="off_duty">Off Duty</option>
                            </select>
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-900">
                            {eng.completedJobs}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-900">
                            {formatINR(eng.cashCollected)}
                          </td>
                          <td className="px-6 py-3.5 text-right font-mono tabular-nums text-slate-900">
                            {formatINR(eng.upiCollected)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
