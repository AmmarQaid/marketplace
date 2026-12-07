import "server-only";
import { supabase, isSupabaseConfigured } from "./supabase";
import type { Listing } from "./types";

const NOT_CONFIGURED = "Supabase is not configured. Add the keys to .env.local (see README).";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Keep only safe characters so the search text cannot break the query.
export function cleanSearch(q: string | undefined) {
  return (q ?? "").replace(/[^\p{L}\p{N}\s'&.-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60);
}

// All listings, newest first, optionally filtered by category and keyword.
export async function getListings({ category, q }: { category?: string; q?: string }) {
  if (!isSupabaseConfigured) return { listings: [] as Listing[], error: NOT_CONFIGURED };

  let query = supabase
    .from("listings")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (category) query = query.eq("category", category);

  const search = cleanSearch(q);
  if (search) {
    // Matches the keyword anywhere in the title, description or category.
    const pattern = `"%${search}%"`;
    query = query.or(`title.ilike.${pattern},description.ilike.${pattern},category.ilike.${pattern}`);
  }

  const { data, error } = await query;
  if (error) {
    console.error("getListings failed:", error.message);
    return { listings: [] as Listing[], error: "Could not load listings. Please try again." };
  }
  return { listings: data as Listing[], error: null };
}

// One listing by id, or null if it does not exist.
export async function getListing(id: string) {
  if (!isSupabaseConfigured || !UUID_PATTERN.test(id)) return null;
  const { data, error } = await supabase.from("listings").select("*").eq("id", id).maybeSingle();
  if (error) {
    console.error("getListing failed:", error.message);
    throw new Error("Could not load this listing.");
  }
  return data as Listing | null;
}

export function isUuid(id: string) {
  return UUID_PATTERN.test(id);
}
