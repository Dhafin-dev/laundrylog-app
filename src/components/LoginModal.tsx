"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Eye, EyeOff } from "lucide-react";

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
}

export function LoginModal({ open, onClose }: LoginModalProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Email atau password salah.");
        setLoading(false);
        return;
      }
      onClose();
      router.push(data.redirectTo || "/admin");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server. Silakan coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1F2E]/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="modal-shadow w-full max-w-[420px] rounded-3xl bg-white p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#0F1F2E]">Login Staf / Admin</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#5B6E80] transition hover:bg-[#F4F7F9]"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-5 text-[13px] text-[#44586B]">
          Hanya untuk staf &amp; pemilik toko. Pelanggan tidak perlu login.
        </p>

        {error && (
          <div className="mb-4 rounded-xl bg-[#FDE4E4] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#2B3F52]">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staf@laundrylog.id"
              className="h-[46px] w-full rounded-xl border-[1.5px] border-[#8091A3] bg-white px-3.5 text-sm text-[#0F1F2E] outline-none transition focus:border-[#2F7DF6]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#2B3F52]">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPass ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-[46px] w-full rounded-xl border-[1.5px] border-[#8091A3] bg-white px-3.5 pr-11 text-sm text-[#0F1F2E] outline-none transition focus:border-[#2F7DF6]"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5B6E80] hover:text-[#0F1F2E]"
                aria-label="Tampilkan password"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex h-[52px] w-full items-center justify-center rounded-[14px] bg-[#087572] text-base font-bold text-white transition hover:bg-[#065F5C] disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}
