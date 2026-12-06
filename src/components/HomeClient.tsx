"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogoMark, ScanQrIcon } from "./Icons";
import { LoginModal } from "./LoginModal";
import { QrScannerModal } from "./QrScannerModal";
import { formatRupiah } from "@/lib/format";

interface PublicService {
  id: string;
  name: string;
  price: number;
  unit: string;
  estimatedHours: number;
}

interface HomeClientProps {
  tenantName: string;
  tenantSlug: string;
  services: PublicService[];
  loggedInRole: string | null;
}

export function HomeClient({
  tenantName,
  tenantSlug,
  services,
  loggedInRole,
}: HomeClientProps) {
  const router = useRouter();
  const [loginOpen, setLoginOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const navigateToOrder = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      setError("Masukkan kode nota terlebih dahulu.");
      return;
    }
    // Extract order code if scanned full URL
    const match = trimmed.match(/track\/([A-Za-z0-9-]+)/i);
    const extracted = (match ? match[1] : trimmed).toUpperCase();
    setError("");
    router.push(`/track/${encodeURIComponent(extracted)}`);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateToOrder(code);
  };

  const dashboardHref = loggedInRole === "superadmin" ? "/platform" : "/admin";

  return (
    <div className="min-h-screen bg-[#F5FBFB]">
      {/* Navbar — matches Web 39:348 & Mobile 39:1168 */}
      <header className="border-b border-[#E3E9EE] bg-white">
        <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between px-5 sm:h-[76px] sm:px-16">
          <Link href="/" className="flex items-center gap-3">
            <LogoMark size={40} />
            <div className="flex flex-col">
              <span className="text-base font-bold leading-tight text-[#0F1F2E] sm:text-lg">
                LaundryLog
              </span>
              <span className="hidden text-xs text-[#44586B] sm:inline">
                {tenantName}
              </span>
            </div>
          </Link>

          {loggedInRole ? (
            <Link
              href={dashboardHref}
              className="flex h-10 items-center justify-center rounded-[14px] border-[1.5px] border-[#087572] bg-white px-4 text-sm font-bold text-[#087572] transition hover:bg-[#E6FAF8] sm:h-11 sm:px-5"
            >
              {loggedInRole === "superadmin" ? "Platform Admin" : "Buka Kasir"}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setLoginOpen(true)}
              className="flex h-9 items-center justify-center rounded-[14px] border-[1.5px] border-[#087572] bg-white px-4 text-sm font-bold text-[#087572] transition hover:bg-[#E6FAF8] sm:h-11 sm:px-5"
            >
              Login Admin
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex max-w-[1440px] flex-col items-center gap-6 px-5 py-6 sm:gap-9 sm:px-16 sm:py-14">
        {/* Hero QR Card */}
        <section className="card-shadow flex w-full max-w-[620px] flex-col items-center gap-3.5 rounded-[20px] border border-[#E3E9EE] bg-white p-6 text-center sm:rounded-3xl sm:p-10">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E6FAF8] px-3 py-1.5 text-xs font-semibold text-[#065F5C]">
            <span className="font-bold">●</span>
            <span>Zero-Login · Real-Time Tracking</span>
          </div>

          <h1 className="text-[22px] font-bold tracking-tight text-[#0F1F2E] sm:text-[32px]">
            Pantau Cucian Tanpa Ribet
          </h1>

          <p className="max-w-[520px] text-[13px] leading-relaxed text-[#44586B] sm:text-[15px]">
            Scan QR Code pada struk Anda untuk melihat status Diproses/Selesai,
            estimasi jam beres, dan total tagihan.
          </p>

          <button
            type="button"
            onClick={() => setScanOpen(true)}
            className="mt-1 flex h-[52px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#087572] px-5 text-base font-bold text-white transition hover:bg-[#065F5C] sm:h-[56px]"
          >
            <ScanQrIcon size={20} color="#FFFFFF" />
            <span>Scan QR Nota Saya</span>
          </button>

          {/* Manual Fallback Input */}
          <form onSubmit={handleManualSubmit} className="flex w-full items-center gap-2.5">
            <input
              id="track-order-code"
              name="orderCode"
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setError("");
              }}
              placeholder="Atau ketik kode nota (mis. LL-8F4K2A)"
              className="h-11 flex-1 rounded-xl border border-[#8091A3] bg-[#F4F7F9] px-3.5 text-xs text-[#0F1F2E] placeholder-[#5B6E80] outline-none transition focus:border-[#2F7DF6] focus:bg-white sm:h-12 sm:text-sm"
            />
            <button
              type="submit"
              className="flex h-11 w-[88px] shrink-0 items-center justify-center rounded-[14px] bg-[#E6FAF8] text-sm font-bold text-[#065F5C] transition hover:bg-[#C2F2EE] sm:h-12 sm:w-[120px]"
            >
              Cek
            </button>
          </form>

          {error && (
            <p className="w-full text-left text-xs font-semibold text-[#991B1B]">
              {error}
            </p>
          )}

          {/* Pickup CTA */}
          <Link
            href={`/pickup?t=${encodeURIComponent(tenantSlug)}`}
            className="flex h-11 w-full items-center justify-center rounded-[14px] border-[1.5px] border-[#087572] bg-[#E6FAF8] px-5 text-sm font-bold text-[#065F5C] transition hover:bg-[#C2F2EE]"
          >
            Pesan Antar-Jemput
          </Link>
        </section>

        {/* Desktop 4 Service Cards (matches Web 39:348) */}
        <section className="hidden w-full max-w-[1020px] grid-cols-2 gap-5 sm:grid lg:grid-cols-4">
          {services.slice(0, 4).map((svc) => (
            <div
              key={svc.id}
              className="card-shadow flex flex-col gap-2.5 rounded-2xl border border-[#E3E9EE] bg-white p-5"
            >
              <h2 className="text-[15px] font-bold text-[#0F1F2E]">{svc.name}</h2>
              <p className="text-lg font-bold text-[#087572]">
                {formatRupiah(svc.price)}/{svc.unit}
              </p>
              <p className="text-xs text-[#5B6E80]">
                Estimasi {svc.estimatedHours} jam
              </p>
            </div>
          ))}
        </section>

        {/* Mobile Compact Services Card (matches Mobile 39:1168) */}
        <section className="card-shadow flex w-full flex-col gap-3.5 rounded-[18px] border border-[#E3E9EE] bg-white p-[18px] sm:hidden">
          <h2 className="text-[15px] font-bold text-[#0F1F2E]">
            Layanan {tenantName}
          </h2>
          {services.slice(0, 4).map((svc) => (
            <div
              key={svc.id}
              className="flex items-center justify-between text-[13px]"
            >
              <span className="text-[#2B3F52]">
                {svc.name} ({svc.estimatedHours} jam)
              </span>
              <span className="font-bold text-[#087572]">
                {formatRupiah(svc.price)}/{svc.unit}
              </span>
            </div>
          ))}
        </section>
      </main>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      <QrScannerModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onScanSuccess={(decoded) => {
          setScanOpen(false);
          navigateToOrder(decoded);
        }}
      />
    </div>
  );
}
