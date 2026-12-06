import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || !session.tenantId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  if (session.role !== "owner") {
    return NextResponse.json(
      { error: "Hanya akun Owner yang berhak menambah layanan." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const category = String(body.category || "kiloan");
    const unit = body.unit === "pcs" ? "pcs" : "kg";
    const price = Math.max(500, Math.round(Number(body.price || 0)));
    const estimatedHours = Math.max(1, Math.round(Number(body.estimatedHours || 24)));
    const isRecommended = Boolean(body.isRecommended);

    if (!name) {
      return NextResponse.json({ error: "Nama layanan wajib diisi." }, { status: 400 });
    }

    const service = await prisma.service.create({
      data: {
        tenantId: session.tenantId,
        name,
        category,
        unit,
        price,
        estimatedHours,
        isRecommended,
        isActive: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        tenantId: session.tenantId,
        actorUserId: session.userId,
        action: "CREATE_SERVICE",
        details: `Menambah layanan "${name}" (${price}/${unit})`,
      },
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (err) {
    console.error("Create service error:", err);
    return NextResponse.json({ error: "Gagal menambah layanan." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || !session.tenantId) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  }
  if (session.role !== "owner") {
    return NextResponse.json(
      { error: "Hanya akun Owner yang berhak mengubah layanan." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const id = String(body.id || "");
    const existing = await prisma.service.findFirst({
      where: { id, tenantId: session.tenantId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Layanan tidak ditemukan." }, { status: 404 });
    }

    const service = await prisma.service.update({
      where: { id: existing.id },
      data: {
        name: body.name ? String(body.name).trim() : existing.name,
        price: body.price !== undefined ? Math.max(500, Math.round(Number(body.price))) : existing.price,
        estimatedHours:
          body.estimatedHours !== undefined
            ? Math.max(1, Math.round(Number(body.estimatedHours)))
            : existing.estimatedHours,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive,
        isRecommended:
          body.isRecommended !== undefined ? Boolean(body.isRecommended) : existing.isRecommended,
      },
    });

    await prisma.auditLog.create({
      data: {
        tenantId: session.tenantId,
        actorUserId: session.userId,
        action: "UPDATE_SERVICE",
        details: `Memperbarui layanan "${service.name}" (${service.price}/${service.unit})`,
      },
    });

    return NextResponse.json({ service });
  } catch (err) {
    console.error("Update service error:", err);
    return NextResponse.json({ error: "Gagal mengubah layanan." }, { status: 500 });
  }
}
