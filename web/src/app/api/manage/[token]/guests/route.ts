import { z } from "zod";
import { db } from "@/lib/db";
import { invitationByOwnerToken } from "@/lib/owner";
import { guestToken, parseGuestNames } from "@/lib/guests";

const MAX_GUESTS = 1000;
const Body = z.object({ text: z.string().max(40_000) });

export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const inv = await invitationByOwnerToken(token);
  if (!inv) return Response.json({ error: "not_found" }, { status: 404 });
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: "invalid" }, { status: 400 });
  const existing = await db.guest.findMany({ where: { invitationId: inv.id }, select: { name: true } });
  const have = new Set(existing.map((g) => g.name.toLowerCase()));
  const names = parseGuestNames(p.data.text).filter((n) => !have.has(n.toLowerCase())).slice(0, MAX_GUESTS - existing.length);
  if (names.length) await db.guest.createMany({ data: names.map((name) => ({ name, token: guestToken(), invitationId: inv.id })) });
  return Response.json({ added: names.length });
}
