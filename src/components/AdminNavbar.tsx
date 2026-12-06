"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogoMark } from "./Icons";

interface AdminNavbarProps {
  userName: string;
  userRole: string;
  brandTitle?: string;
}

const NAV_TABS = [
  { label: "Kasir", href: "/admin" },
  { label: "Scan QR", href: "/admin/scan" },
  { label: "Promo Print", href: "/promo-print" },
  { label: "Analitik", href: "/admin/analytics" },
  { label: "Pengaturan", href: "/admin/settings" },
];

export function AdminNavbar({
  userName,
  userRole,
  brandTitle = "LaundryLog",
}: AdminNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const roleLabel = userRole === "owner" ? "Owner" : "Staff";

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E3E9EE] bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-8 lg:px-12">
        <Link href="/admin" className="flex items-center gap-2.5">
          <LogoMark size={36} />
          <span className="text-base font-bold text-[#0F1F2E]">{brandTitle}</span>
        </Link>

        <nav className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {NAV_TABS.map((tab) => {
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#087572] text-white"
                    : "bg-[#F4F7F9] text-[#2B3F52] hover:bg-[#E6FAF8] hover:text-[#065F5C]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden text-[13px] font-semibold text-[#2B3F52] sm:inline">
            {userName} ({roleLabel})
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-10 items-center justify-center rounded-[14px] bg-[#F4F7F9] px-5 text-sm font-bold text-[#2B3F52] transition hover:bg-[#E3E9EE]"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
