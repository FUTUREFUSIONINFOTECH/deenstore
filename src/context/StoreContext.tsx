import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_STORE_STATE, normalizeProductImageUrl } from '../data/seedData';
import {
  CartItem,
  CustomerAccount,
  CustomerMachineBarcode,
  CustomerNotification,
  EngineerAvailability,
  Order,
  PaymentMethod,
  Product,
  ServiceTask,
  StaffEngineer,
  StoreState,
} from '../types';

const STORAGE_KEY = 'deen_store_demo_v1';
const AUTH_SESSION_KEY = 'deen_store_auth_v1';

interface PlaceOrderInput {
  customerName: string;
  businessName: string;
  phone: string;
  address: string;
  needsInstallation: boolean;
  paymentMethod: PaymentMethod;
}

interface CreateServiceRequestInput {
  customerName: string;
  businessName: string;
  phone: string;
  address: string;
  deviceModel: string;
  issueSummary: string;
  paymentMethod: 'online_upi' | 'cash_on_visit';
}

interface AddProductInput {
  name: string;
  sku: string;
  barcodeValue?: string;
  category: Product['category'];
  price: number;
  stock: number;
  specs: string;
  description: string;
  imageUrl?: string;
  isInstallationEligible: boolean;
}

interface AddStaffInput {
  name: string;
  phone: string;
  email?: string;
  specialty: string;
}

interface RegisterCustomerInput {
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  businessName: string;
  address: string;
}

interface StoreContextValue {
  state: StoreState;
  cart: CartItem[];
  currentCustomer: CustomerAccount | null;
  currentEngineer: StaffEngineer | null;
  registerCustomer: (input: RegisterCustomerInput) => { ok: boolean; error?: string };
  loginCustomerWithPassword: (identifier: string, password: string) => { ok: boolean; error?: string };
  loginCustomerWithOtp: (phone: string, otp: string) => { ok: boolean; error?: string };
  logoutCustomer: () => void;
  loginEngineer: (identifier: string, password: string) => { ok: boolean; error?: string };
  quickLoginEngineer: (engineerId: string) => void;
  logoutEngineer: () => void;
  updateEngineerProfile: (
    engineerId: string,
    updates: Partial<Pick<StaffEngineer, 'name' | 'phone' | 'specialty' | 'photoUrl' | 'availability'>>
  ) => void;
  storeGenerateCustomerBarcode: (
    customerId: string,
    modelName: string,
    customCode?: string
  ) => CustomerMachineBarcode | null;
  storeGenerateProductBarcode: (productId: string, customCode?: string) => string | null;
  addToCart: (productId: string, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (input: PlaceOrderInput) => Order | null;
  createServiceRequest: (input: CreateServiceRequestInput) => ServiceTask;
  addProduct: (input: AddProductInput) => void;
  updateProductStock: (productId: string, newStock: number) => void;
  deleteProduct: (productId: string) => void;
  addStaff: (input: AddStaffInput) => void;
  updateStaffAvailability: (staffId: string, availability: EngineerAvailability) => void;
  assignEngineerToTask: (taskId: string, engineerId: string) => void;
  markOrderDispatched: (orderId: string) => void;
  markOrderCashCollected: (orderId: string) => void;
  startEngineerTask: (taskId: string) => void;
  completeEngineerTask: (
    taskId: string,
    enteredOtp: string,
    collectionMethod: 'online_upi' | 'cash',
    notes: string
  ) => { ok: boolean; error?: string };
  markNotificationRead: (id: string) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function loadPersistedState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STORE_STATE;
    const parsed = JSON.parse(raw) as StoreState;
    if (
      !parsed ||
      !Array.isArray(parsed.products) ||
      !Array.isArray(parsed.customers) ||
      !Array.isArray(parsed.serviceTasks)
    ) {
      return INITIAL_STORE_STATE;
    }
    return {
      ...parsed,
      products: parsed.products.map((p) => ({
        ...p,
        imageUrl: normalizeProductImageUrl(p.imageUrl),
      })),
    };
  } catch {
    return INITIAL_STORE_STATE;
  }
}

