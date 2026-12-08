"use client";

import React, { useState } from "react";
import { Upload, Plus } from "lucide-react";
import { AdminNavbar } from "./AdminNavbar";
import { formatRupiah } from "@/lib/format";

interface TenantInfo {
  id: string;
  name: string;
  slug: string;
  whatsappNumber: string;
  address: string;
  qrisImageUrl: string | null;
  qrisNmid: string | null;
}

interface StoreService {
  id: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  estimatedHours: number;
  isRecommended: boolean;
  isActive: boolean;
}

interface SettingsClientProps {
  userName: string;
  userRole: string;
  initialTenant: TenantInfo;
  initialServices: StoreService[];
}

export function SettingsClient({
  userName,
  userRole,
  initialTenant,
  initialServices,
}: SettingsClientProps) {
  const isOwner = userRole === "owner";

  const [name, setName] = useState(initialTenant.name);
  const [whatsappNumber, setWhatsappNumber] = useState(initialTenant.whatsappNumber);
  const [address, setAddress] = useState(initialTenant.address);
  const [qrisImageUrl, setQrisImageUrl] = useState(initialTenant.qrisImageUrl ?? "");
  const [qrisNmid, setQrisNmid] = useState(initialTenant.qrisNmid ?? "");
  const [services, setServices] = useState<StoreService[]>(initialServices);

  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingQris, setUploadingQris] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Add service modal state
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("kiloan");
  const [newUnit, setNewUnit] = useState("kg");
  const [newPrice, setNewPrice] = useState("8000");
  const [newHours, setNewHours] = useState("24");
  const [newRecommended, setNewRecommended] = useState(false);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;
    setSavingProfile(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          whatsappNumber,
          address,
          qrisImageUrl: qrisImageUrl || null,
          qrisNmid: qrisNmid || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Gagal menyimpan pengaturan.");
      } else {
        showToast("success", "Pengaturan toko berhasil disimpan.");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadQris = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !isOwner) return;
    setUploadingQris(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/settings/qris-upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Gagal mengunggah QRIS.");
      } else {
        setQrisImageUrl(data.qrisImageUrl);
        showToast("success", "Gambar QRIS statis berhasil diunggah.");
      }
    } finally {
      setUploadingQris(false);
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;
    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        category: newCategory,
        unit: newUnit,
        price: Number(newPrice),
        estimatedHours: Number(newHours),
        isRecommended: newRecommended,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast("error", data.error || "Gagal menambah layanan.");
      return;
    }
    setServices([...services, data.service]);
    setNewName("");
    setAddOpen(false);
    showToast("success", `Layanan "${data.service.name}" ditambahkan.`);
  };

  const handleToggleService = async (svc: StoreService) => {
    if (!isOwner) return;
    const res = await fetch("/api/admin/services", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: svc.id, isActive: !svc.isActive }),
    });
    if (res.ok) {
      const data = await res.json();
      setServices(services.map((s) => (s.id === svc.id ? data.service : s)));
      showToast(
        "success",
        `Layanan "${svc.name}" ${data.service.isActive ? "diaktifkan" : "dinonaktifkan"}.`
      );
    }
  };

  const handleUpdatePrice = async (svc: StoreService, nextPrice: number) => {
    if (!isOwner || !Number.isFinite(nextPrice) || nextPrice < 500) return;
    const res = await fetch("/api/admin/services", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: svc.id, price: nextPrice }),
    });
    if (res.ok) {
      const data = await res.json();
      setServices(services.map((s) => (s.id === svc.id ? data.service : s)));
      showToast("success", `Harga "${svc.name}" diperbarui ke ${formatRupiah(nextPrice)}.`);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5FBFB]">
      <AdminNavbar userName={userName} userRole={userRole} />

      {toast && (
        <div className="fixed right-5 top-20 z-50">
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

      <main className="mx-auto grid max-w-[1440px] grid-cols-1 gap-7 px-4 py-8 sm:px-8 lg:grid-cols-[520px_1fr] lg:px-12">
        {/* LEFT: Profil & QRIS Toko — matches Figma 39:1031 */}
        <section className="card-shadow h-fit rounded-[20px] border border-[#E3E9EE] bg-white p-7">
          <h1 className="text-xl font-bold text-[#0F1F2E]">Profil &amp; QRIS Toko</h1>

          {!isOwner && (
            <div className="mt-3 rounded-xl border border-[#D97706] bg-[#FFF1D6] px-3.5 py-2.5 text-xs font-semibold text-[#92400E]">
              Mode Lihat (Staf) — Hanya Owner yang dapat mengubah pengaturan toko.
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#2B3F52]">
                Nama Toko
              </label>
              <input
                type="text"
                disabled={!isOwner}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full rounded-[10px] border border-[#8091A3] bg-white px-3.5 text-sm text-[#0F1F2E] outline-none focus:border-[#2F7DF6] disabled:bg-[#F4F7F9] disabled:text-[#5B6E80]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#2B3F52]">
                Slug Publik (Dikunci oleh Platform Admin)
              </label>
              <input
                type="text"
                disabled
                value={`/pickup?t=${initialTenant.slug}`}
                className="h-11 w-full rounded-[10px] border border-[#C9D3DC] bg-[#F4F7F9] px-3.5 text-sm text-[#5B6E80]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#2B3F52]">
                No. WhatsApp Admin
              </label>
              <input
                type="tel"
                disabled={!isOwner}
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                className="h-11 w-full rounded-[10px] border border-[#8091A3] bg-white px-3.5 text-sm text-[#0F1F2E] outline-none focus:border-[#2F7DF6] disabled:bg-[#F4F7F9] disabled:text-[#5B6E80]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#2B3F52]">
                Alamat Toko
              </label>
              <input
                type="text"
                disabled={!isOwner}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="h-11 w-full rounded-[10px] border border-[#8091A3] bg-white px-3.5 text-sm text-[#0F1F2E] outline-none focus:border-[#2F7DF6] disabled:bg-[#F4F7F9] disabled:text-[#5B6E80]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#2B3F52]">
                NMID QRIS
              </label>
              <input
                type="text"
                disabled={!isOwner}
                value={qrisNmid}
                onChange={(e) => setQrisNmid(e.target.value)}
                placeholder="ID102003948"
                className="h-11 w-full rounded-[10px] border border-[#8091A3] bg-white px-3.5 text-sm text-[#0F1F2E] outline-none focus:border-[#2F7DF6] disabled:bg-[#F4F7F9] disabled:text-[#5B6E80]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#2B3F52]">
                URL / Upload Gambar QRIS Statis
              </label>
              <input
                type="text"
                disabled={!isOwner}
                value={qrisImageUrl}
                onChange={(e) => setQrisImageUrl(e.target.value)}
                placeholder="https://.../qris-toko.png"
                className="h-11 w-full rounded-[10px] border border-[#8091A3] bg-white px-3.5 text-sm text-[#0F1F2E] outline-none focus:border-[#2F7DF6] disabled:bg-[#F4F7F9] disabled:text-[#5B6E80]"
              />
              {isOwner && (
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#E6FAF8] px-3.5 py-2 text-xs font-bold text-[#065F5C] hover:bg-[#C2F2EE]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingQris ? "Mengunggah..." : "Unggah Gambar QRIS"}</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={handleUploadQris}
                    className="hidden"
                  />
                </label>
              )}
              {qrisImageUrl && (
                <div className="mt-2 flex items-center gap-3 rounded-xl bg-[#F4F7F9] p-3">
                  <img
                    src={qrisImageUrl}
                    alt="Preview QRIS"
                    className="h-16 w-16 rounded-lg border border-[#E3E9EE] bg-white object-contain"
                  />
                  <span className="text-xs text-[#44586B]">
                    Preview gambar QRIS statis aktif
                  </span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={!isOwner || savingProfile}
              className="flex h-[50px] w-full items-center justify-center rounded-[14px] bg-[#087572] text-sm font-bold text-white transition hover:bg-[#065F5C] disabled:cursor-not-allowed disabled:bg-[#E3E9EE] disabled:text-[#5B6E80]"
            >
              {savingProfile ? "Menyimpan..." : "Simpan Pengaturan Toko"}
            </button>
          </form>
        </section>

        {/* RIGHT: Daftar Layanan & Harga */}
        <section className="card-shadow h-fit space-y-4 rounded-[20px] border border-[#E3E9EE] bg-white p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#0F1F2E]">
              Daftar Layanan &amp; Harga
            </h2>
            <button
              type="button"
              disabled={!isOwner}
              onClick={() => setAddOpen(true)}
              className="flex h-[42px] items-center justify-center gap-1.5 rounded-[14px] bg-[#087572] px-4 text-sm font-bold text-white transition hover:bg-[#065F5C] disabled:cursor-not-allowed disabled:bg-[#E3E9EE] disabled:text-[#5B6E80]"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Layanan</span>
            </button>
          </div>

          {!isOwner && (
            <div className="rounded-xl border border-[#D97706] bg-[#FFF1D6] px-3.5 py-2.5 text-xs font-semibold text-[#92400E]">
              Mode Lihat (Staf) — Hanya Owner yang dapat mengubah pengaturan toko.
            </div>
          )}

          <p className="text-xs text-[#5B6E80]">
            Perubahan harga tidak memengaruhi nota transaksi lama (snapshot terkunci).
          </p>

          <div className="space-y-3">
            {services.map((svc) => (
              <div
                key={svc.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F4F7F9] px-4 py-3.5"
              >
                <div>
                  <p className="text-sm font-semibold text-[#0F1F2E]">
                    {svc.name}
                    {svc.isRecommended && (
                      <span className="ml-2 rounded-full bg-[#FFC93C] px-2 py-0.5 text-[10px] font-bold text-[#0F1F2E]">
                        ★ Rekomendasi
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[#44586B]">
                    Estimasi {svc.estimatedHours} jam · Satuan /{svc.unit}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {isOwner ? (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-[#44586B]">Rp</span>
                      <input
                        type="number"
                        defaultValue={svc.price}
                        step="500"
                        onBlur={(e) => {
                          const v = Number(e.target.value);
                          if (v !== svc.price) handleUpdatePrice(svc, v);
                        }}
                        className="h-9 w-24 rounded-lg border border-[#C9D3DC] bg-white px-2 text-right text-sm font-bold text-[#0F1F2E]"
                      />
                    </div>
                  ) : (
                    <span className="text-sm font-bold text-[#087572]">
                      {formatRupiah(svc.price)}/{svc.unit}
                    </span>
                  )}

                  <button
                    type="button"
                    disabled={!isOwner}
                    onClick={() => handleToggleService(svc)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      svc.isActive
                        ? "bg-[#DCF5E5] text-[#166534]"
                        : "bg-[#E3E9EE] text-[#5B6E80]"
                    } disabled:cursor-default`}
                  >
                    {svc.isActive ? "Aktif" : "Nonaktif"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Add Service Modal (Owner Only) */}
      {addOpen && isOwner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1F2E]/50 p-4"
          onClick={() => setAddOpen(false)}
        >
          <div
            className="modal-shadow w-full max-w-md rounded-3xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[#0F1F2E]">Tambah Layanan Baru</h3>
            <form onSubmit={handleAddService} className="mt-4 space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2B3F52]">Nama Layanan</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="mis. Cuci Selimut"
                  className="h-10 w-full rounded-xl border border-[#8091A3] px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#2B3F52]">Kategori</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#8091A3] px-2.5 text-sm"
                  >
                    <option value="kiloan">Kiloan</option>
                    <option value="express">Express</option>
                    <option value="sepatu">Sepatu</option>
                    <option value="setrika">Setrika</option>
                    <option value="satuan">Satuan</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#2B3F52]">Satuan</label>
                  <select
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#8091A3] px-2.5 text-sm"
                  >
                    <option value="kg">kg</option>
                    <option value="pcs">pcs</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#2B3F52]">Harga (Rp)</label>
                  <input
                    type="number"
                    required
                    min="500"
                    step="500"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#8091A3] px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#2B3F52]">Estimasi (Jam)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newHours}
                    onChange={(e) => setNewHours(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#8091A3] px-3 text-sm"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#2B3F52]">
                <input
                  type="checkbox"
                  checked={newRecommended}
                  onChange={(e) => setNewRecommended(e.target.checked)}
                  className="h-4 w-4 accent-[#087572]"
                />
                <span>Tandai sebagai Rekomendasi (Margin Tinggi)</span>
              </label>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="h-11 flex-1 rounded-[14px] bg-[#F4F7F9] text-sm font-bold text-[#2B3F52]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-11 flex-1 rounded-[14px] bg-[#087572] text-sm font-bold text-white"
                >
                  Simpan Layanan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
