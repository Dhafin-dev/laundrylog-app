import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { setSessionCookie, UserRole } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { tenant: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Email atau password tidak valid." },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Email atau password tidak valid." },
        { status: 401 }
      );
    }

    if (user.role !== "superadmin") {
      if (!user.tenant || !user.tenant.isActive) {
        return NextResponse.json(
          { error: "Toko Anda sedang dinonaktifkan. Hubungi Platform Admin." },
          { status: 403 }
        );
      }
    }

    const role = user.role as UserRole;
    await setSessionCookie({
      userId: user.id,
      tenantId: user.tenantId,
      name: user.name,
      email: user.email,
      role,
    });

    const redirectTo = role === "superadmin" ? "/platform" : "/admin";

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
        tenantId: user.tenantId,
      },
      redirectTo,
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Terjadi kesalahan saat login." }, { status: 500 });
  }
}
