import { createClient } from "@/lib/supabase/server";

/** Mengembalikan klien Supabase (sesi admin, RLS tetap berlaku) atau null jika bukan admin. */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (!user?.email || !admins.includes(user.email.toLowerCase())) return null;
  return { supabase, user };
}