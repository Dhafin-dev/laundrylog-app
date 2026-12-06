"use client";

import React, { useState } from "react";

interface CompleteOrderModalProps {
  open: boolean;
  orderCode: string;
  loading?: boolean;
  onClose: () => void;
  onConfirm: (note: string | null) => void;
}

const QUICK_RACKS = ["Rak A", "Rak B", "Rak Sepatu"];

export function CompleteOrderModal({
  open,
  orderCode,
  loading = false,
  onClose,
  onConfirm,
}: CompleteOrderModalProps) {
  const [note, setNote] = useState("");

  if (!open) return null;

  const handleChip = (chip: string) => {
    setNote((prev) => (prev.trim() ? `${chip} - ${prev}` : chip));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1F2E]/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="modal-shadow w-full max-w-[400px] rounded-[22px] bg-white p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold text-[#0F1F2E]">
          ✓ Selesai — tambah catatan?
        </h3>
        <p className="mt-1.5 text-[13px] text-[#44586B]">
          Opsional untuk struk <span className="font-semibold text-[#0F1F2E]">{orderCode}</span>. Pilih cepat lokasi rak atau lewati jika tidak perlu.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_RACKS.map((chip) => {
            const selected = note.startsWith(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => handleChip(chip)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  selected
                    ? "border-[#087572] bg-[#E6FAF8] text-[#065F5C]"
                    : "border-[#8091A3] bg-white text-[#2B3F52] hover:bg-[#F4F7F9]"
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="mis. Rak A-2 (1 bungkus)"
          className="mt-3.5 h-[46px] w-full rounded-xl border border-[#8091A3] bg-white px-3.5 text-sm text-[#0F1F2E] outline-none focus:border-[#2F7DF6]"
        />

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setNote("");
              onConfirm(null);
            }}
            className="flex h-[46px] flex-1 items-center justify-center rounded-[14px] bg-[#F4F7F9] text-sm font-bold text-[#2B3F52] transition hover:bg-[#E3E9EE] disabled:opacity-50"
          >
            Lewati
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              const val = note.trim() || null;
              setNote("");
              onConfirm(val);
            }}
            className="flex h-[46px] flex-1 items-center justify-center rounded-[14px] bg-[#087572] text-sm font-bold text-white transition hover:bg-[#065F5C] disabled:opacity-50"
          >
            {loading ? "Menyimpan..." : "Simpan Selesai"}
          </button>
        </div>
      </div>
    </div>
  );
}