function loadAuthSession(): { customerId: string | null; engineerId: string | null } {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) {
      return {
        customerId: INITIAL_STORE_STATE.customers[0].id,
        engineerId: null,
      };
    }
    return JSON.parse(raw) as { customerId: string | null; engineerId: string | null };
  } catch {
    return { customerId: INITIAL_STORE_STATE.customers[0].id, engineerId: null };
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(() => loadPersistedState());
  const [session, setSession] = useState<{ customerId: string | null; engineerId: string | null }>(
    () => loadAuthSession()
  );
  const [cart, setCart] = useState<CartItem[]>([
    { productId: 'prod-tp80', qty: 1 },
    { productId: 'prod-roll80', qty: 2 },
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota limits
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore quota limits
    }
  }, [session]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue) as StoreState);
        } catch {
          // Ignore malformed payload
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const currentCustomer =
    state.customers.find((c) => c.id === session.customerId) || null;
  const currentEngineer =
    state.staff.find((s) => s.id === session.engineerId) || null;

  const registerCustomer = (
    input: RegisterCustomerInput
  ): { ok: boolean; error?: string } => {
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanUser = input.username.trim().toLowerCase();
    const cleanPhone = input.phone.replace(/\D/g, '').slice(-10);

    if (!input.name.trim() || !cleanEmail || !cleanPhone || !input.password.trim()) {
      return { ok: false, error: 'All registration fields are required.' };
    }

    const exists = state.customers.some(
      (c) =>
        c.email.toLowerCase() === cleanEmail ||
        c.username.toLowerCase() === cleanUser ||
        c.phone.replace(/\D/g, '').slice(-10) === cleanPhone
    );
    if (exists) {
      return { ok: false, error: 'An account with this email, username, or phone already exists.' };
    }

    const newCustomer: CustomerAccount = {
      id: `cust-${Date.now()}`,
      name: input.name.trim(),
      username: cleanUser || cleanEmail.split('@')[0],
      email: cleanEmail,
      phone: cleanPhone,
      password: input.password.trim(),
      businessName: input.businessName.trim() || input.name.trim(),
      address: input.address.trim() || 'Coimbatore, Tamil Nadu',
      registeredMachines: [],
    };

    setState((prev) => ({
      ...prev,
      customers: [newCustomer, ...prev.customers],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: `Welcome, ${newCustomer.name}`,
          message:
            'Your Deen Store account is active. Store-generated machine barcodes and OTPs will appear here.',
          timestamp: new Date().toISOString(),
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    setSession((prev) => ({ ...prev, customerId: newCustomer.id }));
    return { ok: true };
  };

  const loginCustomerWithPassword = (
    identifier: string,
    password: string
  ): { ok: boolean; error?: string } => {
    const idClean = identifier.trim().toLowerCase();
    const match = state.customers.find(
      (c) =>
        (c.email.toLowerCase() === idClean ||
          c.username.toLowerCase() === idClean ||
          c.phone.replace(/\D/g, '').slice(-10) === idClean.replace(/\D/g, '').slice(-10)) &&
        c.password === password
    );
    if (!match) {
      return { ok: false, error: 'Invalid email/username or password.' };
    }
    setSession((prev) => ({ ...prev, customerId: match.id }));
    return { ok: true };
  };

  const loginCustomerWithOtp = (
    phone: string,
    otp: string
  ): { ok: boolean; error?: string } => {
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (digits.length < 10) {
      return { ok: false, error: 'Enter a valid 10-digit mobile number.' };
    }
    if (otp.trim() !== '1234') {
      return { ok: false, error: 'Incorrect OTP. Use demo OTP 1234.' };
    }

    const existing = state.customers.find(
      (c) => c.phone.replace(/\D/g, '').slice(-10) === digits
    );
    if (existing) {
      setSession((prev) => ({ ...prev, customerId: existing.id }));
      return { ok: true };
    }

    // Auto-create customer profile on first OTP sign-in
    const created: CustomerAccount = {
      id: `cust-${Date.now()}`,
      name: `Customer ${digits.slice(-4)}`,
      username: `user${digits.slice(-4)}`,
      email: `user${digits.slice(-4)}@customer.in`,
      phone: digits,
      password: 'otp-login',
      businessName: `Retail Store ${digits.slice(-4)}`,
      address: 'Coimbatore, Tamil Nadu',
      registeredMachines: [],
    };
    setState((prev) => ({
      ...prev,
      customers: [created, ...prev.customers],
    }));
    setSession((prev) => ({ ...prev, customerId: created.id }));
    return { ok: true };
  };

  const logoutCustomer = () => {
    setSession((prev) => ({ ...prev, customerId: null }));
  };

  const loginEngineer = (
    identifier: string,
    password: string
  ): { ok: boolean; error?: string } => {
    const clean = identifier.trim().toLowerCase();
    const match = state.staff.find(
      (s) =>
        (s.email.toLowerCase() === clean ||
          s.employeeCode.toLowerCase() === clean ||
          s.phone.replace(/\D/g, '').slice(-10) === clean.replace(/\D/g, '').slice(-10)) &&
        s.password === password
    );
    if (!match) {
      return { ok: false, error: 'Invalid Engineer ID/Email or Password.' };
    }
    setSession((prev) => ({ ...prev, engineerId: match.id }));
    return { ok: true };
  };

  const quickLoginEngineer = (engineerId: string) => {
    setSession((prev) => ({ ...prev, engineerId }));
  };

  const logoutEngineer = () => {
    setSession((prev) => ({ ...prev, engineerId: null }));
  };

  const updateEngineerProfile = (
    engineerId: string,
    updates: Partial<
      Pick<StaffEngineer, 'name' | 'phone' | 'specialty' | 'photoUrl' | 'availability'>
    >
  ) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === engineerId ? { ...s, ...updates } : s)),
      serviceTasks: prev.serviceTasks.map((t) =>
        t.assignedEngineerId === engineerId
          ? {
              ...t,
              assignedEngineerName: updates.name ?? t.assignedEngineerName,
              assignedEngineerPhone: updates.phone ?? t.assignedEngineerPhone,
            }
          : t
      ),
    }));
  };

  const storeGenerateCustomerBarcode = (
    customerId: string,
    modelName: string,
    customCode?: string
  ): CustomerMachineBarcode | null => {
    const customer = state.customers.find((c) => c.id === customerId);
    if (!customer) return null;

    const generatedCode =
      customCode?.trim().toUpperCase() ||
      `DEEN-MCH-${Math.floor(100000 + Math.random() * 899999)}`;
    const nowIso = new Date().toISOString();

    const machineEntry: CustomerMachineBarcode = {
      id: `mch-${Date.now()}`,
      serialBarcode: generatedCode,
      modelName: modelName.trim(),
      generatedAt: nowIso,
    };

    const notif: CustomerNotification = {
      id: `notif-${Date.now()}`,
      title: `Machine Barcode Linked to Profile`,
      message: `Store generated barcode ${generatedCode} for ${modelName} and synced it to ${customer.businessName}'s profile.`,
      timestamp: nowIso,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId
          ? { ...c, registeredMachines: [machineEntry, ...c.registeredMachines] }
          : c
      ),
      notifications: [notif, ...prev.notifications],
    }));

    return machineEntry;
  };

  const storeGenerateProductBarcode = (
    productId: string,
    customCode?: string
  ): string | null => {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod) return null;
    const code =
      customCode?.trim().toUpperCase() ||
      `890412${Math.floor(100000 + Math.random() * 899999)}`;
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, barcodeValue: code } : p
      ),
    }));
    return code;
  };

  const addToCart = (productId: string, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === productId);
      if (existing) {
        return prev.map((c) =>
          c.productId === productId ? { ...c, qty: c.qty + qty } : c
        );
      }
      return [...prev, { productId, qty }];
    });
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((c) => c.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.productId === productId ? { ...c, qty } : c))
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  };

  const clearCart = () => setCart([]);

  const placeOrder = (input: PlaceOrderInput): Order | null => {
    if (cart.length === 0) return null;

    const itemSnapshots = cart
      .map((ci) => {
        const prod = state.products.find((p) => p.id === ci.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          name: prod.name,
          sku: prod.sku,
          qty: ci.qty,
          price: prod.price,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (itemSnapshots.length === 0) return null;

    const subtotal = itemSnapshots.reduce((sum, item) => sum + item.price * item.qty, 0);
    const hasPrinter = itemSnapshots.some((item) => {
      const prod = state.products.find((p) => p.id === item.productId);
      return Boolean(prod?.isInstallationEligible);
    });
    const needsInstallation = input.needsInstallation && hasPrinter;
    const installationFee = needsInstallation ? 499 : 0;
    const totalAmount = subtotal + installationFee;

    const orderNum = 4083 + state.orders.length;
    const orderId = `ORD-${orderNum}`;
    const nowIso = new Date().toISOString();

    const newOrder: Order = {
      id: orderId,
      customerId: currentCustomer?.id,
      customerName: input.customerName.trim(),
      businessName: input.businessName.trim() || input.customerName.trim(),
      phone: input.phone.trim(),
      address: input.address.trim(),
      items: itemSnapshots,
      subtotal,
      installationFee,
      totalAmount,
      needsInstallation,
      paymentMethod: input.paymentMethod,
      paymentStatus: input.paymentMethod === 'online_upi' ? 'paid_online' : 'pending_cash',
      orderStatus: 'placed',
      createdAt: nowIso,
    };

    const newTasks: ServiceTask[] = [];
    const newMachines: CustomerMachineBarcode[] = [];
    if (hasPrinter) {
      const primaryPrinter =
        itemSnapshots.find((item) => {
          const prod = state.products.find((p) => p.id === item.productId);
          return prod?.isInstallationEligible;
        })?.name || itemSnapshots[0].name;

      newMachines.push({
        id: `mch-${Date.now()}`,
        serialBarcode: `DEEN-MCH-${orderNum}`,
        modelName: primaryPrinter,
        orderId,
        generatedAt: nowIso,
      });

      if (needsInstallation) {
        const taskNum = 901 + state.serviceTasks.length;
        newTasks.push({
          id: `SRV-${taskNum}`,
          type: 'installation',
          orderId,
          customerId: currentCustomer?.id,
          customerName: newOrder.customerName,
          businessName: newOrder.businessName,
          phone: newOrder.phone,
          address: newOrder.address,
          deviceModel: primaryPrinter,
          issueSummary: `On-site printer setup, USB/LAN driver configuration & test print for ${orderId}.`,
          serviceFee: installationFee,
          paymentMethod: input.paymentMethod === 'online_upi' ? 'online_upi' : 'cash_on_visit',
          paymentStatus:
            input.paymentMethod === 'online_upi' ? 'paid_online' : 'pending_collection',
          status: 'pending_assignment',
          createdAt: nowIso,
        });
      }
    }

    const newNotification: CustomerNotification = {
      id: `notif-${Date.now()}`,
      title: `Order ${orderId} Placed`,
      message: needsInstallation
        ? `Order confirmed (${input.paymentMethod === 'online_upi' ? 'Paid via UPI' : 'Cash on Delivery'}). Machine barcode DEEN-MCH-${orderNum} linked to profile & installation queued.`
        : `Order confirmed (${input.paymentMethod === 'online_upi' ? 'Paid via UPI' : 'Cash on Delivery'}). Preparing shipment from store.`,
      timestamp: nowIso,
      relatedId: orderId,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      products: prev.products.map((prod) => {
        const bought = itemSnapshots.find((i) => i.productId === prod.id);
        if (!bought) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - bought.qty) };
      }),
      customers: currentCustomer
        ? prev.customers.map((c) =>
            c.id === currentCustomer.id && newMachines.length > 0
              ? {
                  ...c,
                  registeredMachines: [...newMachines, ...c.registeredMachines],
                }
              : c
          )
        : prev.customers,
      orders: [newOrder, ...prev.orders],
      serviceTasks: [...newTasks, ...prev.serviceTasks],
      notifications: [newNotification, ...prev.notifications],
    }));

    setCart([]);
    return newOrder;
  };

  const createServiceRequest = (input: CreateServiceRequestInput): ServiceTask => {
    const nowIso = new Date().toISOString();
    const taskId = `SRV-${901 + state.serviceTasks.length}`;
    const serviceFee = 650;

    const newTask: ServiceTask = {
      id: taskId,
      type: 'service_repair',
      customerId: currentCustomer?.id,
      customerName: input.customerName.trim(),
      businessName: input.businessName.trim() || input.customerName.trim(),
      phone: input.phone.trim(),
      address: input.address.trim(),
      deviceModel: input.deviceModel.trim(),
      issueSummary: input.issueSummary.trim(),
      serviceFee,
      paymentMethod: input.paymentMethod,
      paymentStatus:
        input.paymentMethod === 'online_upi' ? 'paid_online' : 'pending_collection',
      status: 'pending_assignment',
      createdAt: nowIso,
    };

    const notif: CustomerNotification = {
      id: `notif-${Date.now()}`,
      title: `Service Ticket ${taskId} Created`,
      message: `Your repair request for ${input.deviceModel} has reached the Store Desk. You will be notified with your engineer details and verification OTP shortly.`,
      timestamp: nowIso,
      relatedId: taskId,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      serviceTasks: [newTask, ...prev.serviceTasks],
      notifications: [notif, ...prev.notifications],
    }));

    return newTask;
  };

  const addProduct = (input: AddProductInput) => {
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      name: input.name.trim(),
      sku: input.sku.trim().toUpperCase(),
      barcodeValue:
        input.barcodeValue?.trim().toUpperCase() ||
        `890412${Math.floor(100000 + Math.random() * 899999)}`,
      category: input.category,
      price: Math.max(1, Math.round(input.price)),
      stock: Math.max(0, Math.round(input.stock)),
      specs: input.specs.trim(),
      description: input.description.trim(),
      imageUrl: input.imageUrl,
      illustrationType: input.imageUrl
        ? undefined
        : input.category === 'thermal_printer'
          ? 'pocket_printer'
          : 'shipping_label',
      isInstallationEligible: input.isInstallationEligible,
    };

    setState((prev) => ({
      ...prev,
      products: [newProduct, ...prev.products],
    }));
  };

  const updateProductStock = (productId: string, newStock: number) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, newStock) } : p
      ),
    }));
  };

  const deleteProduct = (productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  };

  const addStaff = (input: AddStaffInput) => {
    const code = `ENG-${101 + state.staff.length}`;
    const cleanSlug = input.name.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    const newMember: StaffEngineer = {
      id: `eng-${Date.now()}`,
      employeeCode: code,
      name: input.name.trim(),
      email: input.email?.trim() || `${cleanSlug || 'engineer'}@deenstore.in`,
      password: 'pass123',
      phone: input.phone.trim(),
      specialty: input.specialty.trim(),
      availability: 'available',
      completedJobs: 0,
      cashCollected: 0,
      upiCollected: 0,
    };
    setState((prev) => ({
      ...prev,
      staff: [...prev.staff, newMember],
    }));
  };

  const updateStaffAvailability = (staffId: string, availability: EngineerAvailability) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) =>
        s.id === staffId ? { ...s, availability } : s
      ),
    }));
  };

  const assignEngineerToTask = (taskId: string, engineerId: string) => {
    const engineer = state.staff.find((s) => s.id === engineerId);
    const task = state.serviceTasks.find((t) => t.id === taskId);
    if (!engineer || !task) return;

    const generatedOtp = task.otp || String(Math.floor(1000 + Math.random() * 9000));
    const nowIso = new Date().toISOString();

    const notif: CustomerNotification = {
      id: `notif-${Date.now()}`,
      title: `Engineer Assigned to ${taskId}`,
      message: `${engineer.name} (${engineer.phone}) has been assigned for your ${task.type === 'installation' ? 'installation' : 'service visit'}. Share OTP ${generatedOtp} only after work is completed.`,
      timestamp: nowIso,
      relatedId: taskId,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      serviceTasks: prev.serviceTasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              assignedEngineerId: engineer.id,
              assignedEngineerName: engineer.name,
              assignedEngineerPhone: engineer.phone,
              otp: generatedOtp,
              status: 'assigned',
            }
          : t
      ),
      staff: prev.staff.map((s) =>
        s.id === engineerId ? { ...s, availability: 'on_job' } : s
      ),
      orders: task.orderId
        ? prev.orders.map((o) =>
            o.id === task.orderId ? { ...o, orderStatus: 'dispatched' } : o
          )
        : prev.orders,
      notifications: [notif, ...prev.notifications],
    }));
  };

  const markOrderDispatched = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, orderStatus: 'dispatched' } : o
      ),
    }));
  };

  const markOrderCashCollected = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, paymentStatus: 'collected_cash', orderStatus: 'completed' }
          : o
      ),
    }));
  };

  const startEngineerTask = (taskId: string) => {
    const task = state.serviceTasks.find((t) => t.id === taskId);
    if (!task) return;
    const nowIso = new Date().toISOString();

    const notif: CustomerNotification = {
      id: `notif-${Date.now()}`,
      title: `${task.assignedEngineerName || 'Engineer'} is On-Site (${taskId})`,
      message: `Your engineer has arrived and started work on ${task.deviceModel}. Keep OTP ${task.otp} ready for final confirmation.`,
      timestamp: nowIso,
      relatedId: taskId,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      serviceTasks: prev.serviceTasks.map((t) =>
        t.id === taskId ? { ...t, status: 'in_progress' } : t
      ),
      notifications: [notif, ...prev.notifications],
    }));
  };

  const completeEngineerTask = (
    taskId: string,
    enteredOtp: string,
    collectionMethod: 'online_upi' | 'cash',
    notes: string
  ): { ok: boolean; error?: string } => {
    const task = state.serviceTasks.find((t) => t.id === taskId);
    if (!task) return { ok: false, error: 'Task not found.' };

    if (!task.otp || enteredOtp.trim() !== task.otp) {
      return {
        ok: false,
        error: 'OTP does not match the customer verification code. Please check with the customer.',
      };
    }

    const nowIso = new Date().toISOString();
    const alreadyPaidOnline = task.paymentStatus === 'paid_online';
    const nextPaymentStatus = alreadyPaidOnline
      ? 'paid_online'
      : collectionMethod === 'online_upi'
        ? 'collected_upi'
        : 'collected_cash';

    const collectedAmount = alreadyPaidOnline ? 0 : task.serviceFee;

    const linkedOrder = task.orderId
      ? state.orders.find((o) => o.id === task.orderId)
      : undefined;
    const codOrderPending =
      linkedOrder && linkedOrder.paymentStatus === 'pending_cash'
        ? linkedOrder.subtotal
        : 0;
    const totalCollectedNow = collectedAmount + codOrderPending;

    const notif: CustomerNotification = {
      id: `notif-${Date.now()}`,
      title: `${task.type === 'installation' ? 'Installation' : 'Service'} Completed (${taskId})`,
      message: `OTP verified by ${task.assignedEngineerName || 'Engineer'}. Payment status: ${
        nextPaymentStatus === 'paid_online'
          ? 'Pre-paid Online'
          : nextPaymentStatus === 'collected_upi'
            ? 'Settled via UPI QR'
            : 'Settled via Cash'
      }.`,
      timestamp: nowIso,
      relatedId: taskId,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      serviceTasks: prev.serviceTasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'completed',
              paymentStatus: nextPaymentStatus,
              engineerNotes: notes.trim() || 'Completed and tested cleanly.',
              completedAt: nowIso,
            }
          : t
      ),
      orders: task.orderId
        ? prev.orders.map((o) =>
            o.id === task.orderId
              ? {
                  ...o,
                  orderStatus: 'completed',
                  paymentStatus:
                    o.paymentStatus === 'paid_online'
                      ? 'paid_online'
                      : collectionMethod === 'online_upi'
                        ? 'collected_upi'
                        : 'collected_cash',
                }
              : o
          )
        : prev.orders,
      staff: prev.staff.map((s) =>
        s.id === task.assignedEngineerId
          ? {
              ...s,
              availability: 'available',
              completedJobs: s.completedJobs + 1,
              cashCollected:
                collectionMethod === 'cash'
                  ? s.cashCollected + totalCollectedNow
                  : s.cashCollected,
              upiCollected:
                collectionMethod === 'online_upi'
                  ? s.upiCollected + totalCollectedNow
                  : s.upiCollected,
            }
          : s
      ),
      notifications: [notif, ...prev.notifications],
    }));

    return { ok: true };
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  };

  const resetDemoData = () => {
    setState(INITIAL_STORE_STATE);
    setSession({
      customerId: INITIAL_STORE_STATE.customers[0].id,
      engineerId: null,
    });
    setCart([
      { productId: 'prod-tp80', qty: 1 },
      { productId: 'prod-roll80', qty: 2 },
    ]);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STORE_STATE));
    } catch {
      // Ignore storage error
    }
  };

  return (
    <StoreContext.Provider
      value={{
        state,
        cart,
        currentCustomer,
        currentEngineer,
        registerCustomer,
        loginCustomerWithPassword,
        loginCustomerWithOtp,
        logoutCustomer,
        loginEngineer,
        quickLoginEngineer,
        logoutEngineer,
        updateEngineerProfile,
        storeGenerateCustomerBarcode,
        storeGenerateProductBarcode,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        placeOrder,
        createServiceRequest,
        addProduct,
        updateProductStock,
        deleteProduct,
        addStaff,
        updateStaffAvailability,
        assignEngineerToTask,
        markOrderDispatched,
        markOrderCashCollected,
        startEngineerTask,
        completeEngineerTask,
        markNotificationRead,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
