import { useMemo, useState } from 'react';
import {
  BarChart3,
  Boxes,
  Check,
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
  X,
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

type StoreMobileTab = 'dispatch' | 'orders' | 'products' | 'barcodes' | 'reports';

export function StoreMobileApp() {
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

  const [tab, setTab] = useState<StoreMobileTab>('dispatch');
  const [reportsSubTab, setReportsSubTab] = useState<'sales' | 'staff'>('sales');
  const [taskFilter, setTaskFilter] = useState<'all' | ServiceStatus>('all');
  const [selectedEngineers, setSelectedEngineers] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  // Bottom sheets
  const [addProductSheet, setAddProductSheet] = useState(false);
  const [addStaffSheet, setAddStaffSheet] = useState(false);

  // Product onboarding state
  const [prodName, setProdName] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('thermal_printer');
  const [prodPrice, setProdPrice] = useState('7900');
  const [prodStock, setProdStock] = useState('10');
  const [prodSpecs, setProdSpecs] = useState('80mm · USB + LAN · 203 DPI');
  const [prodDesc, setProdDesc] = useState(
    'Store-verified commercial thermal unit ready for daily billing.'
  );
  const [prodImg, setProdImg] = useState(STUDIO_IMAGE_PRESETS[0].url);
  const [prodInstallEligible, setProdInstallEligible] = useState(true);

  // Store Barcode generator state
  const [bcCustomerId, setBcCustomerId] = useState(state.customers[0]?.id || '');
  const [bcModel, setBcModel] = useState('Deen TP-80 Pro POS Receipt Printer');
  const [bcCode, setBcCode] = useState('DEEN-MCH-99210');
  const [bcSelectedProductId, setBcSelectedProductId] = useState(
    state.products[0]?.id || ''
  );

  // Staff onboarding state
  const [staffName, setStaffName] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffSpecialty, setStaffSpecialty] = useState('POS & Barcode Printer Setup');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  };

  const pendingCount = state.serviceTasks.filter(
    (t) => t.status === 'pending_assignment'
  ).length;
  const activeCount = state.serviceTasks.filter(
    (t) => t.status === 'assigned' || t.status === 'in_progress'
  ).length;

  const hardwareRevenue = useMemo(
    () => state.orders.reduce((s, o) => s + o.subtotal, 0),
    [state.orders]
  );

  const serviceRevenue = useMemo(
    () => state.serviceTasks.reduce((s, t) => s + t.serviceFee, 0),
    [state.serviceTasks]
  );

  const totalRevenue = useMemo(() => {
    const orderTotal = state.orders.reduce((s, o) => s + o.totalAmount, 0);
    const standaloneService = state.serviceTasks
      .filter((t) => !t.orderId)
      .reduce((s, t) => s + t.serviceFee, 0);
    return orderTotal + standaloneService;
  }, [state.orders, state.serviceTasks]);

  const upiTotal = useMemo(() => {
    const ordUpi = state.orders
      .filter((o) => o.paymentStatus === 'paid_online' || o.paymentStatus === 'collected_upi')
      .reduce((s, o) => s + o.totalAmount, 0);
    const srvUpi = state.serviceTasks
      .filter(
        (t) =>
          !t.orderId &&
          (t.paymentStatus === 'paid_online' || t.paymentStatus === 'collected_upi')
      )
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

  const productReport = useMemo(() => {
    return state.products.map((p) => {
      let sold = 0;
      let rev = 0;
      for (const ord of state.orders) {
        for (const item of ord.items) {
          if (item.productId === p.id) {
            sold += item.qty;
            rev += item.qty * item.price;
          }
        }
      }
      return { p, sold, rev };
    });
  }, [state.products, state.orders]);

  const filteredTasks = useMemo(() => {
    if (taskFilter === 'all') return state.serviceTasks;
    return state.serviceTasks.filter((t) => t.status === taskFilter);
  }, [state.serviceTasks, taskFilter]);

  const bars = useMemo(() => generateBarcodeBars(bcCode), [bcCode]);
  const maxBarX =
    bars.length > 0 ? bars[bars.length - 1].x + bars[bars.length - 1].width : 120;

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
          setProdImg(canvas.toDataURL('image/jpeg', 0.8));
          notify('Product photo ready');
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddProduct = (e: React.FormEvent) => {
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
      imageUrl: prodImg || undefined,
      isInstallationEligible: prodInstallEligible,
    });
    setProdName('');
    setProdSku('');
    setAddProductSheet(false);
    notify('Product published to Customer Store');
  };

  const handleGenerateBarcode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bcCustomerId) return;
    const created = storeGenerateCustomerBarcode(bcCustomerId, bcModel, bcCode);
    if (created) {
      notify(`Barcode ${created.serialBarcode} linked to profile`);
      setBcCode(`DEEN-MCH-${Math.floor(10000 + Math.random() * 89999)}`);
    }
  };

  const handleCreateStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffPhone.trim()) return;
    addStaff({
      name: staffName,
      phone: staffPhone,
      specialty: staffSpecialty,
    });
    notify(`Added engineer ${staffName}`);
    setStaffName('');
    setStaffPhone('');
    setAddStaffSheet(false);
  };

  const handleExportCsv = () => {
    const header =
      'SKU,Product Name,Category,Unit Price,Units Sold,Sales Revenue,Remaining Stock\n';
    const body = productReport
      .map(
        ({ p, sold, rev }) =>
          `"${p.sku}","${p.name}","${CATEGORY_LABELS[p.category]}",${p.price},${sold},${rev},${p.stock}`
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

  return (
    <div className="relative flex h-full flex-col bg-slate-100 text-slate-900">
      {/* Native Store Manager App Bar */}
      <header className="flex items-center justify-between bg-header-tint px-4 py-3 text-white shrink-0">
        <div className="min-w-0">
          <div className="font-display text-[15px] font-bold tracking-tight leading-tight">
            Deen Store
          </div>
          <div className="text-[11px] text-white/75">
            Store Manager Console
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setReportsSubTab('staff');
              setTab('reports');
            }}
            aria-label="Open staff team"
            className="flex h-9 items-center gap-1.5 rounded-full bg-white/10 px-3 text-[11px] font-semibold text-white hover:bg-white/20"
          >
            <Users className="h-3.5 w-3.5" />
            <span>Team</span>
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              notify('Demo data restored');
            }}
            aria-label="Reset demo data"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </header>

      {toast && (
        <div className="mx-3 mt-2.5 flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs font-medium text-white shadow-md shrink-0">
          <Check className="h-4 w-4 text-emerald-400 shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {/* Main Scrollable App Viewport */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3.5">
        {/* Top Store Summary Strip */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200/70">
            <div className="text-[10px] font-medium text-slate-500">Total Sales</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
              {formatINR(totalRevenue)}
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200/70">
            <div className="text-[10px] font-medium text-slate-500">Pending</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-amber-700 tabular-nums">
              {pendingCount} jobs
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200/70">
            <div className="text-[10px] font-medium text-slate-500">Active Field</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-brand tabular-nums">
              {activeCount} visits
            </div>
          </div>
        </div>

        {/* TAB 1: SERVICE DISPATCH */}
        {tab === 'dispatch' && (
          <>
            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {(
                [
                  ['all', 'All Tickets'],
                  ['pending_assignment', 'Unassigned'],
                  ['assigned', 'Assigned'],
                  ['completed', 'Completed'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setTaskFilter(val)}
                  className={`h-8 rounded-full px-3 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    taskFilter === val
                      ? 'bg-brand text-white shadow-sm'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200/80'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {filteredTasks.length === 0 ? (
              <div className="rounded-2xl bg-white p-8 text-center text-xs text-slate-500 shadow-sm">
                No service tasks in this status.
              </div>
            ) : (
              filteredTasks.map((task) => {
                const chosenId =
                  selectedEngineers[task.id] ||
                  state.staff.find((s) => s.availability === 'available')?.id ||
                  state.staff[0]?.id ||
                  '';

                return (
                  <div
                    key={task.id}
                    className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] font-semibold text-brand">
                          {task.id}
                          {task.orderId ? ` · ${task.orderId}` : ''} ·{' '}
                          {task.type === 'installation' ? 'INSTALL' : 'SERVICE'}
                        </div>
                        <div className="mt-0.5 truncate text-xs font-bold text-slate-900">
                          {task.businessName}
                        </div>
                        <div className="text-[11px] font-medium text-slate-700">
                          {task.deviceModel}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold shrink-0 ${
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

                    <p className="rounded-xl bg-slate-50 p-2.5 text-[11px] text-slate-600">
                      {task.issueSummary}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>
                        {task.customerName} · {task.phone}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatINR(task.serviceFee)}
                      </span>
                    </div>

                    {task.status === 'pending_assignment' ? (
                      <div className="flex items-center gap-2 border-t border-slate-100 pt-2.5">
                        <select
                          aria-label={`Assign engineer to ${task.id}`}
                          value={chosenId}
                          onChange={(e) =>
                            setSelectedEngineers((prev) => ({
                              ...prev,
                              [task.id]: e.target.value,
                            }))
                          }
                          className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-2.5 text-[11px]"
                        >
                          {state.staff.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name} ({s.availability.replace('_', ' ')})
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            if (!chosenId) return;
                            assignEngineerToTask(task.id, chosenId);
                            notify(`OTP issued for ${task.id}`);
                          }}
                          className="h-10 rounded-xl bg-brand px-3.5 text-[11px] font-bold text-white hover:bg-brand-hover shrink-0"
                        >
                          Assign &amp; OTP
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px]">
                        <span className="text-slate-600">
                          Engineer:{' '}
                          <strong className="text-slate-900">
                            {task.assignedEngineerName}
                          </strong>
                        </span>
                        {task.otp && (
                          <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-white">
                            OTP {task.otp}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </>
        )}

        {/* TAB 2: ORDERS & LINKED SERVICES LEDGER */}
        {tab === 'orders' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5 text-xs">
              <span className="font-bold text-slate-900">
                Orders &amp; Payment Ledger ({state.orders.length})
              </span>
              <span className="text-[11px] text-slate-500">Order + Dispatch</span>
            </div>

            {state.orders.map((ord) => {
              const linkedSrv = state.serviceTasks.find((t) => t.orderId === ord.id);
              return (
                <div
                  key={ord.id}
                  className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-mono text-[11px] font-semibold text-slate-900">
                        {ord.id} ·{' '}
                        <span className="capitalize text-brand">
                          {ord.orderStatus.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-xs font-bold text-slate-900">
                        {ord.businessName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {ord.customerName} · {ord.phone}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {formatINR(ord.totalAmount)}
                      </div>
                      <div
                        className={`text-[10px] font-semibold ${
                          ord.paymentStatus === 'pending_cash'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {ord.paymentStatus.replace('_', ' ')}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-700">
                    {ord.items.map((i) => `${i.qty}× ${i.sku}`).join(', ')}
                    {ord.needsInstallation && (
                      <span className="ml-1.5 font-semibold text-brand">
                        + Installation{linkedSrv ? ` (${linkedSrv.id})` : ''}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                    <div className="text-[11px] text-slate-500">
                      {linkedSrv
                        ? linkedSrv.assignedEngineerName
                          ? `Eng: ${linkedSrv.assignedEngineerName}${linkedSrv.otp ? ` · OTP ${linkedSrv.otp}` : ''}`
                          : 'Awaiting engineer assignment'
                        : 'Direct supply order'}
                    </div>
                    <div className="flex items-center gap-2">
                      {ord.orderStatus === 'placed' && !ord.needsInstallation && (
                        <button
                          type="button"
                          onClick={() => {
                            markOrderDispatched(ord.id);
                            notify(`Marked ${ord.id} dispatched`);
                          }}
                          className="h-8 rounded-xl border border-slate-300 bg-white px-3 text-[11px] font-semibold text-slate-800"
                        >
                          Dispatch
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
                            className="h-8 rounded-xl bg-emerald-700 px-3 text-[11px] font-semibold text-white"
                          >
                            Settle Cash
                          </button>
                        )}
                      {ord.needsInstallation &&
                        linkedSrv?.status === 'pending_assignment' && (
                          <button
                            type="button"
                            onClick={() => setTab('dispatch')}
                            className="h-8 rounded-xl bg-brand px-3 text-[11px] font-semibold text-white"
                          >
                            Assign Engineer
                          </button>
                        )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: INVENTORY & PHOTO ONBOARDING */}
        {tab === 'products' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                Store Inventory ({state.products.length})
              </span>
              <button
                type="button"
                onClick={() => setAddProductSheet(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-xs font-semibold text-white shadow-sm"
              >
                <Plus className="h-4 w-4" />
                Onboard Product
              </button>
            </div>

            {state.products.map((prod) => (
              <div
                key={prod.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200/70"
              >
                <ProductVisual
                  product={prod}
                  className="h-14 w-16 shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-slate-900">
                    {prod.name}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                    {prod.sku} · {formatINR(prod.price)}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                    Stock: {prod.stock} units
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      updateProductStock(prod.id, prod.stock + 5);
                      notify(`Restocked ${prod.sku}`);
                    }}
                    className="h-9 rounded-xl border border-slate-300 bg-slate-50 px-2.5 text-[11px] font-bold text-slate-800 hover:bg-slate-100"
                  >
                    +5
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteProduct(prod.id);
                      notify(`Removed ${prod.sku}`);
                    }}
                    aria-label={`Delete ${prod.name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: STORE BARCODE GENERATOR (CUSTOMER + PRODUCT SKUS) */}
        {tab === 'barcodes' && (
          <div className="space-y-3.5">
            <form
              onSubmit={handleGenerateBarcode}
              className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 space-y-3"
            >
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Customer Machine Barcode Generator
                </div>
                <p className="text-[11px] text-slate-500">
                  Generate at Store source &amp; sync to Customer Profile.
                </p>
              </div>
              <select
                value={bcCustomerId}
                onChange={(e) => setBcCustomerId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
              >
                {state.customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.businessName} ({c.name})
                  </option>
                ))}
              </select>
              <select
                value={bcModel}
                onChange={(e) => setBcModel(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
              >
                {state.products
                  .filter((p) => p.category === 'thermal_printer')
                  .map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={bcCode}
                  onChange={(e) => setBcCode(e.target.value)}
                  className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 px-3 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setBcCode(`DEEN-MCH-${Math.floor(10000 + Math.random() * 89999)}`)
                  }
                  className="h-10 rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
                >
                  Randomize
                </button>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <svg
                  viewBox={`0 0 ${Math.max(120, maxBarX)} 48`}
                  className="h-12 w-full rounded bg-white p-1"
                >
                  {bars.map((b, i) => (
                    <rect
                      key={i}
                      x={b.x}
                      y="2"
                      width={b.width}
                      height="30"
                      fill="#0F172A"
                    />
                  ))}
                  <text
                    x={Math.max(120, maxBarX) / 2}
                    y="44"
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontSize="9"
                    fill="#0F172A"
                  >
                    {bcCode.toUpperCase()}
                  </text>
                </svg>
              </div>
              <button
                type="submit"
                className="h-11 w-full rounded-xl bg-brand text-xs font-bold text-white"
              >
                Generate &amp; Link to Customer Profile
              </button>
            </form>

            {/* Product SKU Barcodes */}
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 space-y-3">
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Product SKU Barcodes
                </div>
                <p className="text-[11px] text-slate-500">
                  Generate shelf &amp; box SKU barcodes.
                </p>
              </div>
              <div className="flex gap-2">
                <select
                  value={bcSelectedProductId}
                  onChange={(e) => setBcSelectedProductId(e.target.value)}
                  className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-2.5 text-[11px]"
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
                    if (code) notify(`Updated SKU code to ${code}`);
                  }}
                  className="h-10 rounded-xl bg-slate-900 px-3 text-[11px] font-bold text-white shrink-0"
                >
                  Generate
                </button>
              </div>
              <div className="divide-y divide-slate-100">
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
                      className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[11px] font-semibold text-slate-900">
                          {p.name}
                        </div>
                        <div className="font-mono text-[10px] text-slate-500">
                          {p.sku} · {code}
                        </div>
                      </div>
                      <svg
                        viewBox={`0 0 ${Math.max(110, pMax)} 30`}
                        className="h-7 w-20 shrink-0"
                      >
                        {pBars.map((b, i) => (
                          <rect
                            key={i}
                            x={b.x}
                            y="2"
                            width={b.width}
                            height="26"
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

        {/* TAB 5: REPORTS & STAFF MANAGEMENT */}
        {tab === 'reports' && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-200/80 p-1">
              <button
                type="button"
                onClick={() => setReportsSubTab('sales')}
                className={`h-9 rounded-xl text-xs font-semibold transition-colors ${
                  reportsSubTab === 'sales'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Sales &amp; CSV
              </button>
              <button
                type="button"
                onClick={() => setReportsSubTab('staff')}
                className={`h-9 rounded-xl text-xs font-semibold transition-colors ${
                  reportsSubTab === 'staff'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                Staff Team ({state.staff.length})
              </button>
            </div>

            {reportsSubTab === 'sales' ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">
                    Revenue Breakdown
                  </span>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3 text-[11px] font-semibold text-slate-800 shadow-sm ring-1 ring-slate-200"
                  >
                    <Download className="h-3.5 w-3.5 text-brand" />
                    Export CSV
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-200/70">
                    <div className="text-[10px] text-slate-500">Hardware Sales</div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {formatINR(hardwareRevenue)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-200/70">
                    <div className="text-[10px] text-slate-500">Service Revenue</div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {formatINR(serviceRevenue)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-200/70">
                    <div className="text-[10px] text-slate-500">Settled UPI</div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-emerald-700 tabular-nums">
                      {formatINR(upiTotal)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-200/70">
                    <div className="text-[10px] text-slate-500">Settled Cash</div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                      {formatINR(cashTotal)}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 space-y-2.5">
                  <div className="text-xs font-bold text-slate-900">
                    Product Sales &amp; Remaining Stock
                  </div>
                  <div className="divide-y divide-slate-100">
                    {productReport.map(({ p, sold, rev }) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0 text-[11px]"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-900">
                            {p.name}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500">
                            {p.sku} · Sold: {sold} · Stock: {p.stock}
                          </div>
                        </div>
                        <span className="font-mono font-bold text-slate-900 tabular-nums shrink-0">
                          {formatINR(rev)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">
                    Field Service Team ({state.staff.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setAddStaffSheet(true)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-xs font-semibold text-white shadow-sm"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Add Engineer
                  </button>
                </div>

                <div className="space-y-2.5">
                  {state.staff.map((eng) => (
                    <div
                      key={eng.id}
                      className="rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-slate-200/70 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {eng.photoUrl ? (
                            <img
                              src={eng.photoUrl}
                              alt={eng.name}
                              className="h-10 w-10 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft font-mono text-xs font-bold text-brand shrink-0">
                              {eng.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-slate-900">
                              {eng.name}{' '}
                              <span className="font-mono text-[10px] font-normal text-slate-500">
                                ({eng.employeeCode})
                              </span>
                            </div>
                            <div className="truncate text-[10px] text-slate-500">
                              {eng.specialty}
                            </div>
                            <div className="truncate font-mono text-[10px] text-slate-400">
                              {eng.email}
                            </div>
                          </div>
                        </div>
                        <select
                          aria-label={`Availability for ${eng.name}`}
                          value={eng.availability}
                          onChange={(e) =>
                            updateStaffAvailability(
                              eng.id,
                              e.target.value as EngineerAvailability
                            )
                          }
                          className="h-8 rounded-xl border border-slate-300 bg-slate-50 px-2 text-[10px] font-semibold shrink-0"
                        >
                          <option value="available">Available</option>
                          <option value="on_job">On Job</option>
                          <option value="off_duty">Off Duty</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2 text-[10px]">
                        <div>
                          <div className="text-slate-400">Jobs</div>
                          <div className="font-mono font-bold text-slate-900 tabular-nums">
                            {eng.completedJobs}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400">Cash</div>
                          <div className="font-mono font-bold text-slate-900 tabular-nums">
                            {formatINR(eng.cashCollected)}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-400">UPI</div>
                          <div className="font-mono font-bold text-slate-900 tabular-nums">
                            {formatINR(eng.upiCollected)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Material 3 Bottom Navigation Bar (5 clean destinations) */}
      <nav className="grid grid-cols-5 border-t border-slate-200 bg-white px-1 py-1.5 shrink-0">
        {(
          [
            ['dispatch', 'Dispatch', ClipboardList],
            ['orders', 'Orders', ShoppingCart],
            ['products', 'Stock', Boxes],
            ['barcodes', 'Barcode', ScanBarcode],
            ['reports', 'Reports', BarChart3],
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
                className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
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

      {/* ONBOARD PRODUCT BOTTOM SHEET */}
      {addProductSheet && (
        <div className="absolute inset-0 z-30 flex flex-col justify-end bg-slate-950/55 backdrop-blur-[1px]">
          <div className="max-h-[90%] overflow-y-auto rounded-t-3xl bg-white p-4 space-y-3">
            <div className="mx-auto h-1 w-10 rounded-full bg-slate-300" />
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="text-sm font-bold text-slate-900">
                Onboard New Product
              </h3>
              <button
                type="button"
                onClick={() => setAddProductSheet(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddProduct} className="space-y-2.5">
              <input
                type="text"
                required
                placeholder="Product Title (e.g. Deen TP-58 Printer)"
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="SKU (DEEN-TP58)"
                  value={prodSku}
                  onChange={(e) => setProdSku(e.target.value)}
                  className="h-10 rounded-xl border border-slate-300 px-3 font-mono text-xs"
                />
                <select
                  value={prodCategory}
                  onChange={(e) => {
                    const cat = e.target.value as ProductCategory;
                    setProdCategory(cat);
                    setProdInstallEligible(cat === 'thermal_printer');
                  }}
                  className="h-10 rounded-xl border border-slate-300 bg-white px-2.5 text-xs"
                >
                  <option value="thermal_printer">Thermal Printer</option>
                  <option value="barcode_label">Barcode Labels</option>
                  <option value="paper_roll">Paper Rolls</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  required
                  placeholder="Price ₹"
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                  className="h-10 rounded-xl border border-slate-300 px-3 font-mono text-xs"
                />
                <input
                  type="number"
                  min={0}
                  required
                  placeholder="Stock"
                  value={prodStock}
                  onChange={(e) => setProdStock(e.target.value)}
                  className="h-10 rounded-xl border border-slate-300 px-3 font-mono text-xs"
                />
              </div>
              <input
                type="text"
                value={prodSpecs}
                onChange={(e) => setProdSpecs(e.target.value)}
                placeholder="Technical Specs"
                className="h-10 w-full rounded-xl border border-slate-300 px-3 font-mono text-xs"
              />
              <textarea
                rows={2}
                value={prodDesc}
                onChange={(e) => setProdDesc(e.target.value)}
                placeholder="Description"
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
              />
              <div className="flex items-center gap-2">
                <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-700">
                  <ImagePlus className="h-4 w-4 text-brand" />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
                <select
                  value={prodImg}
                  onChange={(e) => setProdImg(e.target.value)}
                  className="h-10 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-2.5 text-xs"
                >
                  {STUDIO_IMAGE_PRESETS.map((preset) => (
                    <option key={preset.url} value={preset.url}>
                      Preset: {preset.label}
                    </option>
                  ))}
                  {prodImg.startsWith('data:') && (
                    <option value={prodImg}>Custom Photo</option>
                  )}
                </select>
              </div>
              {prodImg && (
                <div className="h-24 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  <img
                    src={prodImg}
                    alt="Product preview"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={prodInstallEligible}
                  onChange={(e) => setProdInstallEligible(e.target.checked)}
                  className="h-4 w-4 rounded accent-brand"
                />
                Offer on-site installation at checkout
              </label>
              <button
                type="submit"
                className="h-11 w-full rounded-xl bg-brand text-xs font-bold text-white"
              >
                Publish Product to Store
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD ENGINEER BOTTOM SHEET */}
      {addStaffSheet && (
        <div className="absolute inset-0 z-30 flex flex-col justify-end bg-slate-950/55 backdrop-blur-[1px]">
          <div className="rounded-t-3xl bg-white p-4 space-y-3">
            <div className="mx-auto h-1 w-10 rounded-full bg-slate-300" />
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Add Field Service Engineer
                </h3>
                <p className="text-[11px] text-slate-500">
                  Default login password: <span className="font-mono">pass123</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddStaffSheet(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateStaff} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Engineer Full Name"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              />
              <input
                type="tel"
                required
                placeholder="Mobile Number (+91 ...)"
                value={staffPhone}
                onChange={(e) => setStaffPhone(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Technical Specialty"
                value={staffSpecialty}
                onChange={(e) => setStaffSpecialty(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
              />
              <button
                type="submit"
                className="h-11 w-full rounded-xl bg-brand text-xs font-bold text-white"
              >
                Add Engineer to Roster
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
