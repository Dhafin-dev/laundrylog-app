import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role === "superadmin" || !session.tenantId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => ({}));
  const paymentMethod = String(body.paymentMethod || "qris");

  const existing = await prisma.invoice.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!existing) {
    return NextResponse.json({ error: "Invoice tidak ditemukan." }, { status: 404 });
  }

  const invoice = await prisma.invoice.update({
    where: { id: existing.id },
    data: {
      paymentStatus: "paid",
      paymentMethod,
      paidAt: new Date(),
    },
  });

  return NextResponse.json({ invoice });
}
