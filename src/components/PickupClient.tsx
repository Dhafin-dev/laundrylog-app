"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LogoMark } from "./Icons";
import { formatRupiah } from "@/lib/format";

interface PickupService {
  id: string;
  name: string;
  price: number;
  unit: string;
  estimatedHours: number;
  isRecommended: boolean;
}

interface PickupClientProps {
  tenantName: string;
  tenantSlug: string;
  services: PickupService[];
}

const TIME_SLOTS = ["Pagi 09-11", "Siang 12-14", "Sore 15-17"];

export function PickupClient({ tenantName, tenantSlug, services }: PickupClientProps) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [slot, setSlot] = useState("Sore 15-17");
  const [serviceId, setServiceId] = useState(
    services.find((s) => s.isRecommended)?.id ?? services[0]?.id ?? ""
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/pickup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantSlug,
          customerName: customerName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          scheduledSlot: slot,
          serviceId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim permintaan.");
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5FBFB] px-4 py-6">
      <div className="mx-auto flex w-full max-w-[420px] flex-col gap-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark size={34} />
            <div>
              <p className="text-sm font-bold text-[#0F1F2E]">LaundryLog</p>
              <p className="text-[11px] text-[#44586B]">{tenantName}</p>
            </div>
          </Link>
          <Link href="/" className="text-xs font-semibold text-[#087572] hover:underline">
            ← Beranda
          </Link>
        </div>

        {submitted ? (
          <section className="card-shadow flex flex-col items-center gap-3 rounded-[20px] border border-[#E3E9EE] bg-white p-7 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DCF5E5] text-xl font-bold text-[#166534]">
              ✓
            </div>
            <h1 className="text-lg font-bold text-[#0F1F2E]">
              Permintaan Jemput Diterima!
            </h1>
            <p className="text-sm text-[#44586B]">
              Kurir <strong>{tenantName}</strong> akan menjemput cucian Anda pada slot{" "}
              <strong>{slot}</strong> di alamat <em>{address}</em>. Link tracking QR
              akan dikirim via WhatsApp setelah cucian ditimbang.
            </p>
            <Link
              href="/"
              className="mt-2 flex h-12 w-full items-center justify-center rounded-[14px] bg-[#087572] text-sm font-bold text-white"
            >
              Kembali ke Beranda
            </Link>
          </section>
        ) : (
          /* Matches Figma 39:1459 */
          <section className="card-shadow rounded-[20px] border border-[#E3E9EE] bg-white p-5">
            <h1 className="text-lg font-bold text-[#0F1F2E]">Pesan Antar-Jemput</h1>
            <p className="mt-1 text-xs text-[#44586B]">
              Cukup isi data singkat, kurir kami jemput langsung ke kos/rumah Anda.
            </p>

            {error && (
              <div className="mt-3 rounded-xl bg-[#FDE4E4] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-[#2B3F52]">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Rina"
                    className="h-10 w-full rounded-[10px] border border-[#8091A3] px-3 text-[13px] text-[#0F1F2E] outline-none focus:border-[#2F7DF6]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-[#2B3F52]">
                    No. WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="081234567890"
                    className="h-10 w-full rounded-[10px] border border-[#8091A3] px-3 text-[13px] text-[#0F1F2E] outline-none focus:border-[#2F7DF6]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#2B3F52]">
                  Alamat Kos / Rumah
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Jl. Melati No. 12, Kamar B3"
                  className="h-10 w-full rounded-[10px] border border-[#8091A3] px-3 text-[13px] text-[#0F1F2E] outline-none focus:border-[#2F7DF6]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-[#2B3F52]">
                  Slot Waktu Jemput
                </label>
                <div className="flex flex-wrap gap-2">
                  {TIME_SLOTS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSlot(s)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        slot === s
                          ? "bg-[#087572] text-white"
                          : "bg-[#F4F7F9] text-[#2B3F52]"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[11px] font-semibold text-[#2B3F52]">
                  Pilih Layanan
                </label>
                <div className="space-y-2">
                  {services.map((svc) => {
                    const selected = serviceId === svc.id;
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => setServiceId(svc.id)}
                        className={`flex h-14 w-full items-center justify-between rounded-xl px-3.5 text-left transition ${
                          selected
                            ? "border-[1.5px] border-[#087572] bg-[#E6FAF8]"
                            : "bg-[#F4F7F9] hover:bg-[#E3E9EE]/60"
                        }`}
                      >
                        <div>
                          <p
                            className={`text-[13px] ${
                              selected
                                ? "font-bold text-[#0F1F2E]"
                                : "font-medium text-[#2B3F52]"
                            }`}
                          >
                            {svc.name}
                          </p>
                          <p className="text-[11px] text-[#5B6E80]">
                            {formatRupiah(svc.price)}/{svc.unit} · {svc.estimatedHours} jam
                          </p>
                        </div>
                        {svc.isRecommended ? (
                          <span className="rounded-full bg-[#FFC93C] px-3 py-1 text-xs font-semibold text-[#0F1F2E]">
                            ★ Rekomendasi
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-[#087572]">
                            {formatRupiah(svc.price)}/{svc.unit}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex h-[52px] w-full items-center justify-center rounded-[14px] bg-[#087572] text-base font-bold text-white transition hover:bg-[#065F5C] disabled:opacity-60"
              >
                {submitting ? "Mengirim..." : "Pesan Jemput Sekarang"}
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
