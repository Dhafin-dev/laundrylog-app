"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Check, QrCode, ArrowLeft } from "lucide-react";
import { HourglassIcon, RackIcon } from "./Icons";
import { CompleteOrderModal } from "./CompleteOrderModal";
import { formatEta, formatRupiah } from "@/lib/format";
import {
  buildOrderWhatsAppUrl,
  buildQrisConfirmWhatsAppUrl,
  buildSupportWhatsAppUrl,
} from "@/lib/notifications";

interface SiblingOrder {
  id: string;
  orderCode: string;
  serviceName: string;
  quantity: number;
  unit: string;
  subtotal: number;
  currentStatus: string;
  etaAt: string;
}

interface StatusLogItem {
  id: string;
  status: string;
  note: string | null;
  updatedBy: string | null;
  createdAt: string;
}

export interface TrackingOrderData {
  id: string;
  orderCode: string;
  serviceName: string;
  unitPrice: number;
  unit: string;
  quantity: number;
  subtotal: number;
  currentStatus: string;
  completionNote: string | null;
  etaAt: string;
  createdAt: string;
  completedAt: string | null;
  customer: {
    name: string;
    maskedPhone: string;
    rawPhone?: string;
  };
  tenant: {
    id: string;
    name: string;
    slug: string;
    whatsappNumber: string;
    address: string;
    qrisImageUrl: string | null;
    qrisNmid: string | null;
  };
  invoice: {
    id: string;
    invoiceCode: string;
    grandTotal: number;
    paymentStatus: string;
    deliveryFee: number;
    orders: SiblingOrder[];
  };
  statusLogs: StatusLogItem[];
}

interface TrackingClientProps {
  initialOrder: TrackingOrderData;
  staffSession: { name: string; role: string } | null;
}

