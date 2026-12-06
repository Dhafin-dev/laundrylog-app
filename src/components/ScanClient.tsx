"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatRupiah } from "@/lib/format";

interface ScannedOrder {
  id: string;
  orderCode: string;
  serviceName: string;
  quantity: number;
  unit: string;
  subtotal: number;
  currentStatus: string;
  completionNote: string | null;
  customer: { name: string; maskedPhone: string };
  invoice: { id: string; invoiceCode: string; grandTotal: number; paymentStatus: string };
}

const RACK_CHIPS = ["Rak A", "Rak B", "Rak Sepatu"];

export function ScanClient({ initialSampleCode }: { initialSampleCode?: string }) {
  const [manualCode, setManualCode] = useState(initialSampleCode || "");
  const [order, setOrder] = useState<ScannedOrder | null>(null);
  const [selectedRack, setSelectedRack] = useState<string>("Rak A");
  const [customNote, setCustomNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [cameraError, setCameraError] = useState("");
  const scannerRef = useRef<{ stop: () => Promise<void> } | null>(null);
  const activeRef = useRef(false);

  const lookupOrder = async (raw: string) => {
    const match = raw.trim().match(/track\/([A-Za-z0-9-]+)/i);
    const code = (match ? match[1] : raw.trim()).toUpperCase();
    if (!code) return;
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/track/${encodeURIComponent(code)}`);
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Kode struk tidak ditemukan." });
        setOrder(null);
      } else {
        setOrder(data.order);
      }
    } catch {
      setFeedback({ type: "error", text: "Gagal mengambil data struk." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    async function initCamera() {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;
        const scanner = new Html5Qrcode("staff-qr-scanner");
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 180, height: 180 } },
          (decoded) => {
            lookupOrder(decoded);
          },
          () => {}
        );
        activeRef.current = true;
      } catch {
        if (!cancelled) {
          setCameraError("Kamera tidak aktif di perangkat ini. Gunakan input kode manual di bawah.");
        }
      }
    }
    initCamera();
    if (initialSampleCode) {
      lookupOrder(initialSampleCode);
    }
    return () => {
      cancelled = true;
      if (scannerRef.current && activeRef.current) {
        activeRef.current = false;
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [initialSampleCode]);

  const handleComplete = async () => {
    if (!order) return;
    setLoading(true);
    const finalNote = customNote.trim() || selectedRack || null;
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/complete`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completionNote: finalNote }),
      });
      if (res.ok) {
        setOrder({ ...order, currentStatus: "Selesai", completionNote: finalNote });
        setFeedback({ type: "success", text: `✓ ${order.orderCode} selesai (${finalNote ?? "tanpa catatan"}).` });
      } else {
        setFeedback({ type: "error", text: "Gagal menyelesaikan pesanan." });
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async () => {
    if (!order) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/invoices/${order.invoice.id}/pay`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentMethod: "qris" }),
      });
      if (res.ok) {
        setOrder({
          ...order,
          invoice: { ...order.invoice, paymentStatus: "paid" },
        });
        setFeedback({ type: "success", text: `✓ Transaksi ${order.invoice.invoiceCode} ditandai Lunas.` });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0F1F2E]">
      {/* Top Bar — matches Figma 39:1430 */}
      <header className="mx-auto flex h-14 w-full max-w-[440px] items-center justify-between px-5">
        <Link href="/admin" className="text-sm font-semibold text-[#C2F2EE] hover:text-white">
          ← Kasir
        </Link>
        <h1 className="text-base font-bold text-white">Scan QR Keranjang</h1>
        <span className="w-12" />
      </header>

      {/* Camera Viewfinder */}
      <div className="mx-auto flex w-full max-w-[440px] flex-col items-center gap-3 px-5 py-4">
        <div className="relative flex h-[200px] w-[200px] items-center justify-center overflow-hidden rounded-3xl border-[3px] border-[#0FB5AE] bg-white/10">
          <div id="staff-qr-scanner" className="w-full" />
          {cameraError && (
            <span className="px-4 text-center text-xs font-semibold text-[#C2F2EE]">
              Arahkan ke QR
            </span>
          )}
        </div>

        {/* Manual / Desktop Simulation Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookupOrder(manualCode);
          }}
          className="flex w-full gap-2"
        >
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value.toUpperCase())}
            placeholder="Input kode struk (mis. LL-8F4K2A)"
            className="h-10 flex-1 rounded-xl border border-white/20 bg-white/10 px-3 text-xs text-white placeholder-[#A7B4C0] outline-none focus:border-[#0FB5AE]"
          />
          <button
            type="submit"
            className="h-10 rounded-xl bg-[#0FB5AE] px-4 text-xs font-bold text-[#0F1F2E]"
          >
            Cari
          </button>
        </form>
      </div>

      {/* Bottom Sheet — matches Figma 39:1430 */}
      <div className="mx-auto mt-auto flex w-full max-w-[440px] flex-1 flex-col gap-3.5 rounded-t-[28px] bg-white px-5 py-6">
        {feedback && (
          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
              feedback.type === "success"
                ? "bg-[#DCF5E5] text-[#166534]"
                : "bg-[#FDE4E4] text-[#991B1B]"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {!order ? (
          <div className="py-10 text-center text-sm text-[#5B6E80]">
            Arahkan kamera ke QR pada label keranjang atau ketik kode struk di atas.
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-[22px] font-bold text-[#0F1F2E]">{order.orderCode}</h2>
              {order.currentStatus === "Selesai" ? (
                <span className="rounded-full bg-[#DCF5E5] px-3 py-1.5 text-xs font-semibold text-[#166534]">
                  ✓ Selesai
                </span>
              ) : (
                <span className="rounded-full bg-[#E5EFFE] px-3 py-1.5 text-xs font-semibold text-[#1D4ED8]">
                  ● Diproses
                </span>
              )}
            </div>

            <p className="text-sm font-semibold text-[#2B3F52]">
              {order.customer.name} · {order.serviceName} · {order.quantity} {order.unit}
            </p>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#44586B]">
                Pilih Lokasi Rak (Opsional):
              </p>
              <div className="flex flex-wrap gap-2">
                {RACK_CHIPS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRack(r)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      selectedRack === r
                        ? "bg-[#E6FAF8] text-[#065F5C] ring-1 ring-[#087572]"
                        : "bg-[#F4F7F9] text-[#2B3F52]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Catatan rak spesifik (opsional, mis. Rak A-2)"
                className="h-10 w-full rounded-xl border border-[#C9D3DC] px-3 text-xs text-[#0F1F2E] outline-none focus:border-[#2F7DF6]"
              />
            </div>

            <button
              type="button"
              disabled={order.currentStatus === "Selesai" || loading}
              onClick={handleComplete}
              className="flex h-[56px] w-full items-center justify-center rounded-[14px] bg-[#087572] text-base font-bold text-white transition hover:bg-[#065F5C] disabled:opacity-50"
            >
              {order.currentStatus === "Selesai" ? "Sudah Selesai ✓" : "✓ Tandai Selesai"}
            </button>

            <button
              type="button"
              disabled={order.invoice.paymentStatus === "paid" || loading}
              onClick={handlePay}
              className="flex h-12 w-full items-center justify-center rounded-[14px] bg-[#166534] text-sm font-bold text-white transition hover:bg-[#15803D] disabled:opacity-50"
            >
              {order.invoice.paymentStatus === "paid"
                ? `Lunas (${formatRupiah(order.invoice.grandTotal)})`
                : `Tandai Lunas (${formatRupiah(order.invoice.grandTotal)})`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
