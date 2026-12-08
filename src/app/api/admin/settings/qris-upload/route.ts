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
      { error: "Hanya akun Owner yang berhak mengunggah gambar QRIS." },
      { status: 403 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "File gambar tidak ditemukan." }, { status: 400 });
    }

    const allowed = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
    const mime = (file.type || "").toLowerCase();
    if (!allowed.has(mime)) {
      return NextResponse.json(
        { error: "Hanya file foto (JPG, JPEG, PNG, atau WEBP) yang diperbolehkan." },
        { status: 400 }
      );
    }

    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json({ error: "Ukuran file maksimal 2MB." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let finalUrl = `data:${mime};base64,${buffer.toString("base64")}`;

    // If SUPABASE_SERVICE_ROLE_KEY is configured, upload directly to Supabase Storage bucket `qris-images`
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supabaseUrl && serviceKey) {
      const ext = mime.split("/")[1] || "png";
      const filePath = `${session.tenantId}/qris-${Date.now()}.${ext}`;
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
        finalUrl = `${supabaseUrl}/storage/v1/object/public/qris-images/${filePath}`;
      }
    }

    await prisma.tenant.update({
      where: { id: session.tenantId },
      data: { qrisImageUrl: finalUrl },
    });

    await prisma.auditLog.create({
      data: {
        tenantId: session.tenantId,
        actorUserId: session.userId,
        action: "UPLOAD_QRIS_IMAGE",
        details: "Memperbarui gambar QRIS statis toko",
      },
    });

    return NextResponse.json({ qrisImageUrl: finalUrl });
  } catch (err) {
    console.error("QRIS upload error:", err);
    return NextResponse.json({ error: "Gagal mengunggah gambar QRIS." }, { status: 500 });
  }
}
