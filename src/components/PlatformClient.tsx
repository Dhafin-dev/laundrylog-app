"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogoMark } from "./Icons";

export interface PlatformTenantRow {
  id: string;
  name: string;
  slug: string;
  address: string;
  whatsappNumber: string;
  isActive: boolean;
  orderCount: number;
  ownerEmail: string | null;
}

interface PlatformClientProps {
  initialTenants: PlatformTenantRow[];
}

export function PlatformClient({ initialTenants }: PlatformClientProps) {
  const router = useRouter();
  const [tenants, setTenants] = useState<PlatformTenantRow[]>(initialTenants);
  const [addOpen, setAddOpen] = useState(false);
  const [resetTarget, setResetTarget] = useState<PlatformTenantRow | null>(null);
  const [newPassword, setNewPassword] = useState("Owner123!");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Add tenant form
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("6281200001111");
  const [address, setAddress] = useState("Surabaya");
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("Owner123!");
  const [qrisFile, setQrisFile] = useState<File | null>(null);
  const [qrisPreview, setQrisPreview] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const handleQrisFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setQrisFile(null);
      setQrisPreview("");
      return;
    }
    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowed.includes(file.type.toLowerCase())) {
      showToast("error", "Hanya file foto (JPG, JPEG, PNG, WEBP) yang diperbolehkan.");
      e.target.value = "";
      setQrisFile(null);
      setQrisPreview("");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast("error", "Ukuran foto QRIS maksimal 2MB.");
      e.target.value = "";
      setQrisFile(null);
      setQrisPreview("");
      return;
    }
    setQrisFile(file);
    setQrisPreview(URL.createObjectURL(file));
  };

  const activeCount = tenants.filter((t) => t.isActive).length;
  const suspendedCount = tenants.filter((t) => !t.isActive).length;
  const totalOrders = tenants.reduce((acc, t) => acc + t.orderCount, 0);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrisFile) {
      showToast("error", "Foto QRIS wajib diunggah.");
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("name", name);
      fd.append("slug", slug);
      fd.append("whatsappNumber", whatsappNumber);
      fd.append("address", address);
      fd.append("ownerName", ownerName);
      fd.append("ownerEmail", ownerEmail);
      fd.append("ownerPassword", ownerPassword);
      fd.append("qrisFile", qrisFile);

      const res = await fetch("/api/platform/tenants", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Gagal menambah mitra.");
        return;
      }
      const created: PlatformTenantRow = {
        id: data.tenant.id,
        name: data.tenant.name,
        slug: data.tenant.slug,
        address: data.tenant.address,
        whatsappNumber: data.tenant.whatsappNumber,
        isActive: data.tenant.isActive,
        orderCount: data.tenant._count?.orders ?? 0,
        ownerEmail: data.tenant.users?.[0]?.email ?? ownerEmail,
      };
      setTenants([...tenants, created]);
      setAddOpen(false);
      setName("");
      setSlug("");
      setOwnerName("");
      setOwnerEmail("");
      setQrisFile(null);
      setQrisPreview("");
      showToast("success", `Mitra "${created.name}" berhasil ditambahkan.`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (tenant: PlatformTenantRow) => {
    const res = await fetch(`/api/platform/tenants/${tenant.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !tenant.isActive }),
    });
    if (res.ok) {
      setTenants(
        tenants.map((t) => (t.id === tenant.id ? { ...t, isActive: !t.isActive } : t))
      );
      showToast(
        "success",
        `Mitra "${tenant.name}" ${!tenant.isActive ? "diaktifkan" : "dinonaktifkan (soft-suspend)"}.`
      );
    }
  };

  const handleResetOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    const res = await fetch(`/api/platform/tenants/${resetTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset_owner_password", newPassword }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast("success", data.message || "Password Owner berhasil direset.");
      setResetTarget(null);
      setNewPassword("Owner123!");
    } else {
      showToast("error", data.error || "Gagal mereset password.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F5FBFB]">
      {/* Platform Dark Topbar — matches Figma 39:1104 */}
      <header className="bg-[#0F1F2E]">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
          <div className="flex items-center gap-2.5">
            <LogoMark size={36} variant="white" />
            <span className="text-base font-bold text-white">LaundryLog Platform</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-[#0FB5AE] px-3 py-1.5 text-xs font-semibold text-[#0F1F2E]">
              Superadmin
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="flex h-10 items-center justify-center rounded-[14px] bg-[#2B3F52] px-5 text-sm font-bold text-white transition hover:bg-[#44586B]"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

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

      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[26px] font-bold text-[#0F1F2E]">
            Manajemen Mitra Laundry (Non-PII)
          </h1>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="flex h-12 items-center justify-center rounded-[14px] bg-[#087572] px-5 text-sm font-bold text-white transition hover:bg-[#065F5C]"
          >
            + Tambah Tenant
          </button>
        </div>

        {/* 3 Aggregate Non-PII KPI Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="card-shadow flex flex-col gap-2 rounded-[18px] border border-[#E3E9EE] bg-white p-6">
            <span className="text-[13px] font-semibold text-[#44586B]">Mitra Aktif</span>
            <span className="text-[32px] font-bold text-[#087572]">{activeCount} Toko</span>
          </div>
          <div className="card-shadow flex flex-col gap-2 rounded-[18px] border border-[#E3E9EE] bg-white p-6">
            <span className="text-[13px] font-semibold text-[#44586B]">
              Total Struk Lintas Mitra
            </span>
            <span className="text-[32px] font-bold text-[#1D4ED8]">
              {totalOrders.toLocaleString("id-ID")}
            </span>
          </div>
          <div className="card-shadow flex flex-col gap-2 rounded-[18px] border border-[#E3E9EE] bg-white p-6">
            <span className="text-[13px] font-semibold text-[#44586B]">Mitra Suspended</span>
            <span className="text-[32px] font-bold text-[#92400E]">
              {suspendedCount} Toko
            </span>
          </div>
        </div>

        {/* Daftar Tenant Terdaftar */}
        <section className="card-shadow space-y-3.5 rounded-[20px] border border-[#E3E9EE] bg-white p-6">
          <h2 className="text-base font-bold text-[#0F1F2E]">
            Daftar Tenant Terdaftar (Data Pelanggan Akhir Terisolasi)
          </h2>

          <div className="space-y-3">
            {tenants.map((t) => (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F4F7F9] px-4 py-3.5"
              >
                <div>
                  <p className="text-[15px] font-bold text-[#0F1F2E]">{t.name}</p>
                  <p className="text-xs text-[#44586B]">
                    /pickup?t={t.slug} · {t.orderCount} struk
                    {t.ownerEmail ? ` · Owner: ${t.ownerEmail}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {t.isActive ? (
                    <span className="rounded-full bg-[#DCF5E5] px-3 py-1 text-xs font-semibold text-[#166534]">
                      Aktif
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#FFF1D6] px-3 py-1 text-xs font-semibold text-[#92400E]">
                      Suspended
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => setResetTarget(t)}
                    className="flex h-9 items-center justify-center rounded-[14px] bg-[#E6FAF8] px-4 text-sm font-bold text-[#065F5C] transition hover:bg-[#C2F2EE]"
                  >
                    Reset Owner
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(t)}
                    className="flex h-9 items-center justify-center rounded-[14px] border-[1.5px] border-[#C9D3DC] bg-white px-4 text-sm font-bold text-[#2B3F52] transition hover:bg-[#F4F7F9]"
                  >
                    {t.isActive ? "Nonaktifkan" : "Aktifkan"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Add Tenant Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1F2E]/55 p-4"
          onClick={() => setAddOpen(false)}
        >
          <div
            className="modal-shadow w-full max-w-md rounded-3xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[#0F1F2E]">Tambah Mitra Tenant Baru</h3>
            <form onSubmit={handleCreateTenant} className="mt-4 space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2B3F52]">Nama Toko</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!slug) {
                      setSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/^-|-$/g, "")
                      );
                    }
                  }}
                  placeholder="Laundry Bersih Jaya"
                  className="h-10 w-full rounded-xl border border-[#8091A3] px-3 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2B3F52]">Slug URL (/pickup?t=...)</label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="laundry-bersih-jaya"
                  className="h-10 w-full rounded-xl border border-[#8091A3] px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#2B3F52]">WA Toko</label>
                  <input
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#8091A3] px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#2B3F52]">Nama Owner</label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Ibu Sari"
                    className="h-10 w-full rounded-xl border border-[#8091A3] px-3 text-sm"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2B3F52]">Alamat Toko</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#8091A3] px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#2B3F52]">Email Owner</label>
                  <input
                    type="email"
                    required
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="owner@toko.id"
                    className="h-10 w-full rounded-xl border border-[#8091A3] px-3 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#2B3F52]">Password Awal</label>
                  <input
                    type="text"
                    required
                    value={ownerPassword}
                    onChange={(e) => setOwnerPassword(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#8091A3] px-3 text-sm"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#2B3F52]">
                  Upload QRIS (Foto JPG / PNG / WEBP)
                </label>
                <input
                  type="file"
                  required
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleQrisFileChange}
                  className="block w-full rounded-xl border border-[#8091A3] bg-white px-3 py-2 text-xs text-[#0F1F2E] file:mr-3 file:rounded-lg file:border-0 file:bg-[#E6FAF8] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#065F5C]"
                />
                {qrisPreview && (
                  <div className="mt-2 flex items-center gap-3 rounded-xl bg-[#F4F7F9] p-2">
                    <img
                      src={qrisPreview}
                      alt="Preview QRIS"
                      className="h-14 w-14 rounded-lg border border-[#E3E9EE] bg-white object-contain"
                    />
                    <span className="text-[11px] font-medium text-[#44586B]">
                      {qrisFile?.name}
                    </span>
                  </div>
                )}
              </div>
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
                  disabled={submitting}
                  className="h-11 flex-1 rounded-[14px] bg-[#087572] text-sm font-bold text-white"
                >
                  {submitting ? "Menyimpan..." : "Buat Mitra"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Owner Password Modal */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1F2E]/55 p-4"
          onClick={() => setResetTarget(null)}
        >
          <div
            className="modal-shadow w-full max-w-sm rounded-3xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-[#0F1F2E]">Reset Password Owner</h3>
            <p className="mt-1 text-xs text-[#44586B]">
              Mitra: <strong>{resetTarget.name}</strong> ({resetTarget.ownerEmail ?? "Owner"})
            </p>
            <form onSubmit={handleResetOwner} className="mt-4 space-y-3">
              <input
                type="text"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#8091A3] px-3 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="h-11 flex-1 rounded-[14px] bg-[#F4F7F9] text-sm font-bold text-[#2B3F52]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-11 flex-1 rounded-[14px] bg-[#087572] text-sm font-bold text-white"
                >
                  Simpan Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
