import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role === "superadmin" || !session.tenantId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const pickups = await prisma.pickupRequest.findMany({
    where: { tenantId: session.tenantId },
    include: {
      service: { select: { id: true, name: true, price: true, unit: true, estimatedHours: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ pickups });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.role === "superadmin" || !session.tenantId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const body = await req.json();
  const id = String(body.id || "");
  const status = String(body.status || "");

  if (!id || !["pending", "picked_up", "converted", "cancelled"].includes(status)) {
    return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  }

  await prisma.pickupRequest.updateMany({
    where: { id, tenantId: session.tenantId },
    data: { status },
  });

  return NextResponse.json({ ok: true });
}
