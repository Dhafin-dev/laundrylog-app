import React from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { maskPhone } from "@/lib/format";
import { TrackingClient } from "@/components/TrackingClient";

export const dynamic = "force-dynamic";

export default async function TrackOrderPage({
  params,
}: {
  params: Promise<{ order_code: string }>;
}) {
  const { order_code } = await params;
  const code = decodeURIComponent(order_code).trim().toUpperCase();

  const [order, session] = await Promise.all([
    prisma.order.findUnique({
      where: { orderCode: code },
      include: {
        customer: { select: { name: true, phone: true } },
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
            whatsappNumber: true,
            address: true,
            qrisImageUrl: true,
            qrisNmid: true,
          },
        },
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
        statusLogs: { orderBy: { createdAt: "asc" } },
      },
    }),
    getSession(),
  ]);

  if (!order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5FBFB] p-5">
        <div className="card-shadow w-full max-w-[400px] rounded-[20px] border border-[#E3E9EE] bg-white p-7 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#FDE4E4] text-lg font-bold text-[#991B1B]">
            !
          </div>
          <h1 className="text-lg font-bold text-[#0F1F2E]">
            Kode Nota Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm text-[#44586B]">
            Kode <span className="font-bold text-[#0F1F2E]">{code}</span> tidak
            terdaftar. Periksa kembali huruf/angkanya atau scan ulang QR pada struk Anda.
          </p>
          <Link
            href="/"
            className="mt-5 flex h-12 w-full items-center justify-center rounded-[14px] bg-[#087572] text-sm font-bold text-white transition hover:bg-[#065F5C]"
          >
            Kembali ke Halaman Utama
          </Link>
        </div>
      </div>
    );
  }

  // Smart Admin Bar ONLY for store owner/staff of THIS tenant (never superadmin)
  const isStoreStaff =
    session &&
    (session.role === "owner" || session.role === "staff") &&
    session.tenantId === order.tenantId;

  const serializedOrder = {
    id: order.id,
    orderCode: order.orderCode,
    serviceName: order.serviceName,
    unitPrice: order.unitPrice,
    unit: order.unit,
    quantity: order.quantity,
    subtotal: order.subtotal,
    currentStatus: order.currentStatus,
    completionNote: order.completionNote,
    etaAt: order.etaAt.toISOString(),
    createdAt: order.createdAt.toISOString(),
    completedAt: order.completedAt ? order.completedAt.toISOString() : null,
    customer: {
      name: order.customer.name,
      maskedPhone: maskPhone(order.customer.phone),
      rawPhone: isStoreStaff ? order.customer.phone : undefined,
    },
    tenant: order.tenant,
    invoice: {
      id: order.invoice.id,
      invoiceCode: order.invoice.invoiceCode,
      grandTotal: order.invoice.grandTotal,
      paymentStatus: order.invoice.paymentStatus,
      deliveryFee: order.invoice.deliveryFee,
      orders: order.invoice.orders.map((s) => ({
        ...s,
        etaAt: s.etaAt.toISOString(),
      })),
    },
    statusLogs: order.statusLogs.map((l) => ({
      ...l,
      createdAt: l.createdAt.toISOString(),
    })),
  };

  return (
    <TrackingClient
      initialOrder={serializedOrder}
      staffSession={isStoreStaff ? { name: session.name, role: session.role } : null}
    />
  );
}
