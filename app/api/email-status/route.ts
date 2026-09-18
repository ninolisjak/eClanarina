import { NextResponse } from "next/server";
import { isMailerConfigured } from "@/lib/mailer";

export async function GET() {
  return NextResponse.json({ configured: isMailerConfigured() });
}
