"use client";

import React from "react";
import { AdminNavbar } from "./AdminNavbar";
import { QrCodeCanvas } from "./QrCodeCanvas";
import { getAppUrl } from "@/lib/format";

interface PromoPrintClientProps {
  userName: string;
  userRole: string;
  tenantName: string;
  tenantSlug: string;
  tenantAddress: string;
  serviceNames: string[];
}

export function PromoPrintClient({
  userName,
  userRole,
  tenantName,
  tenantSlug,
  tenantAddress,
  serviceNames,
}: PromoPrintClientProps) {
  const appUrl = getAppUrl();
  const pickupUrl = `${appUrl}/pickup?t=${encodeURIComponent(tenantSlug)}`;
  const homeUrl = `${appUrl}/`;

  return (
    <div className="min-h-screen bg-[#F5FBFB]">
      <AdminNavbar userName={userName} userRole={userRole} />

      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-7 sm:px-8 lg:px-12">
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-[#0F1F2E]">
            Materi Promosi Siap Cetak (@media print)
          </h1>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex h-12 items-center justify-center rounded-[14px] bg-[#087572] px-6 text-sm font-bold text-white transition hover:bg-[#065F5C]"
          >
            Cetak / Simpan PDF
          </button>
        </div>

        {/* Matches Figma 39:744 — Brosur A5 & Stiker Meja */}
        <div className="promo-print-grid grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Brosur A5 */}
          <section className="card-shadow flex min-h-[420px] flex-col items-center justify-center gap-3.5 rounded-[20px] bg-[#087572] p-8 text-center">
            <h2 className="text-2xl font-bold text-white">{tenantName}</h2>
            <p className="text-base font-semibold text-[#C2F2EE]">
              Mager keluar kos? Cucian kami jemput!
            </p>
            <div className="my-2 rounded-xl bg-white p-2">
              <QrCodeCanvas value={pickupUrl} size={180} />
            </div>
            <p className="text-sm font-bold text-[#FFC93C]">
              Scan untuk Pesan Antar-Jemput
            </p>
            <p className="text-[13px] text-white">
              {serviceNames.slice(0, 3).join(" · ")}
            </p>
            <p className="text-xs text-[#C2F2EE]">{tenantAddress}</p>
          </section>

          {/* Stiker Meja Kasir */}
          <section className="card-shadow flex min-h-[420px] flex-col items-center justify-center gap-3.5 rounded-[20px] border border-[#E3E9EE] bg-white p-8 text-center">
            <span className="text-sm font-semibold text-[#44586B]">
              Stiker Meja Kasir
            </span>
            <div className="my-2">
              <QrCodeCanvas value={homeUrl} size={160} />
            </div>
            <h2 className="text-base font-bold text-[#0F1F2E]">
              Scan QR di Struk Anda
            </h2>
            <p className="text-xs text-[#5B6E80]">
              Pantau cucian real-time tanpa login
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
