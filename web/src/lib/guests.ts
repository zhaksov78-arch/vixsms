import { randomBytes } from "crypto";

export type GuestStatus = "new" | "opened" | "yes" | "no";

// 10 url-safe chars = 60 random bits: short enough for WhatsApp, too many to guess.
export function guestToken(): string {
  return randomBytes(8).toString("base64url").slice(0, 10);
}

export function isGuestToken(s: unknown): s is string {
  return typeof s === "string" && /^[A-Za-z0-9_-]{10}$/.test(s);
}

export function guestStatus(g: { openedAt: Date | string | null; rsvp: { attending: boolean } | null }): GuestStatus {
  if (g.rsvp) return g.rsvp.attending ? "yes" : "no";
  return g.openedAt ? "opened" : "new";
}

// One name per line; trims, drops blanks and duplicates, caps length.
export function parseGuestNames(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const name = raw.trim().replace(/\s+/g, " ").slice(0, 80);
    if (name.length < 2 || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    out.push(name);
  }
  return out;
}
