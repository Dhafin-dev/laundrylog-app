import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PlatformClient } from "@/components/PlatformClient";

export const dynamic = "force-dynamic";

export default async function PlatformPage() {
  const session = await getSession();
  if (!session) redirect("/");
  if (session.role !== "superadmin") redirect("/admin");

  const tenants = await prisma.tenant.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      address: true,
      whatsappNumber: true,
      isActive: true,
      _count: { select: { orders: true } },
      users: {
        where: { role: "owner" },
        select: { email: true },
        take: 1,
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const rows = tenants.map((t) => ({
    id: t.id,
    name: t.name,
    slug: t.slug,
    address: t.address,
    whatsappNumber: t.whatsappNumber,
    isActive: t.isActive,
    orderCount: t._count.orders,
    ownerEmail: t.users[0]?.email ?? null,
  }));

  return <PlatformClient initialTenants={rows} />;
}
