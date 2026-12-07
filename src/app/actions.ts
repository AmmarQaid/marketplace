"use server";

// Server Actions: these run ONLY on the server, so users cannot skip the checks.

import { supabase, isSupabaseConfigured, PUBLIC_IMAGE_PREFIX } from "@/lib/supabase";
import { validateListing, EMAIL_PATTERN, type FieldErrors, type ListingInput } from "@/lib/validation";
import { isUuid } from "@/lib/listings";

export type CreateListingResult =
  | { ok: true; id: string }
  | { ok: false; message: string; fieldErrors?: FieldErrors };

// Saves a new listing. The photo was already uploaded to Storage by the browser;
// we receive its public URL and check that it really points to our bucket.
export async function createListing(
  input: ListingInput & { image_url: string },
): Promise<CreateListingResult> {
  if (!isSupabaseConfigured) return { ok: false, message: "The database is not configured." };

  const fieldErrors = validateListing(input);
  if (!input.image_url || !input.image_url.startsWith(PUBLIC_IMAGE_PREFIX)) {
    fieldErrors.image = "Please upload a photo again.";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, message: "Please fix the highlighted fields.", fieldErrors };
  }

  const { data, error } = await supabase
    .from("listings")
    .insert({
      title: input.title.trim(),
      description: input.description.trim() || null,
      price: Number(input.price),
      category: input.category,
      seller_email: input.seller_email.trim().toLowerCase(),
      location: input.location.trim(),
      image_url: input.image_url,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("createListing failed:", error?.message);
    return { ok: false, message: "Could not publish your listing. Please try again." };
  }
  return { ok: true, id: data.id };
}

export type MessageState = { status: "idle" | "success" | "error"; message: string };

// Saves a buyer's message. The seller's email is looked up on the server,
// never taken from the browser, so a message always goes to the real seller.
export async function sendMessage(_prev: MessageState, formData: FormData): Promise<MessageState> {
  const listingId = String(formData.get("listing_id") ?? "");
  const buyerEmail = String(formData.get("buyer_email") ?? "").trim().toLowerCase();
  const message = String(formData.get("message") ?? "").trim();

  if (!isSupabaseConfigured) return { status: "error", message: "The database is not configured." };
  if (!isUuid(listingId)) return { status: "error", message: "This listing no longer exists." };
  if (!EMAIL_PATTERN.test(buyerEmail))
    return { status: "error", message: "Enter a valid email so the seller can reply." };
  if (message.length === 0) return { status: "error", message: "Write a message first." };
  if (message.length > 1000)
    return { status: "error", message: "Message must be 1000 characters or fewer." };

  const { data: listing } = await supabase
    .from("listings")
    .select("seller_email")
    .eq("id", listingId)
    .maybeSingle();
  if (!listing) return { status: "error", message: "This listing no longer exists." };

  const { error } = await supabase.from("messages").insert({
    listing_id: listingId,
    buyer_email: buyerEmail,
    seller_email: listing.seller_email,
    message,
  });

  if (error) {
    console.error("sendMessage failed:", error.message);
    return { status: "error", message: "Could not send your message. Please try again." };
  }
  return { status: "success", message: "Message sent! The seller will reply to your email." };
}
