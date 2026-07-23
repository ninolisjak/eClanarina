import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  if (process.env.MAINTENANCE_MODE === "1" && path !== "/vzdrzevanje") {
    const url = request.nextUrl.clone();
    url.pathname = "/vzdrzevanje";
    return NextResponse.redirect(url);
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh session (important – do not remove)
  const { data: { user } } = await supabase.auth.getUser();

  // Superadmin panel — email whitelist only, no Supabase role needed
  if (path.startsWith("/superadmin")) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/prijava";
      return NextResponse.redirect(url);
    }
    const allowed = (process.env.SUPERADMIN_EMAILS ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    if (!allowed.includes(user.email?.toLowerCase() ?? "")) {
      return new NextResponse("Forbidden", { status: 403 });
    }
    return supabaseResponse;
  }

  const isAuthPage = path.startsWith("/prijava") || path.startsWith("/registracija");
  const isDashboard = path.startsWith("/dashboard");
  const isOnboarding = path.startsWith("/onboarding");
  const isPortal = path.startsWith("/portal") && !path.startsWith("/portal/aktivacija");

  // Not logged in → redirect to login
  if (!user && (isDashboard || isOnboarding || isPortal)) {
    const url = request.nextUrl.clone();
    url.pathname = "/prijava";
    return NextResponse.redirect(url);
  }

  // Logged-in user on auth page → send to dashboard (layout handles member→portal redirect)
  if (user && isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|logo.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
