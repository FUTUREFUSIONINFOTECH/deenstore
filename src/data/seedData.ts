import { StoreState } from '../types';
import heroWorkspaceImg from '../assets/images/hero_thermal_workspace_1797239140223.jpg';
import posPrinterImg from '../assets/images/product_pos_printer_1797239139902.jpg';
import barcodePrinterImg from '../assets/images/product_barcode_printer_1797239140766.jpg';
import barcodeLabelsImg from '../assets/images/product_barcode_labels_1797239140231.jpg';
import paperRollsImg from '../assets/images/product_paper_rolls_1797239140240.jpg';

export const HERO_IMAGE_URL = heroWorkspaceImg;

export const STUDIO_IMAGE_PRESETS: { label: string; url: string }[] = [
  { label: 'POS Receipt Printer', url: posPrinterImg },
  { label: 'Desktop Barcode Printer', url: barcodePrinterImg },
  { label: 'Thermal Barcode Labels', url: barcodeLabelsImg },
  { label: 'Thermal Paper Rolls', url: paperRollsImg },
];

const LEGACY_ASSET_MAP: Record<string, string> = {
  'hero_thermal_workspace_1797239140223.jpg': heroWorkspaceImg,
  'product_pos_printer_1797239139902.jpg': posPrinterImg,
  'product_barcode_printer_1797239140766.jpg': barcodePrinterImg,
  'product_barcode_labels_1797239140231.jpg': barcodeLabelsImg,
  'product_paper_rolls_1797239140240.jpg': paperRollsImg,
};

export function normalizeProductImageUrl(url?: string): string | undefined {
  if (!url) return url;
  if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const filename = url.split('/').pop()?.split('?')[0];
  if (filename && LEGACY_ASSET_MAP[filename]) {
    return LEGACY_ASSET_MAP[filename];
  }
  return url;
}

