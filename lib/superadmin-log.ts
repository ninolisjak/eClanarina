import { createAdminClient } from "@/lib/supabase/admin";

export type LogTip = "api_error" | "cron_result" | "lead_event" | "info";

export async function logEvent(
  tip: LogTip,
  izvor: string,
  sporocilo: string,
  podatki?: Record<string, unknown>
): Promise<void> {
  try {
    await createAdminClient()
      .from("superadmin_log")
      .insert({ tip, izvor, sporocilo, podatki });
  } catch {
    // Never throw — logging must never break the calling code
  }
}
