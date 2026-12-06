"use client";

import React, { useState } from "react";
import { X, Copy, Check, ExternalLink } from "lucide-react";
import { HourglassIcon } from "./Icons";
import { QrCodeCanvas } from "./QrCodeCanvas";
import { formatEta, formatRupiah, getAppUrl } from "@/lib/format";
import { buildOrderWhatsAppUrl } from "@/lib/notifications";

export interface ReceiptOrderItem {
  id: string;
  orderCode: string;
  serviceName: string;
  quantity: number;
  unit: string;
  subtotal: number;
  currentStatus: string;
  etaAt: string;
}

export interface ReceiptInvoiceData {
  id: string;
  invoiceCode: string;
  grandTotal: number;
  paymentStatus: string;
  customer: { name: string; phone: string };
  tenant: { name: string };
  orders: ReceiptOrderItem[];
}

interface ReceiptQrModalProps {
  invoice: ReceiptInvoiceData | null;
  onClose: () => void;
}

export function ReceiptQrModal({ invoice, onClose }: ReceiptQrModalProps) {
  const [copied, setCopied] = useState(false);

  if (!invoice) return null;

  const appUrl = getAppUrl();
  const firstOrder = invoice.orders[0];
  const primaryTrackUrl = firstOrder ? `${appUrl}/track/${firstOrder.orderCode}` : appUrl;

  const waUrl = firstOrder
    ? buildOrderWhatsAppUrl({
        customerName: invoice.customer.name,
        customerPhone: invoice.customer.phone,
        orderCode: firstOrder.orderCode,
        serviceName: firstOrder.serviceName,
        quantity: firstOrder.quantity,
        unit: firstOrder.unit,
        status: firstOrder.currentStatus,
        etaAt: firstOrder.etaAt,
        invoiceCode: invoice.invoiceCode,
        grandTotal: invoice.grandTotal,
        paymentStatus: invoice.paymentStatus,
        tenantName: invoice.tenant.name,
      })
    : "#";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(primaryTrackUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1F2E]/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="modal-shadow thermal-receipt max-h-[92vh] w-full max-w-[540px] overflow-y-auto rounded-3xl bg-white p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#0F1F2E]">
              Nota &amp; Label QR · {invoice.invoiceCode}
            </h2>
            <p className="text-xs text-[#44586B]">
              {invoice.customer.name} · {invoice.customer.phone}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {invoice.paymentStatus === "paid" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCF5E5] px-3 py-1 text-xs font-semibold text-[#166534]">
                ✓ Lunas
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1D6] px-3 py-1 text-xs font-semibold text-[#92400E]">
                <HourglassIcon size={13} color="#92400E" />
                Belum Lunas
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="no-print rounded-lg p-1.5 text-[#5B6E80] hover:bg-[#F4F7F9]"
              aria-label="Tutup modal nota"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Separate QR Label Cards per Service */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {invoice.orders.map((ord) => {
            const url = `${appUrl}/track/${ord.orderCode}`;
            return (
              <div
                key={ord.id}
                className="flex flex-col items-center gap-2 rounded-xl border border-[#E3E9EE] bg-[#F4F7F9] p-4 text-center"
              >
                <span className="text-xs font-bold text-[#087572]">
                  {invoice.tenant.name}
                </span>
                <QrCodeCanvas value={url} size={116} />
                <span className="text-base font-bold text-[#0F1F2E]">
                  {ord.orderCode}
                </span>
                <span className="text-xs text-[#44586B]">
                  {ord.serviceName} · {ord.quantity} {ord.unit}
                </span>
                <span className="text-[11px] font-semibold text-[#087572]">
                  ETA {formatEta(ord.etaAt)}
                </span>
                <span className="text-xs font-bold text-[#0F1F2E]">
                  {formatRupiah(ord.subtotal)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Grand Total */}
        <div className="mt-4 flex items-center justify-between border-t border-[#E3E9EE] pt-4">
          <span className="text-[13px] font-semibold text-[#44586B]">
            Grand Total (1x Bayar)
          </span>
          <span className="text-[24px] font-bold text-[#0F1F2E]">
            {formatRupiah(invoice.grandTotal)}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="no-print mt-5 flex flex-col gap-2.5">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 w-full items-center justify-center rounded-[14px] bg-[#15803D] text-sm font-bold text-white transition hover:bg-[#166534]"
          >
            Kirim Nota via WhatsApp
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex h-12 w-full items-center justify-center rounded-[14px] bg-[#087572] text-sm font-bold text-white transition hover:bg-[#065F5C]"
          >
            Cetak Label QR
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#087572] bg-white text-xs font-bold text-[#087572] transition hover:bg-[#E6FAF8]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Link Disalin!" : "Salin Link"}
            </button>
            {firstOrder && (
              <a
                href={`/track/${firstOrder.orderCode}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#F4F7F9] text-xs font-bold text-[#2B3F52] transition hover:bg-[#E3E9EE]"
              >
                Buka Tracking <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
