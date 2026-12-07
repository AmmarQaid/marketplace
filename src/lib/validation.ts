import { isCategoryName } from "./categories";

// Used by BOTH the form (instant feedback) and the server (real protection).

export const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export type ListingInput = {
  title: string;
  description: string;
  price: string;
  category: string;
  seller_email: string;
  location: string;
};

export type FieldErrors = Partial<Record<keyof ListingInput | "image", string>>;

export function validateListing(input: ListingInput): FieldErrors {
  const errors: FieldErrors = {};
  const title = input.title.trim();
  const price = Number(input.price);

  if (title.length < 3) errors.title = "Title must be at least 3 characters.";
  else if (title.length > 100) errors.title = "Title must be 100 characters or fewer.";

  if (input.price.trim() === "" || Number.isNaN(price)) errors.price = "Enter a price.";
  else if (price < 0) errors.price = "Price cannot be negative.";
  else if (price > 1_000_000) errors.price = "Price must be under $1,000,000.";
  else if (!/^\d+(\.\d{1,2})?$/.test(input.price.trim()))
    errors.price = "Use a number with up to 2 decimals, e.g. 120 or 99.99.";

  if (!isCategoryName(input.category)) errors.category = "Choose a category.";

  if (!EMAIL_PATTERN.test(input.seller_email.trim()))
    errors.seller_email = "Enter a valid email, e.g. name@example.com.";

  if (input.location.trim().length < 2) errors.location = "Enter a location.";
  else if (input.location.trim().length > 100) errors.location = "Location is too long.";

  if (input.description.length > 2000)
    errors.description = "Description must be 2000 characters or fewer.";

  return errors;
}

export function validateImage(file: File | null): string | undefined {
  if (!file) return "Add a photo of your item.";
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return "Photo must be JPEG, PNG, WebP or GIF.";
  if (file.size > MAX_IMAGE_BYTES) return "Photo must be 5 MB or smaller.";
  return undefined;
}
