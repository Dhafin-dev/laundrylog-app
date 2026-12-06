"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminNavbar } from "./AdminNavbar";
import { CompleteOrderModal } from "./CompleteOrderModal";
import { ReceiptInvoiceData, ReceiptQrModal } from "./ReceiptQrModal";
import { EyeIcon, HourglassIcon, RackIcon, ScooterIcon } from "./Icons";
import { formatEta, formatRupiah, normalizePhone } from "@/lib/format";
import { buildOrderWhatsAppUrl } from "@/lib/notifications";

export interface ServiceOption {
  id: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  estimatedHours: number;
}

export interface DashboardOrder {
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
  trackingViews: number;
  createdAt: string;
  customer: { id: string; name: string; phone: string };
  tenant: { name: string; whatsappNumber: string };
  invoice: {
    id: string;
    invoiceCode: string;
    grandTotal: number;
    paymentStatus: string;
    orders: {
      id: string;
      orderCode: string;
      serviceName: string;
      quantity: number;
      unit: string;
      subtotal: number;
      currentStatus: string;
      etaAt: string;
    }[];
  };
}

export interface DashboardPickup {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  scheduledSlot: string;
  status: string;
  serviceId: string | null;
  service: { id: string; name: string; price: number; unit: string; estimatedHours: number } | null;
  createdAt: string;
}

interface AdminDashboardClientProps {
  userName: string;
  userRole: string;
  tenantName: string;
  services: ServiceOption[];
  initialOrders: DashboardOrder[];
  initialPickups: DashboardPickup[];
}

const FILTER_TABS = ["Semua", "Diproses", "Selesai", "Belum Lunas", "Antrean Jemput"] as const;

