import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Supabase client for server code. It reads the signed-in user's session from cookies,
// so every query runs as that user and the database privacy rules apply.
export async function createClient() {
  await io(); // the client reads the clock (Date.now) for session expiry: tell Next.js this is per-request work
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Pages can't set cookies; the proxy refreshes the session instead.
          }
        },
      },
    },
  );
}

// The signed-in user's household id. Sends anyone not signed in to /login.
export async function getHouseholdId() {
  const supabase = await createClient();
  const { data } = await supabase.from("household_members").select("household_id").limit(1).single();
  if (!data) redirect("/login");
  return data.household_id as string;
}