export const CATEGORY_LABELS: Record<string, string> = {
  all: 'All Supplies',
  thermal_printer: 'Thermal Printers',
  barcode_label: 'Barcode Labels',
  paper_roll: 'Paper Rolls',
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const INITIAL_STORE_STATE: StoreState = {
  products: [
    {
      id: 'prod-tp80',
      name: 'Deen TP-80 Pro POS Receipt Printer',
      sku: 'DEEN-TP80-PRO',
      barcodeValue: '890412008011',
      category: 'thermal_printer',
      price: 8450,
      stock: 14,
      specs: '80mm Width · 260mm/s · USB + LAN + Auto-Cutter',
      description:
        'High-speed direct thermal billing printer engineered for retail counters, cafes, and pharmacies with a 1.5M-cut rotary blade.',
      imageUrl: posPrinterImg,
      isInstallationEligible: true,
    },
    {
      id: 'prod-bl420',
      name: 'Deen BL-420 Desktop Barcode Printer',
      sku: 'DEEN-BL420-TT',
      barcodeValue: '890412004202',
      category: 'thermal_printer',
      price: 13900,
      stock: 9,
      specs: '203 DPI · 108mm Max Width · Direct & Thermal Transfer',
      description:
        'Dual-mode barcode and shipping label printer with optical gap sensor, supporting die-cut rolls up to 127mm OD.',
      imageUrl: barcodePrinterImg,
      isInstallationEligible: true,
    },
    {
      id: 'prod-lbl5025',
      name: 'Direct Thermal Barcode Labels (50×25mm)',
      sku: 'LBL-DT-5025',
      barcodeValue: '890412005025',
      category: 'barcode_label',
      price: 420,
      stock: 64,
      specs: '2,000 Labels/Roll · 2-Up · Strong Acrylic Adhesive',
      description:
        'Smudge-resistant matte white thermal barcode stickers ideal for apparel tags, grocery SKUs, and pharmacy vials.',
      imageUrl: barcodeLabelsImg,
      isInstallationEligible: false,
    },
    {
      id: 'prod-roll80',
      name: '80mm × 80m BPA-Free Thermal Paper Rolls (Box of 10)',
      sku: 'PPR-8080-10PK',
      barcodeValue: '890412008080',
      category: 'paper_roll',
      price: 780,
      stock: 48,
      specs: '55 GSM · 12mm Black Core · 7-Year Image Retention',
      description:
        'Lint-free high-sensitivity thermal receipt rolls coated to preserve printhead life and deliver crisp dark typography.',
      imageUrl: paperRollsImg,
      isInstallationEligible: false,
    },
    {
      id: 'prod-m58',
      name: 'Deen M58 Bluetooth Mobile Receipt Printer',
      sku: 'DEEN-M58-BT',
      barcodeValue: '890412005805',
      category: 'thermal_printer',
      price: 4200,
      stock: 11,
      specs: '58mm Width · Bluetooth 5.0 + USB-C · 2600mAh Battery',
      description:
        'Pocket-sized field billing printer built for van sales, delivery fleets, and portable ticket printing.',
      illustrationType: 'pocket_printer',
      isInstallationEligible: true,
    },
    {
      id: 'prod-lbl100',
      name: '100×150mm Courier Shipping Labels (500/Roll)',
      sku: 'LBL-SHP-4X6',
      barcodeValue: '890412001015',
      category: 'barcode_label',
      price: 560,
      stock: 37,
      specs: 'Waterproof Top-Coat · Perforated Liner · 25mm Core',
      description:
        'Standard 4×6 e-commerce shipping and warehouse pallet labels compatible with all 4-inch thermal label printers.',
      illustrationType: 'shipping_label',
      isInstallationEligible: false,
    },
  ],
  customers: [
    {
      id: 'cust-senthil',
      name: 'Senthil Nathan',
      username: 'senthil',
      email: 'senthil@freshbrew.in',
      phone: '9894011208',
      password: 'password123',
      businessName: 'Fresh Brew Roastery & Cafe',
      address: '142 Avinashi Road, Peelamedu, Coimbatore 641004',
      registeredMachines: [
        {
          id: 'mch-1',
          serialBarcode: 'DEEN-MCH-TP80-4081',
          modelName: 'Deen TP-80 Pro POS Receipt Printer',
          orderId: 'ORD-4081',
          generatedAt: '2026-12-14T08:46:00.000Z',
        },
      ],
    },
    {
      id: 'cust-meenakshi',
      name: 'Meenakshi Sundaram',
      username: 'meenakshi',
      email: 'meenakshi@lakshmimed.in',
      phone: '9842277031',
      password: 'password123',
      businessName: 'Sri Lakshmi Medicals',
      address: '28 Cross Cut Road, Gandhipuram, Coimbatore 641012',
      registeredMachines: [
        {
          id: 'mch-2',
          serialBarcode: 'DEEN-MCH-BL420-4082',
          modelName: 'Deen BL-420 Desktop Barcode Printer',
          orderId: 'ORD-4082',
          generatedAt: '2026-12-13T14:25:00.000Z',
        },
      ],
    },
  ],
  staff: [
    {
      id: 'eng-arun',
      employeeCode: 'ENG-101',
      name: 'Arun Kumar',
      email: 'arun@deenstore.in',
      password: 'pass123',
      phone: '+91 98401 22410',
      specialty: 'POS Counters & LAN Thermal Setup',
      availability: 'on_job',
      completedJobs: 18,
      cashCollected: 4250,
      upiCollected: 7800,
    },
    {
      id: 'eng-karthik',
      employeeCode: 'ENG-102',
      name: 'Karthik Raj',
      email: 'karthik@deenstore.in',
      password: 'pass123',
      phone: '+91 97890 55102',
      specialty: 'Barcode Calibration & Driver Setup',
      availability: 'available',
      completedJobs: 24,
      cashCollected: 3100,
      upiCollected: 9400,
    },
    {
      id: 'eng-priya',
      employeeCode: 'ENG-103',
      name: 'Priya Dharshini',
      email: 'priya@deenstore.in',
      password: 'pass123',
      phone: '+91 99412 88319',
      specialty: 'Printhead & Auto-Cutter Repair',
      availability: 'available',
      completedJobs: 15,
      cashCollected: 1950,
      upiCollected: 5600,
    },
  ],
  orders: [
    {
      id: 'ORD-4081',
      customerId: 'cust-senthil',
      customerName: 'Senthil Nathan',
      businessName: 'Fresh Brew Roastery & Cafe',
      phone: '9894011208',
      address: '142 Avinashi Road, Peelamedu, Coimbatore 641004',
      items: [
        {
          productId: 'prod-tp80',
          name: 'Deen TP-80 Pro POS Receipt Printer',
          sku: 'DEEN-TP80-PRO',
          qty: 1,
          price: 8450,
        },
        {
          productId: 'prod-roll80',
          name: '80mm × 80m BPA-Free Thermal Paper Rolls (Box of 10)',
          sku: 'PPR-8080-10PK',
          qty: 2,
          price: 780,
        },
      ],
      subtotal: 10010,
      installationFee: 499,
      totalAmount: 10509,
      needsInstallation: true,
      paymentMethod: 'online_upi',
      paymentStatus: 'paid_online',
      orderStatus: 'placed',
      createdAt: '2026-12-14T08:45:00.000Z',
    },
    {
      id: 'ORD-4082',
      customerId: 'cust-meenakshi',
      customerName: 'Meenakshi Sundaram',
      businessName: 'Sri Lakshmi Medicals',
      phone: '9842277031',
      address: '28 Cross Cut Road, Gandhipuram, Coimbatore 641012',
      items: [
        {
          productId: 'prod-bl420',
          name: 'Deen BL-420 Desktop Barcode Printer',
          sku: 'DEEN-BL420-TT',
          qty: 1,
          price: 13900,
        },
        {
          productId: 'prod-lbl5025',
          name: 'Direct Thermal Barcode Labels (50×25mm)',
          sku: 'LBL-DT-5025',
          qty: 3,
          price: 420,
        },
      ],
      subtotal: 15160,
      installationFee: 0,
      totalAmount: 15160,
      needsInstallation: false,
      paymentMethod: 'cash_on_delivery',
      paymentStatus: 'collected_cash',
      orderStatus: 'completed',
      createdAt: '2026-12-13T14:20:00.000Z',
    },
  ],
  serviceTasks: [
    {
      id: 'SRV-901',
      type: 'installation',
      orderId: 'ORD-4081',
      customerId: 'cust-senthil',
      customerName: 'Senthil Nathan',
      businessName: 'Fresh Brew Roastery & Cafe',
      phone: '9894011208',
      address: '142 Avinashi Road, Peelamedu, Coimbatore 641004',
      deviceModel: 'Deen TP-80 Pro POS Receipt Printer',
      issueSummary: 'New counter POS USB/LAN driver installation & receipt template test.',
      serviceFee: 499,
      paymentMethod: 'online_upi',
      paymentStatus: 'paid_online',
      status: 'pending_assignment',
      createdAt: '2026-12-14T08:45:00.000Z',
    },
    {
      id: 'SRV-902',
      type: 'service_repair',
      customerId: 'cust-senthil',
      customerName: 'Senthil Nathan',
      businessName: 'Fresh Brew Roastery & Cafe',
      phone: '9894011208',
      address: '142 Avinashi Road, Peelamedu, Coimbatore 641004',
      deviceModel: 'Deen BL-420 Desktop Barcode Printer',
      issueSummary: 'Printhead density fading on left edge & barcode gap sensor calibration needed.',
      serviceFee: 650,
      paymentMethod: 'cash_on_visit',
      paymentStatus: 'pending_collection',
      assignedEngineerId: 'eng-arun',
      assignedEngineerName: 'Arun Kumar',
      assignedEngineerPhone: '+91 98401 22410',
      otp: '4829',
      status: 'assigned',
      createdAt: '2026-12-14T09:15:00.000Z',
    },
    {
      id: 'SRV-903',
      type: 'installation',
      orderId: 'ORD-4082',
      customerId: 'cust-meenakshi',
      customerName: 'Meenakshi Sundaram',
      businessName: 'Sri Lakshmi Medicals',
      phone: '9842277031',
      address: '28 Cross Cut Road, Gandhipuram, Coimbatore 641012',
      deviceModel: 'Deen BL-420 Desktop Barcode Printer',
      issueSummary: 'Pharmacy batch barcode setup (50×25mm) and billing software sync.',
      serviceFee: 499,
      paymentMethod: 'online_upi',
      paymentStatus: 'collected_upi',
      assignedEngineerId: 'eng-karthik',
      assignedEngineerName: 'Karthik Raj',
      assignedEngineerPhone: '+91 97890 55102',
      otp: '7194',
      status: 'completed',
      engineerNotes: 'Calibrated 50×25mm gap sensor and verified test batch prints.',
      createdAt: '2026-12-13T14:30:00.000Z',
      completedAt: '2026-12-13T16:40:00.000Z',
    },
  ],
  notifications: [
    {
      id: 'notif-1',
      title: 'Engineer Assigned to SRV-902',
      message:
        'Arun Kumar (+91 98401 22410) is assigned for your BL-420 service visit. Share OTP 4829 only after service is completed.',
      timestamp: '2026-12-14T09:20:00.000Z',
      relatedId: 'SRV-902',
      read: false,
    },
    {
      id: 'notif-2',
      title: 'Machine Barcode Issued by Store',
      message:
        'Store generated machine barcode DEEN-MCH-TP80-4081 and linked it to your Customer Profile.',
      timestamp: '2026-12-14T08:46:00.000Z',
      relatedId: 'ORD-4081',
      read: true,
    },
  ],
};

/**
 * Deterministically converts any text string into crisp barcode bar widths for SVG preview.
 */
export function generateBarcodeBars(text: string): { x: number; width: number }[] {
  const safe = (text || 'DEEN-89012').trim().toUpperCase();
  const bars: { x: number; width: number }[] = [];
  let cursor = 0;

  bars.push({ x: cursor, width: 2.2 });
  cursor += 3.8;
  bars.push({ x: cursor, width: 1.2 });
  cursor += 2.8;
  bars.push({ x: cursor, width: 2.2 });
  cursor += 4.2;

  for (let i = 0; i < safe.length; i++) {
    const code = safe.charCodeAt(i);
    const pattern = [
      ((code >> 0) & 1) ? 2.4 : 1.1,
      ((code >> 1) & 1) ? 2.1 : 1.2,
      ((code >> 2) & 1) ? 2.6 : 1.1,
      ((code >> 3) & 1) ? 1.9 : 1.1,
    ];
    for (let j = 0; j < pattern.length; j++) {
      const w = pattern[j];
      bars.push({ x: cursor, width: w });
      const space = ((code + j) % 2 === 0) ? 1.5 : 2.3;
      cursor += w + space;
    }
  }

  bars.push({ x: cursor, width: 2.2 });
  cursor += 3.8;
  bars.push({ x: cursor, width: 1.2 });
  cursor += 2.8;
  bars.push({ x: cursor, width: 2.6 });

  return bars;
}
