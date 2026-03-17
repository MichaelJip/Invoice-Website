"use client";
import React, { useState, useCallback, useEffect, useRef } from "react";
import { useStore } from "./store/useStore";
import { Invoice, calcGrandTotal, formatRupiah } from "./types/invoice";
import InvoiceForm from "./components/InvoiceForm";
import InvoicePreview from "./components/InvoicePreview";
import ShopSettingsPanel from "./components/ShopSettings";
import InvoiceHistory from "./components/InvoiceHistory";
import { exportInvoicePdf } from "./utils/exportPdf";

type SideTab = "form" | "settings" | "history";

interface OpenTab {
  invoice: Invoice;
  dirty: boolean;
}

export default function Home() {
  const {
    settings,
    invoices,
    hydrated,
    updateSettings,
    saveInvoice,
    deleteInvoice,
    createNewInvoice,
    importInvoices,
  } = useStore();

  const [sideTab, setSideTab] = useState<SideTab>("form");
  const [openTabs, setOpenTabs] = useState<OpenTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number } | null>(null);

  const batchContainerRef = useRef<HTMLDivElement>(null);
  const [batchRenderInvoice, setBatchRenderInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    if (hydrated && openTabs.length === 0) {
      const inv = createNewInvoice();
      setOpenTabs([{ invoice: inv, dirty: false }]);
      setActiveTabId(inv.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const activeTab = openTabs.find((t) => t.invoice.id === activeTabId) ?? null;
  const currentInvoice = activeTab?.invoice ?? null;


  const openNewInvoice = () => {
    const inv = createNewInvoice();
    setOpenTabs((prev) => [...prev, { invoice: inv, dirty: false }]);
    setActiveTabId(inv.id);
    setSideTab("form");
  };

  const closeTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenTabs((prev) => {
      const next = prev.filter((t) => t.invoice.id !== id);
      if (id === activeTabId) {
        const idx = prev.findIndex((t) => t.invoice.id === id);
        setActiveTabId(next[Math.max(0, idx - 1)]?.invoice.id ?? null);
      }
      return next;
    });
  };

  const updateCurrentInvoice = useCallback((inv: Invoice) => {
    setOpenTabs((prev) =>
      prev.map((t) => (t.invoice.id === inv.id ? { invoice: inv, dirty: true } : t))
    );
  }, []);

  const handleSelectInvoice = useCallback((inv: Invoice) => {
    setOpenTabs((prev) => {
      const exists = prev.find((t) => t.invoice.id === inv.id);
      if (exists) { setActiveTabId(inv.id); return prev; }
      setActiveTabId(inv.id);
      return [...prev, { invoice: inv, dirty: false }];
    });
    setSideTab("form");
  }, []);


  const handleSave = () => {
    if (!currentInvoice) return;
    setSaving(true);
    saveInvoice(currentInvoice);
    setOpenTabs((prev) =>
      prev.map((t) => (t.invoice.id === currentInvoice.id ? { ...t, dirty: false } : t))
    );
    setTimeout(() => setSaving(false), 700);
  };

  const handleSaveAll = () => {
    const dirty = openTabs.filter((t) => t.dirty);
    if (dirty.length === 0) return;
    setSaving(true);
    dirty.forEach((t) => saveInvoice(t.invoice));
    setOpenTabs((prev) => prev.map((t) => ({ ...t, dirty: false })));
    setTimeout(() => setSaving(false), 700);
  };


  const handleExportPdf = async () => {
    if (!currentInvoice) return;
    saveInvoice(currentInvoice);
    setOpenTabs((prev) =>
      prev.map((t) => (t.invoice.id === currentInvoice.id ? { ...t, dirty: false } : t))
    );
    setExportingPdf(true);
    try {
      await exportInvoicePdf("invoice-preview", `${currentInvoice.invoiceNumber}.pdf`);
    } catch (e) {
      alert("PDF export failed: " + String(e));
    } finally {
      setExportingPdf(false);
    }
  };

 

  const handleBatchPdf = useCallback(async (targets: Invoice[]) => {
    if (targets.length === 0) return;
    if (targets.length === 1) {
      handleSelectInvoice(targets[0]);
      setTimeout(async () => {
        setExportingPdf(true);
        try {
          await exportInvoicePdf("invoice-preview", `${targets[0].invoiceNumber}.pdf`);
        } catch (e) {
          alert("PDF export failed: " + String(e));
        } finally {
          setExportingPdf(false);
        }
      }, 300);
      return;
    }

    setBatchProgress({ current: 0, total: targets.length });

    for (let i = 0; i < targets.length; i++) {
      const inv = targets[i];
      setBatchProgress({ current: i + 1, total: targets.length });
      setBatchRenderInvoice(inv);

      await new Promise((r) => setTimeout(r, 350));

      try {
        await exportInvoicePdf("batch-invoice-preview", `${inv.invoiceNumber}.pdf`);
      } catch (e) {
        console.error("Batch PDF failed for", inv.invoiceNumber, e);
      }
      await new Promise((r) => setTimeout(r, 200));
    }

    setBatchRenderInvoice(null);
    setBatchProgress(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <span className="text-gray-500">Loading…</span>
      </div>
    );
  }

  const grandTotal = currentInvoice ? calcGrandTotal(currentInvoice.items) : 0;
  const dirtyCount = openTabs.filter((t) => t.dirty).length;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <div
        ref={batchContainerRef}
        style={{ position: "fixed", left: "-9999px", top: 0, pointerEvents: "none", zIndex: -1 }}
      >
        {batchRenderInvoice && (
          <InvoicePreview
            invoice={batchRenderInvoice}
            settings={settings}
            previewId="batch-invoice-preview"
          />
        )}
      </div>

      {batchProgress && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl px-8 py-6 text-center min-w-64">
            <div className="text-sm font-semibold text-gray-700 mb-3">Exporting PDFs…</div>
            <div className="text-2xl font-bold mb-2" style={{ color: settings.primaryColor }}>
              {batchProgress.current} / {batchProgress.total}
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="h-2 rounded-full transition-all"
                style={{
                  background: settings.primaryColor,
                  width: `${(batchProgress.current / batchProgress.total) * 100}%`,
                }}
              />
            </div>
            <div className="text-xs text-gray-400 mt-2">Each PDF will download automatically</div>
          </div>
        </div>
      )}

      <header className="bg-white border-b shadow-sm px-4 py-2 flex items-center gap-3 flex-wrap">
        <h1 className="font-bold text-base" style={{ color: settings.primaryColor }}>
          {settings.shopName}
        </h1>
        <div className="flex-1" />
        {currentInvoice && (
          <span className="text-sm text-gray-400">
            {currentInvoice.invoiceNumber} &nbsp;|&nbsp; Rp {formatRupiah(grandTotal)}
          </span>
        )}
        <button
          onClick={openNewInvoice}
          className="text-xs bg-gray-800 text-white px-3 py-1.5 rounded hover:bg-gray-700"
        >
          + New
        </button>
        {dirtyCount > 1 && (
          <button
            onClick={handleSaveAll}
            className="text-xs border border-blue-500 text-blue-600 px-3 py-1.5 rounded hover:bg-blue-50"
          >
            Save All ({dirtyCount})
          </button>
        )}
        <button
          onClick={handleSave}
          disabled={saving || !activeTab?.dirty}
          className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "Saved ✓" : "Save"}
        </button>
        <button
          onClick={handleExportPdf}
          disabled={exportingPdf || !currentInvoice || !!batchProgress}
          className="text-xs text-white px-3 py-1.5 rounded hover:opacity-90 disabled:opacity-50"
          style={{ background: settings.primaryColor }}
        >
          {exportingPdf ? "Exporting…" : "Export PDF"}
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden" style={{ height: "calc(100vh - 49px)" }}>
        <aside className="w-80 bg-white border-r flex flex-col shrink-0 overflow-hidden">
          <div className="flex border-b">
            {(["form", "settings", "history"] as SideTab[]).map((t) => (
              <button
                key={t}
                onClick={() => setSideTab(t)}
                className={`flex-1 py-2 text-xs font-semibold capitalize transition-colors ${
                  sideTab === t ? "" : "text-gray-400 hover:text-gray-600"
                }`}
                style={
                  sideTab === t
                    ? { borderBottom: `2px solid ${settings.secondaryColor}`, color: settings.secondaryColor }
                    : {}
                }
              >
                {t === "form" ? "Invoice" : t === "settings" ? "Shop" : "History"}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {sideTab === "form" && currentInvoice && (
              <InvoiceForm invoice={currentInvoice} settings={settings} onChange={updateCurrentInvoice} />
            )}
            {sideTab === "form" && !currentInvoice && (
              <p className="text-xs text-gray-400 italic mt-4">No invoice open.</p>
            )}
            {sideTab === "settings" && (
              <ShopSettingsPanel settings={settings} onChange={updateSettings} />
            )}
            {sideTab === "history" && (
              <InvoiceHistory
                invoices={invoices}
                settings={settings}
                onSelect={handleSelectInvoice}
                onDelete={deleteInvoice}
                onImport={importInvoices}
                onBatchPdf={handleBatchPdf}
                selectedId={activeTabId ?? undefined}
              />
            )}
          </div>
        </aside>

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-end bg-gray-100 border-b overflow-x-auto" style={{ minHeight: "36px" }}>
            {openTabs.map((t) => {
              const isActive = t.invoice.id === activeTabId;
              return (
                <button
                  key={t.invoice.id}
                  onClick={() => setActiveTabId(t.invoice.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border-r shrink-0 transition-colors max-w-45 ${
                    isActive
                      ? "bg-white font-semibold border-t-2"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-50"
                  }`}
                  style={isActive ? { borderTopColor: settings.secondaryColor } : {}}
                >
                  <span className="truncate">
                    {t.invoice.invoiceNumber}
                    {t.dirty && <span className="text-orange-400 ml-1">●</span>}
                  </span>
                  <span
                    onClick={(e) => closeTab(t.invoice.id, e)}
                    className="text-gray-400 hover:text-red-500 ml-1 leading-none shrink-0"
                    title="Close"
                  >
                    ×
                  </span>
                </button>
              );
            })}
            <button
              onClick={openNewInvoice}
              className="px-3 py-1.5 text-xs text-gray-400 hover:text-gray-700 shrink-0"
            >
              +
            </button>
          </div>

          <main className="flex-1 overflow-auto bg-gray-200 p-6 flex justify-center items-start">
            {currentInvoice ? (
              <div className="shadow-xl rounded overflow-hidden" style={{ width: "1100px" }}>
                <InvoicePreview invoice={currentInvoice} settings={settings} />
              </div>
            ) : (
              <div className="text-gray-400 mt-20 text-sm">
                Open an invoice from History or click + New
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
