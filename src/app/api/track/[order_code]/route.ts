import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { maskPhone } from "@/lib/format";

export async function GET(
  _req: Request,
  context: { params: Promise<{ order_code: string }> }
) {
  const { order_code } = await context.params;
  const code = order_code.trim().toUpperCase();

  const order = await prisma.order.findUnique({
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
      statusLogs: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Kode nota tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({
    order: {
      ...order,
      customer: {
        name: order.customer.name,
        maskedPhone: maskPhone(order.customer.phone),
      },
    },
  });
}
