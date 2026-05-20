import { NextResponse } from "next/server";

export async function GET() {
  const configured = !!(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
  return NextResponse.json({ configured });
}