export function AdminDashboardClient({
  userName,
  userRole,
  tenantName,
  services,
  initialOrders,
  initialPickups,
}: AdminDashboardClientProps) {
  const [orders, setOrders] = useState<DashboardOrder[]>(initialOrders);
  const [pickups, setPickups] = useState<DashboardPickup[]>(initialPickups);
  const [activeFilter, setActiveFilter] = useState<(typeof FILTER_TABS)[number]>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Checkout Form State
  const [phone, setPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [detectedCustomer, setDetectedCustomer] = useState<string | null>(null);
  const [items, setItems] = useState<{ serviceId: string; quantity: string }[]>([
    { serviceId: services[0]?.id ?? "", quantity: "1" },
  ]);
  const [paymentStatus, setPaymentStatus] = useState<"unpaid" | "paid">("unpaid");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "qris" | "transfer">("cash");
  const [isPickup, setIsPickup] = useState(false);
  const [deliveryFee, setDeliveryFee] = useState("5000");
  const [convertingPickupId, setConvertingPickupId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Modals
  const [completeTarget, setCompleteTarget] = useState<DashboardOrder | null>(null);
  const [completing, setCompleting] = useState(false);
  const [receiptInvoice, setReceiptInvoice] = useState<ReceiptInvoiceData | null>(null);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  // Auto-lookup returning customer by phone
  useEffect(() => {
    const normalized = normalizePhone(phone);
    if (normalized.length < 9) {
      setDetectedCustomer(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/customers/lookup?phone=${encodeURIComponent(normalized)}`);
        const data = await res.json();
        if (data.customer) {
          setDetectedCustomer(data.customer.name);
          setCustomerName(data.customer.name);
        } else {
          setDetectedCustomer(null);
        }
      } catch {}
    }, 300);
    return () => clearTimeout(timer);
  }, [phone]);

  const serviceMap = useMemo(() => new Map(services.map((s) => [s.id, s])), [services]);

  const computedLines = useMemo(() => {
    const now = Date.now();
    return items.map((item) => {
      const svc = serviceMap.get(item.serviceId);
      const qty = parseFloat(item.quantity) || 0;
      const subtotal = svc ? Math.round(svc.price * qty) : 0;
      const etaAt = svc ? new Date(now + svc.estimatedHours * 3600 * 1000) : new Date(now);
      return { svc, qty, subtotal, etaAt };
    });
  }, [items, serviceMap]);

  const grandTotal = useMemo(() => {
    const sum = computedLines.reduce((acc, l) => acc + l.subtotal, 0);
    return sum + (isPickup ? Math.max(0, Number(deliveryFee) || 0) : 0);
  }, [computedLines, isPickup, deliveryFee]);

  const stats = useMemo(() => {
    const diproses = orders.filter((o) => o.currentStatus === "Diproses").length;
    const selesai = orders.filter((o) => o.currentStatus === "Selesai").length;
    const belumLunas = orders.filter((o) => o.invoice.paymentStatus === "unpaid").length;
    return { diproses, selesai, belumLunas };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (activeFilter === "Diproses" && o.currentStatus !== "Diproses") return false;
      if (activeFilter === "Selesai" && o.currentStatus !== "Selesai") return false;
      if (activeFilter === "Belum Lunas" && o.invoice.paymentStatus !== "unpaid") return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hit =
          o.orderCode.toLowerCase().includes(q) ||
          o.invoice.invoiceCode.toLowerCase().includes(q) ||
          o.customer.name.toLowerCase().includes(q) ||
          o.customer.phone.includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [orders, activeFilter, searchQuery]);

  const pendingPickups = useMemo(
    () => pickups.filter((p) => p.status === "pending" || p.status === "picked_up"),
    [pickups]
  );

  const refreshData = async () => {
    const [ordRes, pickRes] = await Promise.all([
      fetch("/api/admin/orders"),
      fetch("/api/admin/pickups"),
    ]);
    if (ordRes.ok) {
      const d = await ordRes.json();
      setOrders(d.orders);
    }
    if (pickRes.ok) {
      const p = await pickRes.json();
      setPickups(p.pickups);
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        customerName: customerName.trim(),
        phone: normalizePhone(phone),
        items: items.map((i) => ({
          serviceId: i.serviceId,
          quantity: parseFloat(i.quantity) || 0,
        })),
        paymentStatus,
        paymentMethod,
        isPickup,
        deliveryFee: isPickup ? Number(deliveryFee) || 0 : 0,
        pickupRequestId: convertingPickupId,
      };
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Gagal membuat pesanan.");
        setSubmitting(false);
        return;
      }

      setReceiptInvoice({
        id: data.invoice.id,
        invoiceCode: data.invoice.invoiceCode,
        grandTotal: data.invoice.grandTotal,
        paymentStatus: data.invoice.paymentStatus,
        customer: data.invoice.customer,
        tenant: data.invoice.tenant,
        orders: data.invoice.orders,
      });

      // Reset form
      setPhone("");
      setCustomerName("");
      setDetectedCustomer(null);
      setItems([{ serviceId: services[0]?.id ?? "", quantity: "1" }]);
      setPaymentStatus("unpaid");
      setIsPickup(false);
      setConvertingPickupId(null);

      await refreshData();
      showToast(
        "success",
        `Berhasil menerbitkan ${data.invoice.orders.length} struk QR (${data.invoice.invoiceCode}).`
      );
    } catch {
      showToast("error", "Gagal terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteOrder = async (note: string | null) => {
    if (!completeTarget) return;
    setCompleting(true);
    try {
      const res = await fetch(`/api/admin/orders/${completeTarget.id}/complete`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completionNote: note }),
      });
      if (res.ok) {
        await refreshData();
        showToast("success", `Pesanan ${completeTarget.orderCode} ditandai Selesai.`);
        setCompleteTarget(null);
      } else {
        showToast("error", "Gagal memperbarui status.");
      }
    } finally {
      setCompleting(false);
    }
  };

  const handlePayInvoice = async (invoiceId: string, invoiceCode: string) => {
    const res = await fetch(`/api/admin/invoices/${invoiceId}/pay`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentMethod: "qris" }),
    });
    if (res.ok) {
      await refreshData();
      showToast("success", `Transaksi ${invoiceCode} ditandai Lunas.`);
    } else {
      showToast("error", "Gagal menandai lunas.");
    }
  };

  const handleConvertPickup = (p: DashboardPickup) => {
    setPhone(p.phone);
    setCustomerName(p.customerName);
    setIsPickup(true);
    setConvertingPickupId(p.id);
    if (p.serviceId) {
      setItems([{ serviceId: p.serviceId, quantity: "1" }]);
    }
    setActiveFilter("Semua");
    showToast("success", `Data penjemputan ${p.customerName} dimuat ke form kasir.`);
  };

  const handleCancelPickup = async (id: string) => {
    await fetch("/api/admin/pickups", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "cancelled" }),
    });
    await refreshData();
    showToast("success", "Permintaan penjemputan dibatalkan.");
  };

  return (
    <div className="min-h-screen bg-[#F5FBFB]">
      <AdminNavbar userName={userName} userRole={userRole} brandTitle="LaundryLog Kasir" />

      {toast && (
        <div className="no-print fixed right-5 top-20 z-50">
          <div
            className={`modal-shadow rounded-[14px] border px-4 py-3 text-sm font-semibold ${
              toast.type === "success"
                ? "border-[#166534]/30 bg-[#DCF5E5] text-[#166534]"
                : "border-[#991B1B]/30 bg-[#FDE4E4] text-[#991B1B]"
            }`}
          >
            {toast.type === "success" ? "✓ " : "! "}
            {toast.text}
          </div>
        </div>
      )}

      <main className="mx-auto grid max-w-[1440px] grid-cols-1 gap-7 px-4 py-6 sm:px-8 lg:grid-cols-[480px_1fr] lg:px-12">
        {/* LEFT COLUMN: Form Kasir Cepat */}
        <section className="card-shadow h-fit rounded-[20px] border border-[#E3E9EE] bg-white p-6 lg:sticky lg:top-24">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-[22px] font-bold text-[#0F1F2E]">Pesanan Baru</h1>
            {convertingPickupId && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E5EFFE] px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
                <ScooterIcon size={13} color="#1D4ED8" />
                Konversi Jemput
              </span>
            )}
          </div>

          <form onSubmit={handleCreateOrder} className="space-y-4">
            {/* Nomor WhatsApp */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#2B3F52]">
                Nomor WhatsApp
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="081234567890"
                className="h-11 w-full rounded-xl border border-[#8091A3] bg-white px-3.5 text-sm text-[#0F1F2E] outline-none focus:border-[#2F7DF6]"
              />
              {detectedCustomer ? (
                <p className="text-xs font-semibold text-[#166534]">
                  ✓ Pelanggan lama ditemukan: {detectedCustomer}
                </p>
              ) : (
                <p className="text-[11px] text-[#5B6E80]">
                  Otomatis diubah ke format 628xx
                </p>
              )}
            </div>

            {/* Nama Pelanggan */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#2B3F52]">
                Nama Pelanggan
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama pelanggan"
                className="h-11 w-full rounded-xl border border-[#8091A3] bg-white px-3.5 text-sm text-[#0F1F2E] outline-none focus:border-[#2F7DF6]"
              />
            </div>

            {/* Layanan Multi-Struk */}
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-[#2B3F52]">
                Layanan (Otomatis Pisah Struk QR)
              </label>

              {items.map((item, idx) => {
                const line = computedLines[idx];
                const stepVal = line?.svc?.unit === "kg" ? "0.1" : "1";
                return (
                  <div
                    key={idx}
                    className="space-y-2 rounded-xl bg-[#F4F7F9] p-3"
                  >
                    <div className="flex items-center gap-2">
                      <select
                        value={item.serviceId}
                        onChange={(e) => {
                          const next = [...items];
                          next[idx] = { ...next[idx], serviceId: e.target.value };
                          setItems(next);
                        }}
                        className="h-10 flex-1 rounded-lg border border-[#C9D3DC] bg-white px-2.5 text-[13px] font-semibold text-[#0F1F2E] outline-none focus:border-[#2F7DF6]"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({formatRupiah(s.price)}/{s.unit})
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0.1"
                          step={stepVal}
                          required
                          value={item.quantity}
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = { ...next[idx], quantity: e.target.value };
                            setItems(next);
                          }}
                          className="h-10 w-[72px] rounded-lg border border-[#C9D3DC] bg-white px-2 text-center text-sm font-bold text-[#0F1F2E] outline-none focus:border-[#2F7DF6]"
                        />
                        <span className="text-xs font-semibold text-[#44586B]">
                          {line?.svc?.unit ?? "kg"}
                        </span>
                      </div>

                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setItems(items.filter((_, i) => i !== idx))}
                          className="rounded-lg p-2 text-[#991B1B] hover:bg-[#FDE4E4]"
                          aria-label="Hapus layanan"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#087572]">
                        Struk {idx + 1} · ETA {line ? formatEta(line.etaAt) : "-"}
                      </span>
                      <span className="font-bold text-[#0F1F2E]">
                        {formatRupiah(line?.subtotal ?? 0)}
                      </span>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() =>
                  setItems([
                    ...items,
                    {
                      serviceId: services[Math.min(items.length, services.length - 1)]?.id ?? "",
                      quantity: "1",
                    },
                  ])
                }
                className="flex h-[42px] w-full items-center justify-center gap-1.5 rounded-[14px] bg-[#E6FAF8] text-sm font-bold text-[#065F5C] transition hover:bg-[#C2F2EE]"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Layanan (Beda Struk)</span>
              </button>
            </div>

            {/* Opsi Antar-Jemput */}
            <div className="flex items-center justify-between rounded-xl border border-[#E3E9EE] px-3.5 py-2.5">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#2B3F52]">
                <input
                  type="checkbox"
                  checked={isPickup}
                  onChange={(e) => setIsPickup(e.target.checked)}
                  className="h-4 w-4 accent-[#087572]"
                />
                <span>Termasuk Antar-Jemput</span>
              </label>
              {isPickup && (
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={deliveryFee}
                  onChange={(e) => setDeliveryFee(e.target.value)}
                  className="h-8 w-24 rounded-lg border border-[#C9D3DC] px-2 text-right text-xs font-bold text-[#0F1F2E]"
                  placeholder="Ongkir"
                />
              )}
            </div>

            {/* Grand Total */}
            <div className="flex items-center justify-between border-t border-[#E3E9EE] pt-3">
              <span className="text-sm font-semibold text-[#44586B]">
                Grand Total (1x Bayar)
              </span>
              <span className="text-[28px] font-bold text-[#0F1F2E]">
                {formatRupiah(grandTotal)}
              </span>
            </div>

            {/* Payment Toggle */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPaymentStatus("unpaid")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  paymentStatus === "unpaid"
                    ? "bg-[#FFF1D6] text-[#92400E] ring-1 ring-[#D97706]"
                    : "bg-[#F4F7F9] text-[#44586B]"
                }`}
              >
                <HourglassIcon size={12} color={paymentStatus === "unpaid" ? "#92400E" : "#44586B"} />
                Belum Lunas
              </button>
              <button
                type="button"
                onClick={() => setPaymentStatus("paid")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  paymentStatus === "paid"
                    ? "bg-[#DCF5E5] text-[#166534] ring-1 ring-[#16A34A]"
                    : "bg-[#F4F7F9] text-[#44586B]"
                }`}
              >
                ✓ Lunas Sekarang
              </button>
            </div>

            {paymentStatus === "paid" && (
              <div className="flex gap-2">
                {(["cash", "qris", "transfer"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`flex-1 rounded-xl border py-2 text-xs font-bold uppercase transition ${
                      paymentMethod === m
                        ? "border-[#087572] bg-[#E6FAF8] text-[#065F5C]"
                        : "border-[#E3E9EE] bg-white text-[#44586B]"
                    }`}
                  >
                    {m === "cash" ? "Tunai" : m}
                  </button>
                ))}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="flex h-[56px] w-full items-center justify-center rounded-[14px] bg-[#087572] text-base font-bold text-white transition hover:bg-[#065F5C] disabled:opacity-60"
            >
              {submitting
                ? "Menyimpan..."
                : `Simpan & Terbitkan ${items.length} QR`}
            </button>
          </form>
        </section>

        {/* RIGHT COLUMN: Stats, Search/Filter, Order Cards & Pickup Queue */}
        <section className="space-y-5">
          {/* 3 Stat Cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="card-shadow rounded-2xl border border-[#E3E9EE] bg-white p-4 sm:p-5">
              <p className="text-xs font-semibold text-[#44586B]">Diproses</p>
              <p className="mt-1 text-3xl font-bold text-[#1D4ED8]">{stats.diproses}</p>
            </div>
            <div className="card-shadow rounded-2xl border border-[#E3E9EE] bg-white p-4 sm:p-5">
              <p className="text-xs font-semibold text-[#44586B]">Selesai</p>
              <p className="mt-1 text-3xl font-bold text-[#166534]">{stats.selesai}</p>
            </div>
            <div className="card-shadow rounded-2xl border border-[#E3E9EE] bg-white p-4 sm:p-5">
              <p className="text-xs font-semibold text-[#44586B]">Belum Lunas</p>
              <p className="mt-1 text-3xl font-bold text-[#92400E]">{stats.belumLunas}</p>
            </div>
          </div>

          {/* Search & Filter Chip Bar */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, WA, atau kode LL-..."
              className="h-10 flex-1 rounded-[10px] border border-[#8091A3] bg-white px-3.5 text-xs text-[#0F1F2E] placeholder-[#5B6E80] outline-none focus:border-[#2F7DF6]"
            />
            <div className="flex flex-wrap gap-1.5">
              {FILTER_TABS.map((tab) => {
                const active = activeFilter === tab;
                const badgeCount = tab === "Antrean Jemput" ? pendingPickups.length : null;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveFilter(tab)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#087572] text-white"
                        : "border border-[#C9D3DC] bg-white text-[#2B3F52] hover:bg-[#F4F7F9]"
                    }`}
                  >
                    {tab}
                    {badgeCount !== null && badgeCount > 0 ? ` (${badgeCount})` : ""}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content: Pickup Queue OR Order List */}
          {activeFilter === "Antrean Jemput" ? (
            <div className="space-y-3.5">
              {pendingPickups.length === 0 ? (
                <div className="card-shadow rounded-[18px] border border-[#E3E9EE] bg-white p-8 text-center text-sm text-[#5B6E80]">
                  Belum ada permintaan antar-jemput yang menunggu.
                </div>
              ) : (
                pendingPickups.map((p) => (
                  <div
                    key={p.id}
                    className="card-shadow flex flex-col gap-3 rounded-[18px] border border-[#E3E9EE] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[#0F1F2E]">
                          {p.customerName} · {p.phone}
                        </h3>
                        <p className="text-xs text-[#44586B]">{p.address}</p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5EFFE] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                        <ScooterIcon size={14} color="#1D4ED8" />
                        Slot: {p.scheduledSlot}
                      </span>
                    </div>
                    {p.service && (
                      <p className="text-xs font-semibold text-[#087572]">
                        Layanan pilihan: {p.service.name} ({formatRupiah(p.service.price)}/{p.service.unit})
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleConvertPickup(p)}
                        className="flex h-11 items-center justify-center rounded-[14px] bg-[#087572] px-5 text-sm font-bold text-white transition hover:bg-[#065F5C]"
                      >
                        Konversi Jadi Pesanan (1 Klik)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCancelPickup(p.id)}
                        className="flex h-11 items-center justify-center rounded-[14px] bg-[#F4F7F9] px-4 text-sm font-bold text-[#2B3F52] hover:bg-[#E3E9EE]"
                      >
                        Batalkan
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredOrders.length === 0 ? (
                <div className="card-shadow rounded-[18px] border border-[#E3E9EE] bg-white p-8 text-center text-sm text-[#5B6E80]">
                  Tidak ada pesanan yang cocok dengan filter saat ini.
                </div>
              ) : (
                filteredOrders.map((ord) => {
                  const isDone = ord.currentStatus === "Selesai";
                  const isPaid = ord.invoice.paymentStatus === "paid";
                  const waUrl = buildOrderWhatsAppUrl({
                    customerName: ord.customer.name,
                    customerPhone: ord.customer.phone,
                    orderCode: ord.orderCode,
                    serviceName: ord.serviceName,
                    quantity: ord.quantity,
                    unit: ord.unit,
                    status: ord.currentStatus,
                    etaAt: ord.etaAt,
                    completionNote: ord.completionNote,
                    invoiceCode: ord.invoice.invoiceCode,
                    grandTotal: ord.invoice.grandTotal,
                    paymentStatus: ord.invoice.paymentStatus,
                    tenantName: ord.tenant?.name || tenantName,
                  });

                  return (
                    <article
                      key={ord.id}
                      className="card-shadow flex flex-col gap-3 rounded-[18px] border border-[#E3E9EE] bg-white p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-[17px] font-bold text-[#0F1F2E]">
                          {ord.orderCode} · {ord.customer.name}{" "}
                          <span className="font-semibold text-[#44586B]">
                            ({ord.customer.phone})
                          </span>
                        </h3>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F7F9] px-3 py-1 text-xs font-semibold text-[#2B3F52]">
                          <EyeIcon size={14} color="#2B3F52" />
                          {ord.trackingViews}x dilihat
                        </span>
                      </div>

                      <p className="text-sm text-[#44586B]">
                        {ord.serviceName} · {ord.quantity} {ord.unit} ·{" "}
                        <span className="font-semibold text-[#0F1F2E]">
                          {formatRupiah(ord.subtotal)}
                        </span>
                        {ord.invoice.orders.length > 1 && (
                          <span className="ml-1.5 text-xs text-[#5B6E80]">
                            (Bagian dari {ord.invoice.invoiceCode} · Total{" "}
                            {formatRupiah(ord.invoice.grandTotal)})
                          </span>
                        )}
                      </p>

                      {/* Badges & ETA */}
                      <div className="flex flex-wrap items-center gap-2">
                        {isDone ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCF5E5] px-3 py-1 text-xs font-semibold text-[#166534]">
                            ✓ Selesai
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5EFFE] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                            ● Diproses
                          </span>
                        )}

                        {isPaid ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCF5E5] px-3 py-1 text-xs font-semibold text-[#166534]">
                            ✓ Lunas
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1D6] px-3 py-1 text-xs font-semibold text-[#92400E]">
                            <HourglassIcon size={12} color="#92400E" />
                            Belum Lunas
                          </span>
                        )}

                        {ord.completionNote && (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1D6] px-3 py-1 text-xs font-semibold text-[#92400E]">
                            <RackIcon size={13} color="#92400E" />
                            {ord.completionNote}
                          </span>
                        )}

                        {!isDone && (
                          <span className="text-xs font-semibold text-[#087572]">
                            ETA: {formatEta(ord.etaAt)}
                          </span>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap gap-2.5 pt-1">
                        {!isDone && (
                          <button
                            type="button"
                            onClick={() => setCompleteTarget(ord)}
                            className="flex h-12 items-center justify-center rounded-[14px] bg-[#087572] px-5 text-sm font-bold text-white transition hover:bg-[#065F5C]"
                          >
                            ✓ Tandai Selesai
                          </button>
                        )}
                        {!isPaid && (
                          <button
                            type="button"
                            onClick={() =>
                              handlePayInvoice(ord.invoice.id, ord.invoice.invoiceCode)
                            }
                            className="flex h-12 items-center justify-center rounded-[14px] bg-[#166534] px-5 text-sm font-bold text-white transition hover:bg-[#15803D]"
                          >
                            Tandai Lunas
                          </button>
                        )}
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-12 items-center justify-center rounded-[14px] bg-[#15803D] px-5 text-sm font-bold text-white transition hover:bg-[#166534]"
                        >
                          Kirim WA
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            setReceiptInvoice({
                              id: ord.invoice.id,
                              invoiceCode: ord.invoice.invoiceCode,
                              grandTotal: ord.invoice.grandTotal,
                              paymentStatus: ord.invoice.paymentStatus,
                              customer: ord.customer,
                              tenant: ord.tenant,
                              orders: ord.invoice.orders,
                            })
                          }
                          className="flex h-12 items-center justify-center rounded-[14px] bg-[#E6FAF8] px-5 text-sm font-bold text-[#065F5C] transition hover:bg-[#C2F2EE]"
                        >
                          Nota &amp; QR
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          )}
        </section>
      </main>

      <CompleteOrderModal
        open={Boolean(completeTarget)}
        orderCode={completeTarget?.orderCode ?? ""}
        loading={completing}
        onClose={() => setCompleteTarget(null)}
        onConfirm={handleCompleteOrder}
      />

      <ReceiptQrModal
        invoice={receiptInvoice}
        onClose={() => setReceiptInvoice(null)}
      />
    </div>
  );
}
