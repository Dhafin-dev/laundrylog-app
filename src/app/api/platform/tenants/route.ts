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

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "superadmin") {
    return NextResponse.json({ error: "Khusus Platform Admin (superadmin)." }, { status: 403 });
  }

  try {
    const contentType = req.headers.get("content-type") || "";
    let name = "";
    let rawSlug = "";
    let whatsappNumber = "";
    let address = "";
    let ownerName = "";
    let ownerEmail = "";
    let ownerPassword = "";
    let qrisImageUrl: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const fd = await req.formData();
      name = String(fd.get("name") || "").trim();
      rawSlug = String(fd.get("slug") || "").trim().toLowerCase();
      whatsappNumber = normalizePhone(String(fd.get("whatsappNumber") || "6281200000000"));
      address = String(fd.get("address") || "Surabaya").trim();
      ownerName = String(fd.get("ownerName") || `Owner ${name}`).trim();
      ownerEmail = String(fd.get("ownerEmail") || "").trim().toLowerCase();
      ownerPassword = String(fd.get("ownerPassword") || "Owner123!");

      const file = fd.get("qrisFile");
      if (file && file instanceof File && file.size > 0) {
        const mime = file.type.toLowerCase();
        if (!ALLOWED_IMAGE_TYPES.has(mime)) {
          return NextResponse.json(
            { error: "File QRIS harus berupa foto (JPG, JPEG, PNG, atau WEBP)." },
            { status: 400 }
          );
        }
        if (file.size > 2 * 1024 * 1024) {
          return NextResponse.json(
            { error: "Ukuran foto QRIS maksimal 2MB." },
            { status: 400 }
          );
        }
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        qrisImageUrl = `data:${mime};base64,${buffer.toString("base64")}`;

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if (supabaseUrl && serviceKey) {
          const ext = mime.split("/")[1] || "png";
          const filePath = `tenant-${Date.now()}.${ext}`;
          const uploadRes = await fetch(
            `${supabaseUrl}/storage/v1/object/qris-images/${filePath}`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${serviceKey}`,
                "Content-Type": mime,
                "x-upsert": "true",
              },
              body: buffer,
            }
          );
          if (uploadRes.ok) {
            qrisImageUrl = `${supabaseUrl}/storage/v1/object/public/qris-images/${filePath}`;
          }
        }
      }
    } else {
      const body = await req.json();
      name = String(body.name || "").trim();
      rawSlug = String(body.slug || "").trim().toLowerCase();
      whatsappNumber = normalizePhone(String(body.whatsappNumber || "6281200000000"));
      address = String(body.address || "Surabaya").trim();
      ownerName = String(body.ownerName || `Owner ${name}`).trim();
      ownerEmail = String(body.ownerEmail || "").trim().toLowerCase();
      ownerPassword = String(body.ownerPassword || "Owner123!");
      qrisImageUrl = body.qrisImageUrl ? String(body.qrisImageUrl).trim() : null;
    }

    const slug = rawSlug.replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");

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
        qrisImageUrl,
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
