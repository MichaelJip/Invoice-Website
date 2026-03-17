"use client";
import * as XLSX from "xlsx";
import { Invoice, InvoiceItem, calcGrandTotal } from "../types/invoice";

export function exportInvoicesToExcel(invoices: Invoice[], filename = "invoices.xlsx") {
  const rows = buildRows(invoices);
  const ws = XLSX.utils.json_to_sheet(rows);
  ws["!cols"] = defaultColWidths();
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Invoices");
  XLSX.writeFile(wb, filename);
}

export function exportInvoicesToCsv(invoices: Invoice[], filename = "invoices.csv") {
  const rows = buildRows(invoices);
  const ws = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(ws);
  downloadText(csv, filename, "text/csv;charset=utf-8;");
}

function buildRows(invoices: Invoice[]): Record<string, unknown>[] {
  const rows: Record<string, unknown>[] = [];

  for (const inv of invoices) {
    const grandTotal = calcGrandTotal(inv.items);

    if (inv.items.length === 0) {
      rows.push(invoiceRow(inv, null, grandTotal, true));
    } else {
      inv.items.forEach((item, idx) => {
        const isFirst = idx === 0;
        rows.push(invoiceRow(inv, item, grandTotal, isFirst));
      });
    }
  }

  return rows;
}

function invoiceRow(
  inv: Invoice,
  item: InvoiceItem | null,
  grandTotal: number,
  isFirst: boolean
): Record<string, unknown> {
  return {
    InvoiceNumber:   isFirst ? inv.invoiceNumber           : "",
    InvoiceDate:     isFirst ? inv.invoiceDate             : "",
    PaymentDeadline: isFirst ? inv.paymentDeadline         : "",
    EventName:       isFirst ? (inv.eventName  ?? "")      : "",
    EventDate:       isFirst ? (inv.eventDate  ?? "")      : "",
    BoothName:       isFirst ? (inv.boothName  ?? "")      : "",
    CustomerName:    isFirst ? inv.customerName            : "",
    CustomerAddress: isFirst ? (inv.customerAddress ?? "") : "",
    CustomerPhone:   isFirst ? (inv.customerPhone  ?? "")  : "",
    CustomerEmail:   isFirst ? (inv.customerEmail  ?? "")  : "",
    PickupMethod:    isFirst ? inv.pickupMethod            : "",
    ItemName:     item?.name  ?? "",
    ItemQty:      item?.qty   ?? "",
    ItemPrice:    item?.price ?? "",
    ItemSubtotal: item ? item.qty * item.price             : "",
    ItemNote:     item?.note  ?? "",
    GrandTotal:   isFirst ? grandTotal                     : "",
    Notes:        isFirst ? (inv.notes ?? "")              : "",
  };
}

function defaultColWidths() {
  return [
    { wch: 14 }, { wch: 13 }, { wch: 16 }, // InvoiceNumber, Date, Deadline
    { wch: 18 }, { wch: 13 }, { wch: 14 }, // EventName, EventDate, BoothName
    { wch: 18 }, { wch: 14 }, { wch: 14 }, { wch: 22 }, { wch: 18 }, // Customer cols
    { wch: 24 }, { wch: 8  }, { wch: 12 }, { wch: 12 }, { wch: 14 }, // Item cols
    { wch: 12 }, { wch: 24 }, // GrandTotal, Notes
  ];
}

function downloadText(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}


export function downloadExampleTemplate() {
  const fakeInvoices: Invoice[] = [
    {
      id: "ex1",
      invoiceNumber: "INV-001",
      invoiceDate: "2026-03-17",
      paymentDeadline: "2026-03-20",
      customerName: "Budi Santoso",
      customerAddress: "Jakarta",
      customerPhone: "08123456789",
      customerEmail: "budi@email.com",
      pickupMethod: "Pick Up (Day 1)",
      eventName: "Comifuro 17",
      eventDate: "2026-03-16",
      boothName: "Booth A-12",
      items: [
        { id: "i1", name: "Kaos Polos Putih", qty: 2, price: 75000, note: "Size M" },
        { id: "i2", name: "Tote Bag Canvas",  qty: 1, price: 75000 },
      ],
      notes: "Tolong dibungkus rapi",
      createdAt: "",
      updatedAt: "",
    },
    {
      id: "ex2",
      invoiceNumber: "INV-002",
      invoiceDate: "2026-03-17",
      paymentDeadline: "2026-03-20",
      customerName: "Sari Dewi",
      customerAddress: "Bandung",
      customerPhone: "08987654321",
      pickupMethod: "Mail Order",
      eventName: "Comifuro 17",
      eventDate: "2026-03-16",
      boothName: "Booth A-12",
      items: [
        { id: "i3", name: "Sticker Pack", qty: 3, price: 20000 },
      ],
      createdAt: "",
      updatedAt: "",
    },
  ];

  const rows = buildRows(fakeInvoices);
  const ws = XLSX.utils.json_to_sheet(rows);
  ws["!cols"] = defaultColWidths();

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Invoices");
  XLSX.writeFile(wb, "invoice_template.xlsx");
}


export function importInvoicesFromFile(file: File): Promise<Invoice[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
        resolve(parseRows(rows));
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

function parseRows(rows: Record<string, unknown>[]): Invoice[] {
  const map = new Map<string, Invoice>();
  let lastInvNum = ""; 

  for (const row of rows) {
    const rawInvNum = String(row["InvoiceNumber"] ?? "").trim();

    if (rawInvNum) {
      lastInvNum = rawInvNum;

      if (!map.has(lastInvNum)) {
        const today = new Date().toISOString();
        map.set(lastInvNum, {
          id: lastInvNum + "_import_" + Date.now(),
          invoiceNumber: lastInvNum,
          invoiceDate: String(row["InvoiceDate"] ?? ""),
          paymentDeadline: String(row["PaymentDeadline"] ?? ""),
          eventName: String(row["EventName"] ?? "") || undefined,
          eventDate: String(row["EventDate"] ?? "") || undefined,
          boothName: String(row["BoothName"] ?? "") || undefined,
          customerName: String(row["CustomerName"] ?? ""),
          customerAddress: String(row["CustomerAddress"] ?? "") || undefined,
          customerPhone: String(row["CustomerPhone"] ?? "") || undefined,
          customerEmail: String(row["CustomerEmail"] ?? "") || undefined,
          pickupMethod: String(row["PickupMethod"] ?? "Pick Up (Day 1)"),
          items: [],
          notes: String(row["Notes"] ?? "") || undefined,
          createdAt: today,
          updatedAt: today,
        });
      }
    }

    if (!lastInvNum) continue;

    const itemName = String(row["ItemName"] ?? "").trim();
    if (itemName) {
      const inv = map.get(lastInvNum)!;
      inv.items.push({
        id: "item_" + Math.random().toString(36).substring(2),
        name: itemName,
        qty: Number(row["ItemQty"]) || 1,
        price: Number(row["ItemPrice"]) || 0,
        note: String(row["ItemNote"] ?? "") || undefined,
      });
    }
  }

  return Array.from(map.values());
}
