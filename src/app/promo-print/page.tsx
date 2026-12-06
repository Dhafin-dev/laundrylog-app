import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PromoPrintClient } from "@/components/PromoPrintClient";

export const dynamic = "force-dynamic";

export default async function PromoPrintPage() {
  const session = await getSession();
  if (!session) redirect("/");
  if (session.role === "superadmin") redirect("/platform");
  if (!session.tenantId) redirect("/");

  const tenant = await prisma.tenant.findUnique({
    where: { id: session.tenantId },
    include: {
      services: { where: { isActive: true }, orderBy: { createdAt: "asc" } },
    },
  });

  if (!tenant) redirect("/");

  return (
    <PromoPrintClient
      userName={session.name}
      userRole={session.role}
      tenantName={tenant.name}
      tenantSlug={tenant.slug}
      tenantAddress={tenant.address}
      serviceNames={tenant.services.map((s) => s.name)}
    />
  );
}
