"use client";
import React, { useRef, useState } from "react";
import { Invoice, ShopSettings, calcGrandTotal, formatRupiah, formatDate } from "../types/invoice";
import {
  exportInvoicesToExcel,
  exportInvoicesToCsv,
  importInvoicesFromFile,
  downloadExampleTemplate,
} from "../utils/exportExcel";

interface Props {
  invoices: Invoice[];
  settings: ShopSettings;
  onSelect: (inv: Invoice) => void;
  onDelete: (id: string) => void;
  onImport: (invoices: Invoice[]) => void;
  onBatchPdf: (invoices: Invoice[]) => void;
  selectedId?: string;
}

export default function InvoiceHistory({
  invoices,
  settings,
  onSelect,
  onDelete,
  onImport,
  onBatchPdf,
  selectedId,
}: Props) {
  const importRef = useRef<HTMLInputElement>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const toggleCheck = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (checked.size === invoices.length) {
      setChecked(new Set());
    } else {
      setChecked(new Set(invoices.map((i) => i.id)));
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importInvoicesFromFile(file);
      onImport(imported);
      alert(`Imported ${imported.length} invoice(s).`);
    } catch {
      alert("Failed to parse file. Make sure it's a valid Excel/CSV export.");
    }
    e.target.value = "";
  };

  const selectedInvoices = invoices.filter((i) => checked.has(i.id));
  const exportTarget = checked.size > 0 ? selectedInvoices : invoices;
  const exportLabel = checked.size > 0 ? `(${checked.size})` : "All";

  return (
    <div className="flex flex-col h-full">
      <div className="flex gap-2 mb-1 flex-wrap">
        <button
          onClick={() => exportInvoicesToExcel(exportTarget, "invoices.xlsx")}
          disabled={exportTarget.length === 0}
          className="text-xs border border-gray-300 px-2 py-1.5 rounded hover:bg-gray-50 disabled:opacity-40"
          title={`Export ${exportLabel} to Excel`}
        >
          ↓ Excel {checked.size > 0 && <span className="text-blue-500">{exportLabel}</span>}
        </button>
        <button
          onClick={() => exportInvoicesToCsv(exportTarget, "invoices.csv")}
          disabled={exportTarget.length === 0}
          className="text-xs border border-gray-300 px-2 py-1.5 rounded hover:bg-gray-50 disabled:opacity-40"
          title={`Export ${exportLabel} to CSV`}
        >
          ↓ CSV {checked.size > 0 && <span className="text-blue-500">{exportLabel}</span>}
        </button>
        <button
          onClick={() => onBatchPdf(exportTarget)}
          disabled={exportTarget.length === 0}
          className="text-xs border border-red-400 text-red-600 px-2 py-1.5 rounded hover:bg-red-50 disabled:opacity-40"
          title={`Export ${exportLabel} invoices as PDF`}
        >
          ↓ PDF {checked.size > 0 && <span>{exportLabel}</span>}
        </button>
        <button
          onClick={() => importRef.current?.click()}
          className="text-xs border border-blue-400 text-blue-600 px-2 py-1.5 rounded hover:bg-blue-50"
        >
          ↑ Import
        </button>
        <input ref={importRef} type="file" accept=".xlsx,.xls,.csv" onChange={handleImport} className="hidden" />
      </div>
      <button
        onClick={downloadExampleTemplate}
        className="text-xs text-gray-400 hover:text-gray-600 underline mb-2 text-left"
      >
        ↓ Download contoh template Excel
      </button>

      {invoices.length === 0 && (
        <p className="text-xs text-gray-400 italic">No invoices saved yet.</p>
      )}

      {invoices.length > 0 && (
        <div className="flex items-center gap-2 mb-1.5">
          <input
            type="checkbox"
            checked={checked.size === invoices.length && invoices.length > 0}
            onChange={toggleAll}
            className="cursor-pointer"
            title="Select all"
          />
          <span className="text-xs text-gray-500">
            {checked.size > 0 ? `${checked.size} selected` : "Select all"}
          </span>
          {checked.size > 0 && (
            <button
              onClick={() => setChecked(new Set())}
              className="text-xs text-gray-400 hover:text-gray-600 ml-auto"
            >
              Clear
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col gap-1.5 overflow-y-auto flex-1 pr-1">
        {invoices.map((inv) => {
          const isSelected = inv.id === selectedId;
          const isChecked = checked.has(inv.id);
          return (
            <div
              key={inv.id}
              onClick={() => onSelect(inv)}
              className={`border rounded p-2 cursor-pointer transition-colors ${
                isSelected
                  ? "border-blue-500 bg-blue-50"
                  : isChecked
                  ? "border-orange-300 bg-orange-50"
                  : "border-gray-200 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-1.5 justify-between">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onClick={(e) => toggleCheck(inv.id, e)}
                  onChange={() => {}}
                  className="cursor-pointer shrink-0"
                />
                <span
                  className="font-bold text-sm flex-1 truncate"
                  style={{ color: isSelected ? settings.secondaryColor : undefined }}
                >
                  {inv.invoiceNumber}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Delete ${inv.invoiceNumber}?`)) onDelete(inv.id);
                  }}
                  className="text-red-400 hover:text-red-600 text-xs shrink-0"
                >
                  ✕
                </button>
              </div>
              <div className="text-xs text-gray-600 truncate ml-5">{inv.customerName || "—"}</div>
              {inv.eventName && (
                <div className="text-xs text-gray-400 truncate ml-5">📍 {inv.eventName}</div>
              )}
              <div className="flex justify-between items-center mt-1 ml-5">
                <span className="text-xs text-gray-400">{formatDate(inv.invoiceDate)}</span>
                <span className="text-xs font-semibold text-gray-700">
                  Rp {formatRupiah(calcGrandTotal(inv.items))}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
