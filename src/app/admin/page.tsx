import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) {
    redirect("/");
  }
  if (session.role === "superadmin") {
    redirect("/platform");
  }
  if (!session.tenantId) {
    redirect("/");
  }

  const [tenant, services, orders, pickups] = await Promise.all([
    prisma.tenant.findUnique({ where: { id: session.tenantId } }),
    prisma.service.findMany({
      where: { tenantId: session.tenantId, isActive: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.order.findMany({
      where: { tenantId: session.tenantId },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        tenant: { select: { name: true, whatsappNumber: true } },
        invoice: {
          include: {
            orders: {
              select: {
                id: true,
                orderCode: true,
                serviceName: true,
                quantity: true,
                unit: true,
                subtotal: true,
                currentStatus: true,
                etaAt: true,
              },
              orderBy: { createdAt: "asc" },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.pickupRequest.findMany({
      where: { tenantId: session.tenantId },
      include: {
        service: {
          select: { id: true, name: true, price: true, unit: true, estimatedHours: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  if (!tenant || !tenant.isActive) {
    redirect("/");
  }

  const serializedOrders = orders.map((o) => ({
    ...o,
    etaAt: o.etaAt.toISOString(),
    createdAt: o.createdAt.toISOString(),
    invoice: {
      ...o.invoice,
      orders: o.invoice.orders.map((sub) => ({
        ...sub,
        etaAt: sub.etaAt.toISOString(),
      })),
    },
  }));

  const serializedPickups = pickups.map((p) => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
  }));

  return (
    <AdminDashboardClient
      userName={session.name}
      userRole={session.role}
      tenantName={tenant.name}
      services={services}
      initialOrders={serializedOrders}
      initialPickups={serializedPickups}
    />
  );
}
