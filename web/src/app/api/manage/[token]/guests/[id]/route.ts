import { db } from "@/lib/db";
import { invitationByOwnerToken } from "@/lib/owner";

export async function DELETE(_: Request, { params }: { params: Promise<{ token: string; id: string }> }) {
  const { token, id } = await params;
  const inv = await invitationByOwnerToken(token);
  if (!inv) return Response.json({ error: "not_found" }, { status: 404 });
  const { count } = await db.guest.deleteMany({ where: { id, invitationId: inv.id } });
  return Response.json({ ok: count > 0 }, { status: count ? 200 : 404 });
}
