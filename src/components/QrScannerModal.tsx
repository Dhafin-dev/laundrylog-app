"use client";

import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

interface QrScannerModalProps {
  open: boolean;
  onClose: () => void;
  onScanSuccess: (decodedText: string) => void;
}

export function QrScannerModal({ open, onClose, onScanSuccess }: QrScannerModalProps) {
  const [error, setError] = useState<string>("");
  const [manualCode, setManualCode] = useState("");
  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setError("");

    async function startCamera() {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) return;
        const scanner = new Html5Qrcode("qr-reader-container");
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            if (startedRef.current) {
              startedRef.current = false;
              scanner.stop().catch(() => {});
              onScanSuccess(decodedText);
            }
          },
          () => {}
        );
        startedRef.current = true;
      } catch {
        if (!cancelled) {
          setError("Kamera tidak tersedia atau izin ditolak. Anda bisa memasukkan kode nota secara manual di bawah.");
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      if (scannerRef.current && startedRef.current) {
        startedRef.current = false;
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [open, onScanSuccess]);

  if (!open) return null;

  const handleManual = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualCode.trim().toUpperCase();
    if (cleaned) {
      onScanSuccess(cleaned);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1F2E]/65 p-4 backdrop-blur-xs">
      <div className="modal-shadow w-full max-w-md rounded-3xl bg-white p-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#0F1F2E]">Scan QR Nota Laundry</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#5B6E80] hover:bg-[#F4F7F9]"
            aria-label="Tutup scanner"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 text-xs text-[#44586B]">
          Arahkan kamera ke QR Code pada struk atau label keranjang untuk membuka status cucian.
        </p>

        <div className="relative mb-4 overflow-hidden rounded-2xl bg-[#0F1F2E] min-h-[240px] flex items-center justify-center">
          <div id="qr-reader-container" className="w-full" />
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-[#FFF1D6] px-3.5 py-2.5 text-xs font-medium text-[#92400E]">
            {error}
          </div>
        )}

        <form onSubmit={handleManual} className="flex gap-2">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Ketik kode manual (mis. LL-8F4K2A)"
            className="flex-1 rounded-xl border border-[#8091A3] bg-[#F4F7F9] px-3.5 py-2.5 text-sm text-[#0F1F2E] outline-none focus:border-[#2F7DF6]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#087572] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#065F5C]"
          >
            Buka
          </button>
        </form>
      </div>
    </div>
  );
}
