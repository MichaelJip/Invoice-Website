"use client";
import React from "react";
import { Invoice, ShopSettings, calcGrandTotal, formatRupiah, formatDate } from "../types/invoice";

interface Props {
  invoice: Invoice;
  settings: ShopSettings;
  previewId?: string;
}

export default function InvoicePreview({ invoice, settings, previewId = "invoice-preview" }: Props) {
  const { primaryColor, secondaryColor, accentColor } = settings;
  const grandTotal = calcGrandTotal(invoice.items);

  const paddedItems = [...invoice.items];
  while (paddedItems.length < 12) {
    paddedItems.push({ id: "empty_" + paddedItems.length, name: "", qty: 0, price: 0 });
  }

  return (
    <div
      id={previewId}
      style={{ fontFamily: "Arial, sans-serif", background: "#fff", width: "1100px", padding: "0" }}
    >
      <div style={{ display: "flex", minHeight: "80px" }}>
        <div
          style={{
            background: primaryColor,
            flex: "0 0 55%",
            display: "flex",
            alignItems: "center",
            padding: "12px 20px",
            gap: "12px",
          }}
        >
          {settings.logoBase64 && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={settings.logoBase64} alt="logo" style={{ height: "50px", objectFit: "contain" }} />
          )}
          <span
            style={{
              color: accentColor,
              fontStyle: "italic",
              fontWeight: "bold",
              fontSize: "26px",
              letterSpacing: "1px",
            }}
          >
            ★ {settings.shopName} INVOICE
          </span>
        </div>

        <div
          style={{
            background: secondaryColor,
            flex: 1,
            display: "flex",
            alignItems: "center",
            padding: "12px 16px",
            gap: "16px",
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                color: accentColor,
                fontWeight: "bold",
                fontSize: "15px",
                fontStyle: "italic",
                marginBottom: "6px",
                textAlign: "center",
              }}
            >
              PAYMENT INFORMATION
            </div>
            {settings.paymentMethods.map((pm) => (
              <div
                key={pm.id}
                style={{
                  color: "#fff",
                  fontSize: "12px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "2px",
                }}
              >
                <span style={{ fontWeight: "bold" }}>{pm.label} :</span>
                <span
                  style={{
                    background: "#fff",
                    color: secondaryColor,
                    padding: "1px 8px",
                    borderRadius: "3px",
                    fontWeight: "bold",
                    fontSize: "11px",
                  }}
                >
                  {pm.value}
                </span>
              </div>
            ))}
          </div>
          {settings.qrisBase64 && (
            <div style={{ textAlign: "center" }}>
              <div style={{ color: "#fff", fontWeight: "bold", fontSize: "12px", marginBottom: "4px" }}>
                QRIS PAYMENT:
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.qrisBase64}
                alt="QRIS"
                style={{ height: "120px", objectFit: "contain", background: "#fff", padding: "4px", borderRadius: "4px" }}
              />
            </div>
          )}
        </div>
      </div>

      <div style={{ borderTop: `3px dotted ${secondaryColor}`, margin: "0" }} />

      <div style={{ display: "flex", padding: "10px 16px 6px", gap: "16px", color: "#111" }}>
        <div style={{ flex: "0 0 28%" }}>
          <div style={{ color: secondaryColor, fontWeight: "bold", fontStyle: "italic", fontSize: "13px", marginBottom: "4px" }}>
            Invoice For:
          </div>
          <div style={{ fontWeight: "bold", fontSize: "14px", lineHeight: "1.5" }}>
            {invoice.customerName || <span style={{ color: "#ccc" }}>—</span>}
          </div>
          {invoice.customerAddress && (
            <div style={{ fontSize: "12px", color: "#111" }}>{invoice.customerAddress}</div>
          )}
          {invoice.customerPhone && (
            <div style={{ fontSize: "12px", color: "#111" }}>{invoice.customerPhone}</div>
          )}
          {invoice.customerEmail && (
            <div style={{ fontSize: "12px", color: "#111" }}>{invoice.customerEmail}</div>
          )}
          <div style={{ marginTop: "8px" }}>
            <span style={{ color: secondaryColor, fontWeight: "bold", fontStyle: "italic", fontSize: "12px" }}>
              Pick Up / Mail Order:
            </span>
            <br />
            <span style={{ color: primaryColor, fontWeight: "bold", fontSize: "13px" }}>
              {invoice.pickupMethod}
            </span>
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-start", paddingTop: "4px" }}>
          <div style={{ marginBottom: "4px" }}>
            <span style={{ color: secondaryColor, fontWeight: "bold", fontStyle: "italic", fontSize: "13px" }}>
              Invoice Number:{" "}
            </span>
            <span style={{ fontWeight: "bold", fontSize: "13px", color: "#111" }}>{invoice.invoiceNumber}</span>
          </div>
          <div style={{ marginBottom: "16px" }}>
            <span style={{ color: secondaryColor, fontWeight: "bold", fontStyle: "italic", fontSize: "13px" }}>
              Invoice Date:{" "}
            </span>
            <span style={{ fontWeight: "bold", fontSize: "13px", color: "#111" }}>{formatDate(invoice.invoiceDate)}</span>
          </div>
          <div style={{ marginBottom: "6px" }}>
            <span style={{ color: secondaryColor, fontWeight: "bold", fontStyle: "italic", fontSize: "13px" }}>
              Payment Deadline:{" "}
            </span>
            <span style={{ fontWeight: "bold", fontSize: "13px", color: primaryColor }}>
              {formatDate(invoice.paymentDeadline)}
            </span>
          </div>
          <div
            style={{
              background: primaryColor,
              padding: "8px 20px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              borderRadius: "2px",
              minWidth: "300px",
            }}
          >
            <span style={{ color: accentColor, fontWeight: "bold", fontStyle: "italic", fontSize: "16px" }}>
              GRAND TOTAL:
            </span>
            <span style={{ color: "#fff", fontWeight: "bold", fontSize: "16px" }}>
              Rp {formatRupiah(grandTotal)}
            </span>
          </div>
        </div>

        <div style={{ flex: "0 0 18%", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" }}>
          {settings.ownerName && (
            <div style={{ fontSize: "11px", color: "#111" }}>
              <span style={{ fontWeight: "bold" }}>Owner: </span>{settings.ownerName}
            </div>
          )}
          {settings.email && (
            <div style={{ fontSize: "11px", color: "#111" }}>{settings.email}</div>
          )}
          {settings.phone && (
            <div style={{ fontSize: "11px", color: "#111" }}>{settings.phone}</div>
          )}
          {settings.sosmed && (
            <div style={{ fontSize: "11px", color: "#111" }}>{settings.sosmed}</div>
          )}
        </div>
      </div>

      <div style={{ borderTop: `3px dotted ${secondaryColor}`, margin: "0 0 0 0" }} />

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: secondaryColor }}>
            {["No.", "ITEM", "QTY", "PRICE", "SUBTOTAL"].map((h) => (
              <th
                key={h}
                style={{
                  color: accentColor,
                  fontStyle: "italic",
                  fontWeight: "bold",
                  fontSize: "13px",
                  padding: "8px 12px",
                  textAlign: h === "No." ? "left" : h === "ITEM" ? "left" : "center",
                  width: h === "No." ? "6%" : h === "ITEM" ? "40%" : h === "SUBTOTAL" ? "20%" : "17%",
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {paddedItems.map((item, idx) => {
            const isReal = idx < invoice.items.length;
            const bg = idx % 2 === 0 ? "#fff" : "#f0f3f8";
            return (
              <tr key={item.id} style={{ background: bg }}>
                <td style={{ padding: "6px 12px", fontSize: "12px", color: isReal ? "#222" : "transparent" }}>
                  {isReal ? idx + 1 : 0}
                </td>
                <td style={{ padding: "6px 12px", fontSize: "12px", color: "#111" }}>
                  {isReal ? (
                    <>
                      {item.name}
                      {item.note && <span style={{ color: "#888", fontSize: "10px" }}> — {item.note}</span>}
                    </>
                  ) : null}
                </td>
                <td style={{ padding: "6px 12px", fontSize: "12px", textAlign: "center", color: "#111" }}>
                  {isReal && item.qty > 0 ? item.qty : null}
                </td>
                <td style={{ padding: "6px 12px", fontSize: "12px", textAlign: "center", color: "#111" }}>
                  {isReal && item.price > 0 ? `Rp ${formatRupiah(item.price)}` : null}
                </td>
                <td style={{ padding: "6px 12px", fontSize: "12px", textAlign: "center", color: "#111" }}>
                  {isReal && item.qty > 0 ? `Rp ${formatRupiah(item.qty * item.price)}` : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div style={{ padding: "8px 16px", borderTop: "1px solid #eee", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
        <div style={{ flex: 1, fontSize: "11px", color: "#555" }}>
          {invoice.notes && <div>{invoice.notes}</div>}
        </div>
        {(invoice.eventName || invoice.boothName) && (
          <div style={{ fontSize: "11px", color: "#555", textAlign: "right", flexShrink: 0 }}>
            {invoice.eventName && (
              <div>
                <span style={{ fontWeight: "bold" }}>Event: </span>{invoice.eventName}
                {invoice.eventDate && ` (${formatDate(invoice.eventDate)})`}
              </div>
            )}
            {invoice.boothName && (
              <div><span style={{ fontWeight: "bold" }}>Booth: </span>{invoice.boothName}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
