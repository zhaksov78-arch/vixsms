import { db } from "@/lib/db";
import { isGuestToken } from "@/lib/guests";

// Called from the page after it loads, so WhatsApp's link-preview bot (no JavaScript) does not count as an open.
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { g } = (await req.json().catch(() => ({}))) as { g?: unknown };
  if (!isGuestToken(g)) return Response.json({ ok: false }, { status: 400 });
  await db.guest.updateMany({ where: { token: g, openedAt: null, invitation: { slug } }, data: { openedAt: new Date() } });
  return Response.json({ ok: true });
}
