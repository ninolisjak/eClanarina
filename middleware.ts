import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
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

  const path = request.nextUrl.pathname;
  const isAuthPage = path.startsWith("/prijava") || path.startsWith("/registracija");
  const isDashboard = path.startsWith("/dashboard");
  const isOnboarding = path.startsWith("/onboarding");
  const isPortal = path.startsWith("/portal");

  // Not logged in → redirect to login
  if (!user && (isDashboard || isOnboarding || isPortal)) {
    const url = request.nextUrl.clone();
    url.pathname = "/prijava";
    return NextResponse.redirect(url);
  }

  if (user) {
    // Look up role (only when needed to avoid extra DB calls on every static route)
    if (isAuthPage || isDashboard || isPortal) {
      const { data: profilRaw } = await supabase
        .from("profili")
        .select("vloga")
        .eq("id", user.id)
        .maybeSingle();
      const vloga = (profilRaw as { vloga: string } | null)?.vloga ?? "admin";
      const isClan = vloga === "clan";

      // Auth page → redirect to correct home
      if (isAuthPage) {
        const url = request.nextUrl.clone();
        url.pathname = isClan ? "/portal" : "/dashboard";
        return NextResponse.redirect(url);
      }

      // Member trying to access admin dashboard → redirect to portal
      if (isDashboard && isClan) {
        const url = request.nextUrl.clone();
        url.pathname = "/portal";
        return NextResponse.redirect(url);
      }

      // Admin trying to access member portal (except dobrodosli callback) → redirect to dashboard
      if (isPortal && !isClan && path !== "/portal/dobrodosli") {
        const url = request.nextUrl.clone();
        url.pathname = "/dashboard";
        return NextResponse.redirect(url);
      }
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|logo.png|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
