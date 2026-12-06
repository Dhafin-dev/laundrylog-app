import React from "react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [session, tenant] = await Promise.all([
    getSession(),
    prisma.tenant.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
      include: {
        services: {
          where: { isActive: true },
          orderBy: { createdAt: "asc" },
        },
      },
    }),
  ]);

  return (
    <HomeClient
      tenantName={tenant?.name ?? "LaundryLog Kampus"}
      tenantSlug={tenant?.slug ?? "laundrylog-kampus"}
      services={tenant?.services ?? []}
      loggedInRole={session?.role ?? null}
    />
  );
}
