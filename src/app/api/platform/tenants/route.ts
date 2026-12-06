import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { normalizePhone } from "@/lib/format";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "superadmin") {
    return NextResponse.json({ error: "Khusus Platform Admin (superadmin)." }, { status: 403 });
  }

  const tenants = await prisma.tenant.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      address: true,
      whatsappNumber: true,
      isActive: true,
      createdAt: true,
      _count: {
        select: {
          orders: true,
          invoices: true,
        },
      },
      users: {
        where: { role: "owner" },
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const activeCount = tenants.filter((t) => t.isActive).length;
  const suspendedCount = tenants.filter((t) => !t.isActive).length;
  const totalOrders = tenants.reduce((acc, t) => acc + t._count.orders, 0);

  return NextResponse.json({
    summary: { activeCount, suspendedCount, totalOrders },
    tenants,
  });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "superadmin") {
    return NextResponse.json({ error: "Khusus Platform Admin (superadmin)." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const rawSlug = String(body.slug || "").trim().toLowerCase();
    const slug = rawSlug.replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
    const whatsappNumber = normalizePhone(String(body.whatsappNumber || "6281200000000"));
    const address = String(body.address || "Surabaya").trim();
    const ownerName = String(body.ownerName || `Owner ${name}`).trim();
    const ownerEmail = String(body.ownerEmail || "").trim().toLowerCase();
    const ownerPassword = String(body.ownerPassword || "Owner123!");

    if (!name || !slug || !ownerEmail) {
      return NextResponse.json(
        { error: "Nama toko, slug, dan email Owner wajib diisi." },
        { status: 400 }
      );
    }

    const existingSlug = await prisma.tenant.findUnique({ where: { slug } });
    if (existingSlug) {
      return NextResponse.json({ error: "Slug sudah digunakan mitra lain." }, { status: 409 });
    }

    const existingUser = await prisma.user.findUnique({ where: { email: ownerEmail } });
    if (existingUser) {
      return NextResponse.json({ error: "Email Owner sudah terdaftar." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(ownerPassword, 10);

    const tenant = await prisma.tenant.create({
      data: {
        name,
        slug,
        whatsappNumber,
        address,
        isActive: true,
        users: {
          create: {
            name: ownerName,
            email: ownerEmail,
            passwordHash,
            role: "owner",
          },
        },
        services: {
          create: [
            { name: "Kiloan Reguler", category: "kiloan", unit: "kg", price: 7000, estimatedHours: 48, isRecommended: false },
            { name: "Express 6 Jam", category: "express", unit: "kg", price: 10000, estimatedHours: 6, isRecommended: true },
            { name: "Cuci Sepatu", category: "sepatu", unit: "pcs", price: 30000, estimatedHours: 72, isRecommended: true },
            { name: "Setrika Saja", category: "setrika", unit: "kg", price: 5000, estimatedHours: 24, isRecommended: true },
          ],
        },
      },
      include: {
        _count: { select: { orders: true, invoices: true } },
        users: { where: { role: "owner" }, select: { id: true, name: true, email: true } },
      },
    });

    await prisma.auditLog.create({
      data: {
        tenantId: tenant.id,
        actorUserId: session.userId,
        action: "CREATE_TENANT",
        details: `Menambahkan mitra "${name}" (slug: ${slug}) dengan Owner ${ownerEmail}`,
      },
    });

    return NextResponse.json({ tenant }, { status: 201 });
  } catch (err) {
    console.error("Create tenant error:", err);
    return NextResponse.json({ error: "Gagal membuat mitra baru." }, { status: 500 });
  }
}
