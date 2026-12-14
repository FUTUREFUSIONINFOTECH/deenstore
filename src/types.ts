export type PortalView = 'customer' | 'store' | 'engineer';

export type ProductCategory = 'thermal_printer' | 'barcode_label' | 'paper_roll';

export type PaymentMethod = 'online_upi' | 'cash_on_delivery';

export type PaymentStatus =
  | 'paid_online'
  | 'pending_cash'
  | 'pending_collection'
  | 'collected_cash'
  | 'collected_upi';

export type ServiceType = 'installation' | 'service_repair';

export type ServiceStatus =
  | 'pending_assignment'
  | 'assigned'
  | 'in_progress'
  | 'completed';

export type EngineerAvailability = 'available' | 'on_job' | 'off_duty';

export interface CustomerMachineBarcode {
  id: string;
  serialBarcode: string;
  modelName: string;
  orderId?: string;
  generatedAt: string;
}

export interface CustomerAccount {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  businessName: string;
  address: string;
  registeredMachines: CustomerMachineBarcode[];
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcodeValue?: string;
  category: ProductCategory;
  price: number;
  stock: number;
  specs: string;
  description: string;
  imageUrl?: string;
  illustrationType?: 'pocket_printer' | 'shipping_label';
  isInstallationEligible: boolean;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  sku: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  customerId?: string;
  customerName: string;
  businessName: string;
  phone: string;
  address: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  installationFee: number;
  totalAmount: number;
  needsInstallation: boolean;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: 'placed' | 'dispatched' | 'completed';
  createdAt: string;
}

export interface StaffEngineer {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  specialty: string;
  photoUrl?: string;
  availability: EngineerAvailability;
  completedJobs: number;
  cashCollected: number;
  upiCollected: number;
}

export interface ServiceTask {
  id: string;
  type: ServiceType;
  orderId?: string;
  customerId?: string;
  customerName: string;
  businessName: string;
  phone: string;
  address: string;
  deviceModel: string;
  issueSummary: string;
  serviceFee: number;
  paymentMethod: 'online_upi' | 'cash_on_visit';
  paymentStatus: PaymentStatus;
  assignedEngineerId?: string;
  assignedEngineerName?: string;
  assignedEngineerPhone?: string;
  otp?: string;
  status: ServiceStatus;
  engineerNotes?: string;
  createdAt: string;
  completedAt?: string;
}

export interface CustomerNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  relatedId?: string;
  read: boolean;
}

export interface StoreState {
  products: Product[];
  customers: CustomerAccount[];
  orders: Order[];
  staff: StaffEngineer[];
  serviceTasks: ServiceTask[];
  notifications: CustomerNotification[];
}
