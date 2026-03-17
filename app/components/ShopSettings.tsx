"use client";
import React, { useRef } from "react";
import { ShopSettings, PaymentMethod, generateId } from "../types/invoice";

interface Props {
  settings: ShopSettings;
  onChange: (s: Partial<ShopSettings>) => void;
}

const inputCls =
  "border border-gray-300 rounded px-2 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400 w-full";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ShopSettingsPanel({ settings, onChange }: Props) {
  const logoRef = useRef<HTMLInputElement>(null);
  const qrisRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const b64 = await fileToBase64(file);
    onChange({ logoBase64: b64 });
  };

  const handleQrisUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const b64 = await fileToBase64(file);
    onChange({ qrisBase64: b64 });
  };

  const addPayment = () => {
    onChange({
      paymentMethods: [
        ...settings.paymentMethods,
        { id: generateId(), label: "", value: "" },
      ],
    });
  };

  const updatePayment = (id: string, partial: Partial<PaymentMethod>) => {
    onChange({
      paymentMethods: settings.paymentMethods.map((pm) =>
        pm.id === id ? { ...pm, ...partial } : pm
      ),
    });
  };

  const removePayment = (id: string) => {
    onChange({
      paymentMethods: settings.paymentMethods.filter((pm) => pm.id !== id),
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h3 className="font-bold text-sm text-gray-700 mb-3 border-b pb-1">Shop Identity</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Shop Name</label>
            <input
              className={inputCls}
              value={settings.shopName}
              onChange={(e) => onChange({ shopName: e.target.value })}
              placeholder="My Shop"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Invoice Prefix</label>
            <input
              className={inputCls}
              value={settings.invoicePrefix}
              onChange={(e) => onChange({ invoicePrefix: e.target.value })}
              placeholder="INV"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Next Invoice #</label>
            <input
              type="number"
              className={inputCls}
              value={settings.nextInvoiceNumber}
              onChange={(e) => onChange({ nextInvoiceNumber: Number(e.target.value) })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
              Payment Deadline (days)
            </label>
            <input
              type="number"
              className={inputCls}
              value={settings.deadlineDays}
              onChange={(e) => onChange({ deadlineDays: Number(e.target.value) })}
            />
          </div>
        </div>
      </section>

      <section>
        <h3 className="font-bold text-sm text-gray-700 mb-3 border-b pb-1">Contact / Social</h3>
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ["ownerName", "Owner Name", "Rayendra"],
              ["email", "Email", "hello@shop.com"],
              ["phone", "Phone / WA", "08xx..."],
              ["sosmed", "Instagram / Sosmed", "@myshop"],
            ] as [keyof ShopSettings, string, string][]
          ).map(([key, label, ph]) => (
            <div key={key} className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">{label}</label>
              <input
                className={inputCls}
                value={(settings[key] as string) ?? ""}
                onChange={(e) => onChange({ [key]: e.target.value })}
                placeholder={ph}
              />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="font-bold text-sm text-gray-700 mb-3 border-b pb-1">Theme Colors</h3>
        <div className="flex flex-col gap-2">
          {(
            [
              ["primaryColor", "Primary (header bg)", "#C0392B"],
              ["secondaryColor", "Secondary (table/info)", "#1A3B8B"],
              ["accentColor", "Accent (text on dark)", "#F1C40F"],
            ] as [keyof ShopSettings, string, string][]
          ).map(([key, label, def]) => {
            const val = (settings[key] as string) || def;
            return (
              <div key={key} className="flex items-center gap-2">
                <label className="text-xs text-gray-500 w-32 shrink-0">{label}</label>
                <label
                  className="w-8 h-8 rounded cursor-pointer shrink-0 overflow-hidden"
                  style={{ background: val, boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.15)" }}
                  title="Click to pick color"
                >
                  <input
                    type="color"
                    value={val}
                    onChange={(e) => onChange({ [key]: e.target.value })}
                    className="opacity-0 w-0 h-0 absolute"
                  />
                </label>
                <input
                  className="border border-gray-200 rounded px-2 py-1 text-sm font-mono text-gray-900 w-24 focus:outline-none focus:ring-1 focus:ring-blue-400"
                  value={val}
                  onChange={(e) => onChange({ [key]: e.target.value })}
                  placeholder={def}
                  maxLength={7}
                />
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="font-bold text-sm text-gray-700 mb-3 border-b pb-1">Images</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Shop Logo</label>
            {settings.logoBase64 && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={settings.logoBase64} alt="logo" className="h-16 object-contain border rounded p-1" />
            )}
            <button
              onClick={() => logoRef.current?.click()}
              className="text-xs border border-gray-300 px-3 py-1.5 rounded hover:bg-gray-50"
            >
              {settings.logoBase64 ? "Change Logo" : "Upload Logo"}
            </button>
            {settings.logoBase64 && (
              <button
                onClick={() => onChange({ logoBase64: undefined })}
                className="text-xs text-red-500 hover:underline"
              >
                Remove
              </button>
            )}
            <input ref={logoRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">QRIS Image</label>
            {settings.qrisBase64 && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={settings.qrisBase64} alt="qris" className="h-16 object-contain border rounded p-1" />
            )}
            <button
              onClick={() => qrisRef.current?.click()}
              className="text-xs border border-gray-300 px-3 py-1.5 rounded hover:bg-gray-50"
            >
              {settings.qrisBase64 ? "Change QRIS" : "Upload QRIS"}
            </button>
            {settings.qrisBase64 && (
              <button
                onClick={() => onChange({ qrisBase64: undefined })}
                className="text-xs text-red-500 hover:underline"
              >
                Remove
              </button>
            )}
            <input ref={qrisRef} type="file" accept="image/*" onChange={handleQrisUpload} className="hidden" />
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3 border-b pb-1">
          <h3 className="font-bold text-sm text-gray-700">Payment Methods</h3>
          <button
            onClick={addPayment}
            className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
          >
            + Add
          </button>
        </div>
        {settings.paymentMethods.length === 0 && (
          <p className="text-xs text-gray-400 italic">No payment methods yet.</p>
        )}
        <div className="flex flex-col gap-2">
          {settings.paymentMethods.map((pm) => (
            <div key={pm.id} className="flex gap-2 items-center">
              <input
                className={`${inputCls} flex-1`}
                placeholder='Label, e.g. "SPAY a/n Owner"'
                value={pm.label}
                onChange={(e) => updatePayment(pm.id, { label: e.target.value })}
              />
              <input
                className={`${inputCls} flex-1`}
                placeholder="Account no. / username"
                value={pm.value}
                onChange={(e) => updatePayment(pm.id, { value: e.target.value })}
              />
              <button
                onClick={() => removePayment(pm.id)}
                className="text-red-400 hover:text-red-600 text-sm px-1"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
