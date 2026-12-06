import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const BOT_UA_REGEX =
  /whatsapp|facebookexternalhit|facebot|telegrambot|twitterbot|slackbot|discordbot|googlebot|bingbot|crawler|spider|bot\b|headless/i;

export async function POST(
  req: Request,
  context: { params: Promise<{ order_code: string }> }
) {
  const ua = req.headers.get("user-agent") || "";
  if (BOT_UA_REGEX.test(ua)) {
    return NextResponse.json({ counted: false, reason: "bot" });
  }

  const session = await getSession();
  if (session) {
    // Ignore store owner/staff & superadmin views so KPI stays pure
    return NextResponse.json({ counted: false, reason: "authenticated_internal" });
  }

  const { order_code } = await context.params;
  const code = order_code.trim().toUpperCase();

  try {
    await prisma.order.update({
      where: { orderCode: code },
      data: { trackingViews: { increment: 1 } },
    });
    return NextResponse.json({ counted: true });
  } catch {
    return NextResponse.json({ counted: false }, { status: 404 });
  }
}
