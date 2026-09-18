import { createClient } from "@/lib/supabase/server";
import SuperadminTopnav from "@/components/SuperadminTopnav";

export const metadata = { title: "Superadmin", robots: { index: false, follow: false } };

export default async function SuperadminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const userEmail = user?.email ?? "";

  return (
    <div className="min-h-screen bg-navy-50 dark:bg-dc-900">
      <SuperadminTopnav userEmail={userEmail} />
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
