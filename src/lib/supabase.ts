import { createClient } from "@supabase/supabase-js";

// Both values are PUBLIC (safe in the browser). They come from .env.local
// locally and from Vercel's Environment Variables in production.
// The secret / service_role key is never used in this app.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

// Placeholders only let the build finish when env vars are missing;
// every request would then fail with a clear "not configured" message.
export const supabase = createClient(
  supabaseUrl ?? "https://placeholder.supabase.co",
  supabaseKey ?? "placeholder-key",
  { auth: { persistSession: false } },
);

export const IMAGE_BUCKET = "listing-images";

// Every photo URL in our bucket starts with this.
export const PUBLIC_IMAGE_PREFIX = `${supabaseUrl}/storage/v1/object/public/${IMAGE_BUCKET}/`;
