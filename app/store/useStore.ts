"use client";
import { useState, useCallback } from "react";
import {
  Invoice,
  ShopSettings,
  DEFAULT_SHOP_SETTINGS,
  generateId,
  todayISO,
  addDays,
} from "../types/invoice";

const SETTINGS_KEY = "rg_shop_settings";
const INVOICES_KEY = "rg_invoices";

function loadSettings(): ShopSettings {
  if (typeof window === "undefined") return DEFAULT_SHOP_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SHOP_SETTINGS;
    return { ...DEFAULT_SHOP_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SHOP_SETTINGS;
  }
}

function loadInvoices(): Invoice[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(INVOICES_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveSettings(s: ShopSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

function saveInvoices(inv: Invoice[]) {
  localStorage.setItem(INVOICES_KEY, JSON.stringify(inv));
}

export function useStore() {
  const [settings, setSettingsState] = useState<ShopSettings>(loadSettings);
  const [invoices, setInvoicesState] = useState<Invoice[]>(loadInvoices);
  const hydrated = typeof window !== "undefined";

  const updateSettings = useCallback((partial: Partial<ShopSettings>) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...partial };
      saveSettings(next);
      return next;
    });
  }, []);

  const saveInvoice = useCallback(
    (invoice: Invoice) => {
      setInvoicesState((prev) => {
        const idx = prev.findIndex((i) => i.id === invoice.id);
        let next: Invoice[];
        if (idx >= 0) {
          next = [...prev];
          next[idx] = { ...invoice, updatedAt: new Date().toISOString() };
        } else {
          next = [{ ...invoice, updatedAt: new Date().toISOString() }, ...prev];
        }
        saveInvoices(next);
        return next;
      });
    },
    []
  );

  const deleteInvoice = useCallback((id: string) => {
    setInvoicesState((prev) => {
      const next = prev.filter((i) => i.id !== id);
      saveInvoices(next);
      return next;
    });
  }, []);

  const createNewInvoice = useCallback((): Invoice => {
    const today = todayISO();
    const s = loadSettings();
    const num = String(s.nextInvoiceNumber).padStart(3, "0");
    const invoiceNumber = `${s.invoicePrefix}-${num}`;
    const next = { ...s, nextInvoiceNumber: s.nextInvoiceNumber + 1 };
    saveSettings(next);
    setSettingsState(next);
    return {
      id: generateId(),
      invoiceNumber,
      invoiceDate: today,
      paymentDeadline: addDays(today, s.deadlineDays),
      customerName: "",
      pickupMethod: "Pick Up (Day 1)",
      items: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }, []);

  const importInvoices = useCallback((newInvoices: Invoice[]) => {
    setInvoicesState((prev) => {
      const map = new Map(prev.map((i) => [i.id, i]));
      for (const inv of newInvoices) {
        map.set(inv.id, inv);
      }
      const next = Array.from(map.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      saveInvoices(next);
      return next;
    });
  }, []);

  return {
    settings,
    invoices,
    hydrated,
    updateSettings,
    saveInvoice,
    deleteInvoice,
    createNewInvoice,
    importInvoices,
  };
}
