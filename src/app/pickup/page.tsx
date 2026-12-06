import React from "react";
import { prisma } from "@/lib/prisma";
import { PickupClient } from "@/components/PickupClient";

export const dynamic = "force-dynamic";

export default async function PickupPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>;
}) {
  const { t } = await searchParams;
  const slug = t?.trim();

  let tenant = slug
    ? await prisma.tenant.findFirst({
        where: { slug, isActive: true },
        include: {
          services: {
            where: { isActive: true },
            orderBy: [{ isRecommended: "desc" }, { createdAt: "asc" }],
          },
        },
      })
    : null;

  if (!tenant) {
    tenant = await prisma.tenant.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
      include: {
        services: {
          where: { isActive: true },
          orderBy: [{ isRecommended: "desc" }, { createdAt: "asc" }],
        },
      },
    });
  }

  return (
    <PickupClient
      tenantName={tenant?.name ?? "LaundryLog Kampus"}
      tenantSlug={tenant?.slug ?? "laundrylog-kampus"}
      services={tenant?.services ?? []}
    />
  );
}
