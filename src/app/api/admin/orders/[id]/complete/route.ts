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
  const completionNote = body.completionNote ? String(body.completionNote).trim() : null;

  const existing = await prisma.order.findFirst({
    where: { id, tenantId: session.tenantId },
  });

  if (!existing) {
    return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
  }

  const updated = await prisma.order.update({
    where: { id: existing.id },
    data: {
      currentStatus: "Selesai",
      completionNote: completionNote || existing.completionNote,
      completedAt: new Date(),
      statusLogs: {
        create: {
          status: "Selesai",
          note: completionNote || "Cucian selesai & siap diambil",
          updatedBy: session.name,
        },
      },
    },
    include: {
      customer: true,
      invoice: true,
      tenant: { select: { name: true, whatsappNumber: true } },
    },
  });

  return NextResponse.json({ order: updated });
}