export function TrackingClient({ initialOrder, staffSession }: TrackingClientProps) {
  const router = useRouter();
  const [order, setOrder] = useState<TrackingOrderData>(initialOrder);
  const [showQris, setShowQris] = useState(false);
  const [copied, setCopied] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Accurate client-side view tracking (deduplicated per session, ignores bots & internal staff)
  useEffect(() => {
    if (staffSession) return;
    const key = `ll_viewed_${order.orderCode}`;
    if (typeof window !== "undefined" && !sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      fetch(`/api/track/${encodeURIComponent(order.orderCode)}/view`, {
        method: "POST",
      }).catch(() => {});
    }
  }, [order.orderCode, staffSession]);

  const isDone = order.currentStatus === "Selesai";
  const isPaid = order.invoice.paymentStatus === "paid";
  const siblingOrders = order.invoice.orders.filter(
    (s) => s.orderCode !== order.orderCode
  );

  const supportWaUrl = buildSupportWhatsAppUrl({
    adminWhatsapp: order.tenant.whatsappNumber,
    orderCode: order.orderCode,
    tenantName: order.tenant.name,
  });

  const qrisConfirmWaUrl = buildQrisConfirmWhatsAppUrl({
    adminWhatsapp: order.tenant.whatsappNumber,
    invoiceCode: order.invoice.invoiceCode,
    orderCode: order.orderCode,
    grandTotal: order.invoice.grandTotal,
    customerName: order.customer.name,
  });

  const staffWaUrl = order.customer.rawPhone
    ? buildOrderWhatsAppUrl({
        customerName: order.customer.name,
        customerPhone: order.customer.rawPhone,
        orderCode: order.orderCode,
        serviceName: order.serviceName,
        quantity: order.quantity,
        unit: order.unit,
        status: order.currentStatus,
        etaAt: order.etaAt,
        completionNote: order.completionNote,
        invoiceCode: order.invoice.invoiceCode,
        grandTotal: order.invoice.grandTotal,
        paymentStatus: order.invoice.paymentStatus,
        tenantName: order.tenant.name,
      })
    : supportWaUrl;

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(order.orderCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const handleStaffComplete = async (note: string | null) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/complete`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completionNote: note }),
      });
      if (res.ok) {
        setOrder((prev) => ({
          ...prev,
          currentStatus: "Selesai",
          completionNote: note || prev.completionNote,
          completedAt: new Date().toISOString(),
        }));
        setCompleteOpen(false);
        notify("Pesanan ditandai Selesai!");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleStaffPay = async () => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/invoices/${order.invoice.id}/pay`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentMethod: "qris" }),
      });
      if (res.ok) {
        setOrder((prev) => ({
          ...prev,
          invoice: { ...prev.invoice, paymentStatus: "paid" },
        }));
        notify(`Transaksi ${order.invoice.invoiceCode} ditandai Lunas!`);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5FBFB] px-4 py-6">
      {toast && (
        <div className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-full bg-[#0F1F2E] px-4 py-2 text-xs font-bold text-white shadow-lg">
          {toast}
        </div>
      )}

      <div className="mx-auto flex w-full max-w-[420px] flex-col gap-3.5">
        {/* SMART ADMIN BAR — matches Figma 39:1236 (only for store owner/staff of this tenant) */}
        {staffSession && (
          <div className="card-shadow flex flex-col gap-3 rounded-[18px] bg-[#0F1F2E] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5FD9D0]">
                Mode Staf Aktif ({staffSession.name})
              </span>
              <Link
                href="/admin"
                className="text-[11px] font-semibold text-[#A7B4C0] hover:text-white"
              >
                Ke Kasir →
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={isDone || busy}
                onClick={() => setCompleteOpen(true)}
                className="flex h-11 items-center justify-center rounded-[14px] bg-[#0FB5AE] px-3 text-sm font-bold text-[#0F1F2E] transition hover:bg-[#5FD9D0] disabled:opacity-45"
              >
                ✓ Selesai
              </button>
              <button
                type="button"
                disabled={isPaid || busy}
                onClick={handleStaffPay}
                className="flex h-11 items-center justify-center rounded-[14px] bg-[#16A34A] px-3 text-sm font-bold text-white transition hover:bg-[#15803D] disabled:opacity-45"
              >
                Lunas
              </button>
              <a
                href={staffWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center justify-center rounded-[14px] bg-white px-3 text-sm font-bold text-[#0F1F2E] transition hover:bg-[#F4F7F9]"
              >
                WA
              </a>
            </div>
          </div>
        )}

        {/* QRIS PAYMENT VIEW — matches Figma 39:1490 */}
        {showQris && !isPaid ? (
          <section className="card-shadow flex flex-col items-center gap-3.5 rounded-[20px] border border-[#E3E9EE] bg-white p-5 text-center">
            <div className="flex w-full items-center justify-between">
              <h1 className="text-base font-bold text-[#0F1F2E]">Pembayaran QRIS</h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1D6] px-3 py-1 text-xs font-semibold text-[#92400E]">
                <HourglassIcon size={12} color="#92400E" />
                Belum Lunas
              </span>
            </div>

            <p className="text-xs text-[#44586B]">
              Grand Total {order.invoice.invoiceCode}
            </p>
            <p className="text-[28px] font-bold leading-none text-[#087572]">
              {formatRupiah(order.invoice.grandTotal)}
            </p>

            {order.tenant.qrisImageUrl ? (
              <img
                src={order.tenant.qrisImageUrl}
                alt={`QRIS ${order.tenant.name}`}
                className="h-[220px] w-[220px] rounded-xl border border-[#0F1F2E] bg-white object-contain p-2"
              />
            ) : (
              <div className="flex h-[180px] w-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-[#8091A3] bg-[#F4F7F9] p-4 text-center">
                <p className="text-xs font-semibold text-[#2B3F52]">
                  Gambar QRIS statis belum diunggah oleh toko.
                </p>
                <p className="mt-1 text-[11px] text-[#5B6E80]">
                  Silakan konfirmasi pembayaran langsung melalui WhatsApp Admin di bawah.
                </p>
              </div>
            )}

            <p className="text-[11px] text-[#5B6E80]">
              {order.tenant.name} · NMID: {order.tenant.qrisNmid || "ID102003948"}
            </p>

            <a
              href={qrisConfirmWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-[52px] w-full items-center justify-center rounded-[14px] bg-[#15803D] text-sm font-bold text-white transition hover:bg-[#166534]"
            >
              Saya Sudah Bayar (Konfirmasi WA)
            </a>

            <button
              type="button"
              onClick={() => setShowQris(false)}
              className="flex h-12 w-full items-center justify-center gap-1.5 rounded-[14px] bg-[#F4F7F9] text-sm font-bold text-[#2B3F52] transition hover:bg-[#E3E9EE]"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Detail Nota
            </button>
          </section>
        ) : (
          /* MAIN TRACKING CARD — matches Figma 39:1209 & 39:1236 */
          <section className="card-shadow flex flex-col gap-3.5 rounded-[20px] border border-[#E3E9EE] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#087572]">
                {order.tenant.name}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B6E80] hover:text-[#0F1F2E]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#166534]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Disalin" : "Salin Kode"}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <h1 className="text-[22px] font-bold text-[#0F1F2E]">
                {order.orderCode}
              </h1>
              {isDone ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCF5E5] px-3 py-1.5 text-xs font-semibold text-[#166534]">
                  ✓ Selesai
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5EFFE] px-3 py-1.5 text-xs font-semibold text-[#1D4ED8]">
                  ● Diproses
                </span>
              )}
            </div>

            {/* 2-Step Progress Bar */}
            <div className="flex items-center gap-2">
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#087572] px-3 py-1.5 text-xs font-semibold text-white">
                {isDone ? "✓" : "●"} 1. Diproses
              </span>
              <div
                className={`h-1 flex-1 rounded-full ${
                  isDone ? "bg-[#087572]" : "bg-[#E3E9EE]"
                }`}
              />
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  isDone
                    ? "bg-[#087572] text-white"
                    : "bg-[#F4F7F9] text-[#5B6E80]"
                }`}
              >
                {isDone ? "✓ " : ""}2. Selesai
              </span>
            </div>

            {/* ETA or Rack Note */}
            {isDone ? (
              <>
                {order.completionNote && (
                  <div className="flex flex-col gap-1 rounded-xl bg-[#FFF1D6] px-3.5 py-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#92400E]">
                      <RackIcon size={13} color="#92400E" />
                      Catatan Selesai / Lokasi Rak
                    </span>
                    <span className="text-base font-bold text-[#0F1F2E]">
                      {order.completionNote}
                    </span>
                  </div>
                )}
                <p className="text-[13px] font-semibold text-[#166534]">
                  Cucian sudah selesai &amp; siap diambil.
                </p>
              </>
            ) : (
              <div className="flex flex-col gap-1 rounded-xl bg-[#E6FAF8] px-3.5 py-3">
                <span className="text-[11px] font-semibold text-[#065F5C]">
                  Estimasi Selesai
                </span>
                <span className="text-lg font-bold text-[#0F1F2E]">
                  {formatEta(order.etaAt)}
                </span>
              </div>
            )}

            {/* Service & Customer Details */}
            <div className="space-y-1 text-[13px] text-[#2B3F52]">
              <p className="font-semibold text-[#0F1F2E]">
                {order.serviceName} · {order.quantity} {order.unit} ·{" "}
                {formatRupiah(order.subtotal)}
              </p>
              <p className="text-xs text-[#5B6E80]">
                Pelanggan: {order.customer.name} ({order.customer.maskedPhone})
              </p>
            </div>

            {/* Sibling orders in same Invoice */}
            {siblingOrders.length > 0 && (
              <div className="flex flex-col gap-1.5 rounded-xl bg-[#F4F7F9] px-3 py-2.5">
                <span className="text-[11px] font-semibold text-[#44586B]">
                  Struk lain dalam transaksi {order.invoice.invoiceCode}:
                </span>
                {siblingOrders.map((sib) => (
                  <Link
                    key={sib.id}
                    href={`/track/${sib.orderCode}`}
                    className="text-xs font-bold text-[#087572] hover:underline"
                  >
                    {sib.orderCode} · {sib.serviceName} ({sib.currentStatus}) →
                  </Link>
                ))}
              </div>
            )}

            {/* Grand Total & Payment Status */}
            <div className="flex items-center justify-between border-t border-[#E3E9EE] pt-3">
              <div>
                <p className="text-xs text-[#5B6E80]">
                  Grand Total ({order.invoice.invoiceCode})
                </p>
                <p className="text-base font-bold text-[#0F1F2E]">
                  {formatRupiah(order.invoice.grandTotal)}
                </p>
              </div>
              {isPaid ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#DCF5E5] px-3 py-1 text-xs font-semibold text-[#166534]">
                  ✓ Lunas
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1D6] px-3 py-1 text-xs font-semibold text-[#92400E]">
                  <HourglassIcon size={12} color="#92400E" />
                  Belum Lunas
                </span>
              )}
            </div>

            {/* Pay via QRIS button when unpaid */}
            {!isPaid && (
              <button
                type="button"
                onClick={() => setShowQris(true)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] bg-[#087572] text-sm font-bold text-white transition hover:bg-[#065F5C]"
              >
                <QrCode className="h-4 w-4" />
                <span>Bayar via QRIS ({formatRupiah(order.invoice.grandTotal)})</span>
              </button>
            )}

            {/* WhatsApp Customer Support */}
            <a
              href={supportWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 w-full items-center justify-center rounded-[14px] bg-[#15803D] text-sm font-bold text-white transition hover:bg-[#166534]"
            >
              Tanya Admin via WhatsApp
            </a>

            {/* Status Logs */}
            {order.statusLogs.length > 0 && (
              <div className="border-t border-[#E3E9EE] pt-3">
                <p className="mb-2 text-[11px] font-semibold text-[#5B6E80]">
                  Riwayat Status
                </p>
                <ul className="space-y-1.5 text-xs text-[#44586B]">
                  {order.statusLogs.map((log) => (
                    <li key={log.id} className="flex items-start justify-between gap-2">
                      <span>
                        <strong className="text-[#0F1F2E]">{log.status}</strong>
                        {log.note ? ` — ${log.note}` : ""}
                      </span>
                      <span className="shrink-0 text-[11px] text-[#5B6E80]">
                        {new Date(log.createdAt).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "Asia/Jakarta",
                        })}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        <div className="text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-[#087572] hover:underline"
          >
            ← Cek Kode Nota Lain
          </Link>
        </div>
      </div>

      <CompleteOrderModal
        open={completeOpen}
        orderCode={order.orderCode}
        loading={busy}
        onClose={() => setCompleteOpen(false)}
        onConfirm={handleStaffComplete}
      />
    </div>
  );
}
