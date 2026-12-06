import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { SettingsClient } from "@/components/SettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getSession();
  if (!session) redirect("/");
  if (session.role === "superadmin") redirect("/platform");
  if (!session.tenantId) redirect("/");

  const tenant = await prisma.tenant.findUnique({
    where: { id: session.tenantId },
    include: {
      services: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!tenant) redirect("/");

  return (
    <SettingsClient
      userName={session.name}
      userRole={session.role}
      initialTenant={{
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        whatsappNumber: tenant.whatsappNumber,
        address: tenant.address,
        qrisImageUrl: tenant.qrisImageUrl,
        qrisNmid: tenant.qrisNmid,
      }}
      initialServices={tenant.services}
    />
  );
}
