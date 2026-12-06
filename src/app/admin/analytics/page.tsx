import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AdminNavbar } from "@/components/AdminNavbar";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

const HIGH_MARGIN_CATEGORIES = new Set(["express", "sepatu", "setrika"]);

export default async function AdminAnalyticsPage() {
  const session = await getSession();
  if (!session) redirect("/");
  if (session.role === "superadmin") redirect("/platform");
  if (!session.tenantId) redirect("/");

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 3600 * 1000);

  const [orders, services] = await Promise.all([
    prisma.order.findMany({
      where: { tenantId: session.tenantId, createdAt: { gte: thirtyDaysAgo } },
      include: {
        service: { select: { category: true } },
      },
    }),
    prisma.service.findMany({
      where: { tenantId: session.tenantId },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const totalOrders = orders.length;
  const viewedOrders = orders.filter((o) => o.trackingViews >= 1).length;
  const engagementPct = totalOrders > 0 ? Math.round((viewedOrders / totalOrders) * 100) : 0;

  const totalRevenue = orders.reduce((acc, o) => acc + o.subtotal, 0);
  const highMarginRevenue = orders
    .filter((o) => HIGH_MARGIN_CATEGORIES.has(o.service.category))
    .reduce((acc, o) => acc + o.subtotal, 0);
  const highMarginPct =
    totalRevenue > 0 ? Math.round((highMarginRevenue / totalRevenue) * 100) : 0;

  // Repeat order rate: unique customers with >= 2 distinct invoices in 30 days
  const customerInvoices = new Map<string, Set<string>>();
  for (const o of orders) {
    if (!customerInvoices.has(o.customerId)) {
      customerInvoices.set(o.customerId, new Set());
    }
    customerInvoices.get(o.customerId)!.add(o.invoiceId);
  }
  const uniqueCustomers = customerInvoices.size;
  const repeatCustomers = Array.from(customerInvoices.values()).filter(
    (set) => set.size >= 2
  ).length;
  const repeatPct =
    uniqueCustomers > 0 ? Math.round((repeatCustomers / uniqueCustomers) * 100) : 0;

  // Breakdown by service
  const byService = new Map<string, { name: string; isHighMargin: boolean; count: number; revenue: number }>();
  for (const s of services) {
    byService.set(s.id, {
      name: s.name,
      isHighMargin: HIGH_MARGIN_CATEGORIES.has(s.category),
      count: 0,
      revenue: 0,
    });
  }
  for (const o of orders) {
    const entry = byService.get(o.serviceId) ?? {
      name: o.serviceName,
      isHighMargin: HIGH_MARGIN_CATEGORIES.has(o.service.category),
      count: 0,
      revenue: 0,
    };
    entry.count += 1;
    entry.revenue += o.subtotal;
    byService.set(o.serviceId, entry);
  }
  const serviceRows = Array.from(byService.values()).sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="min-h-screen bg-[#F5FBFB]">
      <AdminNavbar userName={session.name} userRole={session.role} />

      <main className="mx-auto max-w-[1440px] space-y-7 px-4 py-8 sm:px-8 lg:px-12">
        <h1 className="text-[26px] font-bold text-[#0F1F2E]">
          Ringkasan KPI Pilot 30 Hari
        </h1>

        {/* 4 KPI Cards — matches Figma 39:923 */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card-shadow flex flex-col gap-2 rounded-[18px] border border-[#E3E9EE] bg-white p-6">
            <span className="text-[13px] font-semibold text-[#44586B]">
              Tracking Engagement (Non-Bot)
            </span>
            <span className="text-4xl font-bold text-[#087572]">
              {engagementPct}%
            </span>
            <span className="text-xs text-[#5B6E80]">
              {viewedOrders} dari {totalOrders} struk dibuka (Target ≥ 50%)
            </span>
          </div>

          <div className="card-shadow flex flex-col gap-2 rounded-[18px] border border-[#E3E9EE] bg-white p-6">
            <span className="text-[13px] font-semibold text-[#44586B]">
              Efisiensi Update Status
            </span>
            <span className="text-4xl font-bold text-[#1D4ED8]">1 Klik</span>
            <span className="text-xs text-[#5B6E80]">
              Target &lt; 5 detik per struk (Diproses → Selesai)
            </span>
          </div>

          <div className="card-shadow flex flex-col gap-2 rounded-[18px] border border-[#E3E9EE] bg-white p-6">
            <span className="text-[13px] font-semibold text-[#44586B]">
              Omzet Layanan Margin Tinggi
            </span>
            <span className="text-4xl font-bold text-[#166534]">
              {highMarginPct}%
            </span>
            <span className="text-xs text-[#5B6E80]">
              Express, Sepatu, Setrika (Target ≥ 25%)
            </span>
          </div>

          <div className="card-shadow flex flex-col gap-2 rounded-[18px] border border-[#E3E9EE] bg-white p-6">
            <span className="text-[13px] font-semibold text-[#44586B]">
              Repeat Order (30 Hari)
            </span>
            <span className="text-4xl font-bold text-[#92400E]">
              {repeatPct}%
            </span>
            <span className="text-xs text-[#5B6E80]">
              {repeatCustomers} dari {uniqueCustomers} pelanggan unik kembali
            </span>
          </div>
        </div>

        {/* Revenue Breakdown Table */}
        <section className="card-shadow space-y-3.5 rounded-[20px] border border-[#E3E9EE] bg-white p-7">
          <h2 className="text-lg font-bold text-[#0F1F2E]">
            Total Omzet 30 Hari Terakhir: {formatRupiah(totalRevenue)} ({totalOrders} Struk)
          </h2>

          <div className="space-y-2.5">
            {serviceRows.map((row) => (
              <div
                key={row.name}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4F7F9] px-4 py-3 text-sm"
              >
                <span className="font-semibold text-[#0F1F2E]">
                  {row.name}
                  {row.isHighMargin && (
                    <span className="ml-2 rounded-full bg-[#DCF5E5] px-2.5 py-0.5 text-[11px] font-semibold text-[#166534]">
                      Margin Tinggi
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-6">
                  <span className="text-[#44586B]">{row.count} struk</span>
                  <span className="min-w-[110px] text-right font-bold text-[#087572]">
                    {formatRupiah(row.revenue)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
