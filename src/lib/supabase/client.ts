import { createBrowserClient } from "@supabase/ssr";

// Supabase client for code running in the browser (sign-in form, file upload).
export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
