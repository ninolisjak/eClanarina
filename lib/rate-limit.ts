import "server-only";
import { createHash } from "crypto";

/**
 * Pomoč pri omejevanju javnih obrazcev.
 *
 * Surovega IP naslova nikjer ne shranjujemo — hranimo samo sha256 s soljo,
 * kar zadošča za štetje poskusov, v bazi pa ne pusti osebnega podatka,
 * ki ga ne potrebujemo.
 */

/** IP odjemalca iz glav, ki jih nastavi Vercel oz. obratni proxy. */
export function odjemalcevIp(req: Request): string | null {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const prvi = xff.split(",")[0]?.trim();
    if (prvi) return prvi;
  }
  return req.headers.get("x-real-ip")?.trim() || null;
}

/** Zgoščena vrednost IP-ja; null, kadar naslova ni mogoče ugotoviti. */
export function zgostiIp(ip: string | null): string | null {
  if (!ip) return null;
  const sol = process.env.RATE_LIMIT_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return createHash("sha256").update(`${sol}|${ip}`).digest("hex");
}

/** Skrajšana pot: IP odjemalca takoj zgoščen. */
export function ipHashZahtevka(req: Request): string | null {
  return zgostiIp(odjemalcevIp(req));
}

/** ISO čas pred `ur` urami — za primerjavo s `created_at`. */
export function predUrami(ur: number): string {
  return new Date(Date.now() - ur * 60 * 60 * 1000).toISOString();
}
