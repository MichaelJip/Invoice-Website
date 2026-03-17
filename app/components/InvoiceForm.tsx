"use client";
import React, { useState, useCallback } from "react";
import { Invoice, InvoiceItem, ShopSettings, generateId, addDays } from "../types/invoice";

interface Props {
  invoice: Invoice;
  settings: ShopSettings;
  onChange: (inv: Invoice) => void;
}

function InputRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{label}</label>
      {children}
    </div>
  );
}

const inputCls =
  "border border-gray-300 rounded px-2 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400";

export default function InvoiceForm({ invoice, settings, onChange }: Props) {
  const set = useCallback(
    (partial: Partial<Invoice>) => onChange({ ...invoice, ...partial }),
    [invoice, onChange]
  );

  const addItem = () => {
    set({
      items: [
        ...invoice.items,
        { id: generateId(), name: "", qty: 1, price: 0 },
      ],
    });
  };

  const updateItem = (id: string, partial: Partial<InvoiceItem>) => {
    set({
      items: invoice.items.map((it) => (it.id === id ? { ...it, ...partial } : it)),
    });
  };

  const removeItem = (id: string) => {
    set({ items: invoice.items.filter((it) => it.id !== id) });
  };

  const moveItem = (id: string, dir: -1 | 1) => {
    const items = [...invoice.items];
    const idx = items.findIndex((it) => it.id === id);
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= items.length) return;
    [items[idx], items[newIdx]] = [items[newIdx], items[idx]];
    set({ items });
  };

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h3 className="font-bold text-sm text-gray-700 mb-3 border-b pb-1">Invoice Info</h3>
        <div className="grid grid-cols-2 gap-3">
          <InputRow label="Invoice Number">
            <input
              className={inputCls}
              value={invoice.invoiceNumber}
              onChange={(e) => set({ invoiceNumber: e.target.value })}
            />
          </InputRow>
          <InputRow label="Invoice Date">
            <input
              type="date"
              className={inputCls}
              value={invoice.invoiceDate}
              onChange={(e) => {
                const newDate = e.target.value;
                set({
                  invoiceDate: newDate,
                  paymentDeadline: addDays(newDate, settings.deadlineDays),
                });
              }}
            />
          </InputRow>
          <InputRow label="Payment Deadline">
            <input
              type="date"
              className={inputCls}
              value={invoice.paymentDeadline}
              onChange={(e) => set({ paymentDeadline: e.target.value })}
            />
          </InputRow>
          <InputRow label="Pickup / Delivery">
            <input
              className={inputCls}
              value={invoice.pickupMethod}
              onChange={(e) => set({ pickupMethod: e.target.value })}
              placeholder="Pick Up (Day 1)"
            />
          </InputRow>
        </div>
      </section>

      <section>
        <h3 className="font-bold text-sm text-gray-700 mb-3 border-b pb-1">Event / Metadata</h3>
        <div className="grid grid-cols-2 gap-3">
          <InputRow label="Event Name">
            <input
              className={inputCls}
              value={invoice.eventName ?? ""}
              onChange={(e) => set({ eventName: e.target.value || undefined })}
              placeholder="Comifuro 17"
            />
          </InputRow>
          <InputRow label="Event Date">
            <input
              type="date"
              className={inputCls}
              value={invoice.eventDate ?? ""}
              onChange={(e) => set({ eventDate: e.target.value || undefined })}
            />
          </InputRow>
          <div className="col-span-2">
            <InputRow label="Booth / Location">
              <input
                className={inputCls}
                value={invoice.boothName ?? ""}
                onChange={(e) => set({ boothName: e.target.value || undefined })}
                placeholder="Booth A-12, Hall B"
              />
            </InputRow>
          </div>
        </div>
      </section>

      <section>
        <h3 className="font-bold text-sm text-gray-700 mb-3 border-b pb-1">Customer Info</h3>
        <div className="grid grid-cols-2 gap-3">
          <InputRow label="Name *">
            <input
              className={inputCls}
              value={invoice.customerName}
              onChange={(e) => set({ customerName: e.target.value })}
              placeholder="Full name"
            />
          </InputRow>
          <InputRow label="Phone">
            <input
              className={inputCls}
              value={invoice.customerPhone ?? ""}
              onChange={(e) => set({ customerPhone: e.target.value })}
              placeholder="08xx..."
            />
          </InputRow>
          <InputRow label="Email">
            <input
              className={inputCls}
              value={invoice.customerEmail ?? ""}
              onChange={(e) => set({ customerEmail: e.target.value })}
              placeholder="email@..."
            />
          </InputRow>
          <InputRow label="Address">
            <input
              className={inputCls}
              value={invoice.customerAddress ?? ""}
              onChange={(e) => set({ customerAddress: e.target.value })}
              placeholder="City / Address"
            />
          </InputRow>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3 border-b pb-1">
          <h3 className="font-bold text-sm text-gray-700">Items</h3>
          <button
            onClick={addItem}
            className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
          >
            + Add Item
          </button>
        </div>

        {invoice.items.length === 0 && (
          <p className="text-xs text-gray-400 italic">No items yet. Click &quot;+ Add Item&quot; to start.</p>
        )}

        <div className="flex flex-col gap-2">
          {invoice.items.map((item, idx) => (
            <div key={item.id} className="border border-gray-200 rounded p-2 bg-gray-50">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-gray-500 w-5">{idx + 1}.</span>
                <input
                  className={`${inputCls} flex-1`}
                  placeholder="Item name"
                  value={item.name}
                  onChange={(e) => updateItem(item.id, { name: e.target.value })}
                />
                <button
                  onClick={() => moveItem(item.id, -1)}
                  disabled={idx === 0}
                  className="text-gray-400 hover:text-gray-600 disabled:opacity-20 text-sm px-1"
                  title="Move up"
                >
                  ↑
                </button>
                <button
                  onClick={() => moveItem(item.id, 1)}
                  disabled={idx === invoice.items.length - 1}
                  className="text-gray-400 hover:text-gray-600 disabled:opacity-20 text-sm px-1"
                  title="Move down"
                >
                  ↓
                </button>
                <button
                  onClick={() => removeItem(item.id)}
                  className="text-red-400 hover:text-red-600 text-sm px-1"
                  title="Remove"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <InputRow label="QTY">
                  <input
                    type="number"
                    min={1}
                    className={inputCls}
                    value={item.qty}
                    onChange={(e) => updateItem(item.id, { qty: Number(e.target.value) })}
                  />
                </InputRow>
                <InputRow label="Price (Rp)">
                  <input
                    type="number"
                    min={0}
                    className={inputCls}
                    value={item.price}
                    onChange={(e) => updateItem(item.id, { price: Number(e.target.value) })}
                  />
                </InputRow>
                <InputRow label="Note (optional)">
                  <input
                    className={inputCls}
                    placeholder="e.g. size, color"
                    value={item.note ?? ""}
                    onChange={(e) => updateItem(item.id, { note: e.target.value })}
                  />
                </InputRow>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="font-bold text-sm text-gray-700 mb-2 border-b pb-1">Notes</h3>
        <textarea
          className={`${inputCls} w-full h-16 resize-none`}
          placeholder="Additional notes for this invoice..."
          value={invoice.notes ?? ""}
          onChange={(e) => set({ notes: e.target.value })}
        />
      </section>
    </div>
  );
}
