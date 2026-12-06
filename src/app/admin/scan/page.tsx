import React from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ScanClient } from "@/components/ScanClient";

export const dynamic = "force-dynamic";

export default async function AdminScanPage() {
  const session = await getSession();
  if (!session) redirect("/");
  if (session.role === "superadmin") redirect("/platform");
  if (!session.tenantId) redirect("/");

  const firstPending = await prisma.order.findFirst({
    where: { tenantId: session.tenantId, currentStatus: "Diproses" },
    orderBy: { createdAt: "desc" },
    select: { orderCode: true },
  });

  return <ScanClient initialSampleCode={firstPending?.orderCode} />;
}
