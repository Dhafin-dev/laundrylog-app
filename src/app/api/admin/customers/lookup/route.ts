import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { normalizePhone } from "@/lib/format";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session || session.role === "superadmin" || !session.tenantId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const phone = normalizePhone(searchParams.get("phone") || "");

  if (phone.length < 9) {
    return NextResponse.json({ customer: null });
  }

  const customer = await prisma.customer.findUnique({
    where: {
      tenantId_phone: {
        tenantId: session.tenantId,
        phone,
      },
    },
    select: { id: true, name: true, phone: true, addressNote: true },
  });

  return NextResponse.json({ customer });
}
