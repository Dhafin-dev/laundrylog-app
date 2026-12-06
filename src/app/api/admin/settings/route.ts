import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { normalizePhone } from "@/lib/format";

export async function GET() {
  const session = await getSession();
  if (!session || session.role === "superadmin" || !session.tenantId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: session.tenantId },
    include: {
      services: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!tenant) {
    return NextResponse.json({ error: "Toko tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ tenant, role: session.role });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || !session.tenantId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  if (session.role !== "owner") {
    return NextResponse.json(
      { error: "Hanya akun Owner yang berhak mengubah pengaturan toko." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const whatsappNumber = normalizePhone(String(body.whatsappNumber || ""));
    const address = String(body.address || "").trim();
    const qrisImageUrl = body.qrisImageUrl ? String(body.qrisImageUrl).trim() : null;
    const qrisNmid = body.qrisNmid ? String(body.qrisNmid).trim() : null;

    if (!name || whatsappNumber.length < 9 || !address) {
      return NextResponse.json(
        { error: "Nama toko, nomor WhatsApp admin, dan alamat wajib diisi." },
        { status: 400 }
      );
    }

    const updated = await prisma.tenant.update({
      where: { id: session.tenantId },
      data: {
        name,
        whatsappNumber,
        address,
        qrisImageUrl,
        qrisNmid,
      },
    });

    await prisma.auditLog.create({
      data: {
        tenantId: session.tenantId,
        actorUserId: session.userId,
        action: "UPDATE_STORE_SETTINGS",
        details: `Memperbarui profil toko "${name}"`,
      },
    });

    return NextResponse.json({ tenant: updated });
  } catch (err) {
    console.error("Update settings error:", err);
    return NextResponse.json({ error: "Gagal menyimpan pengaturan toko." }, { status: 500 });
  }
}
