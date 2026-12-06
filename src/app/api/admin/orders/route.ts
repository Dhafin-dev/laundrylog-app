import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateCode, normalizePhone } from "@/lib/format";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session || session.role === "superadmin" || !session.tenantId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.trim();

  const where: Record<string, unknown> = {
    tenantId: session.tenantId,
  };

  if (status === "Diproses" || status === "Selesai") {
    where.currentStatus = status;
  } else if (status === "Belum Lunas") {
    where.invoice = { paymentStatus: "unpaid" };
  }

  if (q) {
    where.OR = [
      { orderCode: { contains: q, mode: "insensitive" } },
      { invoice: { invoiceCode: { contains: q, mode: "insensitive" } } },
      { customer: { name: { contains: q, mode: "insensitive" } } },
      { customer: { phone: { contains: q } } },
    ];
  }

  const orders = await prisma.order.findMany({
    where,
    include: {
      customer: true,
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
          },
        },
      },
      tenant: {
        select: { name: true, whatsappNumber: true, address: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ orders });
}

interface OrderItemInput {
  serviceId: string;
  quantity: number;
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role === "superadmin" || !session.tenantId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const customerName = String(body.customerName || "").trim();
    const phone = normalizePhone(String(body.phone || ""));
    const items: OrderItemInput[] = Array.isArray(body.items) ? body.items : [];
    const paymentStatus = body.paymentStatus === "paid" ? "paid" : "unpaid";
    const paymentMethod = paymentStatus === "paid" ? String(body.paymentMethod || "cash") : null;
    const isPickup = Boolean(body.isPickup);
    const deliveryFee = isPickup ? Math.max(0, Number(body.deliveryFee || 0)) : 0;
    const pickupRequestId = body.pickupRequestId ? String(body.pickupRequestId) : null;

    if (!customerName || phone.length < 9) {
      return NextResponse.json(
        { error: "Nama pelanggan dan nomor WhatsApp (min. 9 digit) wajib diisi." },
        { status: 400 }
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Pilih minimal 1 layanan laundry." },
        { status: 400 }
      );
    }

    const serviceIds = items.map((i) => i.serviceId);
    const services = await prisma.service.findMany({
      where: {
        tenantId: session.tenantId,
        id: { in: serviceIds },
        isActive: true,
      },
    });
    const serviceMap = new Map(services.map((s) => [s.id, s]));

    const computedItems = [];
    let itemsTotal = 0;

    for (const item of items) {
      const svc = serviceMap.get(item.serviceId);
      const qty = Number(item.quantity);
      if (!svc || !Number.isFinite(qty) || qty <= 0) {
        return NextResponse.json(
          { error: "Layanan atau berat/jumlah tidak valid." },
          { status: 400 }
        );
      }
      const subtotal = Math.round(svc.price * qty);
      itemsTotal += subtotal;
      computedItems.push({ svc, qty, subtotal });
    }

    const grandTotal = itemsTotal + deliveryFee;

    const customer = await prisma.customer.upsert({
      where: {
        tenantId_phone: {
          tenantId: session.tenantId,
          phone,
        },
      },
      update: { name: customerName },
      create: {
        tenantId: session.tenantId,
        name: customerName,
        phone,
      },
    });

    const now = new Date();
    const invoiceCode = generateCode("INV");

    const invoice = await prisma.invoice.create({
      data: {
        tenantId: session.tenantId,
        invoiceCode,
        customerId: customer.id,
        deliveryFee,
        grandTotal,
        paymentStatus,
        paymentMethod,
        isPickup,
        paidAt: paymentStatus === "paid" ? now : null,
        orders: {
          create: computedItems.map(({ svc, qty, subtotal }) => {
            const etaAt = new Date(now.getTime() + svc.estimatedHours * 3600 * 1000);
            return {
              tenantId: session.tenantId!,
              customerId: customer.id,
              orderCode: generateCode("LL"),
              serviceId: svc.id,
              serviceName: svc.name,
              unitPrice: svc.price,
              unit: svc.unit,
              quantity: qty,
              subtotal,
              currentStatus: "Diproses",
              etaAt,
              statusLogs: {
                create: {
                  status: "Diproses",
                  note: "Pesanan diterima di kasir",
                  updatedBy: session.name,
                },
              },
            };
          }),
        },
      },
      include: {
        customer: true,
        tenant: { select: { name: true, whatsappNumber: true, address: true } },
        orders: true,
      },
    });

    if (pickupRequestId) {
      await prisma.pickupRequest.updateMany({
        where: { id: pickupRequestId, tenantId: session.tenantId },
        data: { status: "converted", convertedInvoiceId: invoice.id },
      });
    }

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Gagal membuat pesanan." }, { status: 500 });
  }
}
