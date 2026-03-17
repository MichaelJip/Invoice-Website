export interface InvoiceItem {
  id: string;
  name: string;
  qty: number;
  price: number;
  note?: string;
}

export interface PaymentMethod {
  id: string;
  label: string; // e.g. "SPAY a/n rayendraarts", "BCA a/n Margaretha"
  value: string; // account number / handle
}

export interface ShopSettings {
  shopName: string;
  logoBase64?: string; // base64 image
  qrisBase64?: string; // base64 QRIS image
  ownerName?: string;
  email?: string;
  phone?: string;
  sosmed?: string; // instagram/twitter handle or any
  primaryColor: string; // hex, default #C0392B
  secondaryColor: string; // hex, default #1A3B8B
  accentColor: string; // hex, default #F1C40F
  paymentMethods: PaymentMethod[];
  nextInvoiceNumber: number; // for auto-increment
  invoicePrefix: string; // e.g. "INV"
  deadlineDays: number; // default 3
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string; // ISO date string
  paymentDeadline: string; // ISO date string
  // ── Customer ──
  customerName: string;
  customerAddress?: string;
  customerPhone?: string;
  customerEmail?: string;
  pickupMethod: string; // "Pick Up (Day 1)", "Mail Order", etc.
  // ── Event / Metadata ──
  eventName?: string;   // e.g. "Comifuro 17", "Bazar Kampus"
  eventDate?: string;   // ISO date, e.g. "2026-03-16"
  boothName?: string;   // e.g. "Booth A-12", "Hall B"
  // ── Items & Notes ──
  items: InvoiceItem[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_SHOP_SETTINGS: ShopSettings = {
  shopName: "My Shop",
  primaryColor: "#C0392B",
  secondaryColor: "#1A3B8B",
  accentColor: "#F1C40F",
  paymentMethods: [],
  nextInvoiceNumber: 1,
  invoicePrefix: "INV",
  deadlineDays: 3,
};

export function calcGrandTotal(items: InvoiceItem[]): number {
  return items.reduce((sum, item) => sum + item.qty * item.price, 0);
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "decimal",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/ /g, "-");
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

export function todayISO(): string {
  return new Date().toISOString().split("T")[0];
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}
