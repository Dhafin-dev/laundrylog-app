import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "superadmin") {
    return NextResponse.json({ error: "Khusus Platform Admin (superadmin)." }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await req.json();

  const tenant = await prisma.tenant.findUnique({ where: { id } });
  if (!tenant) {
    return NextResponse.json({ error: "Mitra tidak ditemukan." }, { status: 404 });
  }

  if (body.action === "reset_owner_password") {
    const newPassword = String(body.newPassword || "Owner123!");
    if (newPassword.length < 6) {
      return NextResponse.json({ error: "Password baru minimal 6 karakter." }, { status: 400 });
    }
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.updateMany({
      where: { tenantId: id, role: "owner" },
      data: { passwordHash },
    });

    await prisma.auditLog.create({
      data: {
        tenantId: id,
        actorUserId: session.userId,
        action: "RESET_OWNER_PASSWORD",
        details: `Reset password Owner untuk mitra "${tenant.name}"`,
      },
    });

    return NextResponse.json({ ok: true, message: "Password Owner berhasil direset." });
  }

  if (typeof body.isActive === "boolean") {
    const updated = await prisma.tenant.update({
      where: { id },
      data: { isActive: body.isActive },
    });

    await prisma.auditLog.create({
      data: {
        tenantId: id,
        actorUserId: session.userId,
        action: body.isActive ? "ACTIVATE_TENANT" : "SUSPEND_TENANT",
        details: `${body.isActive ? "Mengaktifkan" : "Menonaktifkan"} mitra "${tenant.name}"`,
      },
    });

    return NextResponse.json({ tenant: updated });
  }

  return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
}
