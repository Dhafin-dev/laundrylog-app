import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/format";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const tenantSlug = body.tenantSlug ? String(body.tenantSlug).trim() : null;
    const customerName = String(body.customerName || "").trim();
    const phone = normalizePhone(String(body.phone || ""));
    const address = String(body.address || "").trim();
    const scheduledSlot = String(body.scheduledSlot || "Sore 15-17").trim();
    const serviceId = body.serviceId ? String(body.serviceId) : null;

    if (!customerName || phone.length < 9 || !address) {
      return NextResponse.json(
        { error: "Nama, nomor WhatsApp (min. 9 digit), dan alamat wajib diisi." },
        { status: 400 }
      );
    }

    let tenant = tenantSlug
      ? await prisma.tenant.findFirst({ where: { slug: tenantSlug, isActive: true } })
      : null;

    if (!tenant) {
      tenant = await prisma.tenant.findFirst({
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
      });
    }

    if (!tenant) {
      return NextResponse.json({ error: "Toko laundry belum tersedia." }, { status: 404 });
    }

    const pickup = await prisma.pickupRequest.create({
      data: {
        tenantId: tenant.id,
        customerName,
        phone,
        address,
        serviceId,
        scheduledSlot,
        status: "pending",
      },
    });

    return NextResponse.json({ pickup, tenantName: tenant.name }, { status: 201 });
  } catch (err) {
    console.error("Public pickup error:", err);
    return NextResponse.json({ error: "Gagal mengirim permintaan jemput." }, { status: 500 });
  }
}
