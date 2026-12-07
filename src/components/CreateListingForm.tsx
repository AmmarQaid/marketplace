"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, MapPin, X, XCircle } from "lucide-react";
import { createListing } from "@/app/actions";
import { CATEGORIES } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import { IMAGE_BUCKET, supabase } from "@/lib/supabase";
import {
  ALLOWED_IMAGE_TYPES,
  validateImage,
  validateListing,
  type FieldErrors,
  type ListingInput,
} from "@/lib/validation";

const EMPTY: ListingInput = {
  title: "",
  description: "",
  price: "",
  category: "",
  seller_email: "",
  location: "",
};

export default function CreateListingForm() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<ListingInput>(EMPTY);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "saving">("idle");
  const [dragging, setDragging] = useState(false);

  // Free the temporary preview URL when the photo changes or the page closes.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function update(field: keyof ListingInput, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function pickFile(picked: File | undefined) {
    if (!picked) return;
    const problem = validateImage(picked);
    setErrors((e) => ({ ...e, image: problem }));
    if (problem) return;
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  }

  function removeFile() {
    setFile(null);
    setPreviewUrl(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    // 1. Check everything in the browser first for instant feedback.
    const found = validateListing(form);
    const imageProblem = validateImage(file);
    if (imageProblem) found.image = imageProblem;
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setFormError("Please fix the highlighted fields.");
      return;
    }

    try {
      // 2. Upload the photo to Supabase Storage.
      setStatus("uploading");
      const ext = file!.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const path = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from(IMAGE_BUCKET)
        .upload(path, file!, { contentType: file!.type, upsert: false });
      if (uploadError) throw new Error("Photo upload failed. Please try again.");
      const imageUrl = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;

      // 3. Save the listing in the database (checked again on the server).
      setStatus("saving");
      const result = await createListing({ ...form, image_url: imageUrl });
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {});
        throw new Error(result.message);
      }

      // 4. Open the new listing's page.
      router.push(`/item/${result.id}?created=1`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("idle");
    }
  }

  const busy = status !== "idle";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
      {/* ---------- the form ---------- */}
      <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-2xl bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Item for sale</h1>
          <p className="mt-1 text-sm text-gray-600">Fields marked * are required.</p>
        </div>

        {/* Photo */}
        <div>
          <span className="mb-1.5 block text-sm font-medium text-gray-700">Photo *</span>
          {previewUrl ? (
            <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview (blob: URL) */}
              <img src={previewUrl} alt="Selected photo" className="h-64 w-full object-contain" />
              <button
                type="button"
                onClick={removeFile}
                disabled={busy}
                aria-label="Remove photo"
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-gray-900/70 text-white transition hover:bg-gray-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pickFile(e.dataTransfer.files[0]);
              }}
              className={`flex h-44 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed transition ${
                errors.image
                  ? "border-red-300 bg-red-50"
                  : dragging
                    ? "border-brand bg-brand-soft"
                    : "border-gray-300 bg-gray-50 hover:border-brand/50 hover:bg-brand-soft/50"
              }`}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-200 text-gray-700">
                <ImagePlus className="h-5 w-5" />
              </span>
              <span className="mt-2 font-semibold text-gray-900">Add photo</span>
              <span className="text-sm text-gray-500">or drag and drop · JPEG, PNG, WebP, GIF · max 5 MB</span>
            </button>
          )}
          <input
            ref={fileInput}
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            className="hidden"
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
          <FieldError message={errors.image} />
        </div>

        <Field label="Title *" error={errors.title}>
          <input
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            maxLength={100}
            placeholder="What are you selling?"
            className={inputClass(errors.title)}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Price (USD) *" error={errors.price}>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
              <input
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                inputMode="decimal"
                placeholder="0"
                className={`${inputClass(errors.price)} pl-7`}
              />
            </div>
          </Field>
          <Field label="Category *" error={errors.category}>
            <select
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
              className={`${inputClass(errors.category)} ${form.category ? "" : "text-gray-500"}`}
            >
              <option value="" disabled>
                Select a category
              </option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.name} className="text-gray-900">
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Location *" error={errors.location}>
          <input
            value={form.location}
            onChange={(e) => update("location", e.target.value)}
            maxLength={100}
            placeholder="e.g. Palo Alto, CA"
            className={inputClass(errors.location)}
          />
        </Field>

        <Field label="Contact email *" error={errors.seller_email}>
          <input
            type="email"
            value={form.seller_email}
            onChange={(e) => update("seller_email", e.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
            className={inputClass(errors.seller_email)}
          />
        </Field>

        <Field label="Description" error={errors.description}>
          <textarea
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            rows={5}
            maxLength={2000}
            placeholder="Condition, size, brand, pickup details..."
            className={`${inputClass(errors.description)} h-auto py-2`}
          />
          <p className="mt-1 text-right text-xs text-gray-500">{form.description.length}/2000</p>
        </Field>

        {formError && (
          <p role="alert" className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
            <XCircle className="h-4 w-4 shrink-0" /> {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70"
        >
          {busy && <Loader2 className="h-5 w-5 animate-spin" />}
          {status === "uploading" ? "Uploading photo..." : status === "saving" ? "Publishing..." : "Publish listing"}
        </button>
      </form>

      {/* ---------- live preview ---------- */}
      <aside className="hidden lg:block">
        <div className="sticky top-20 rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Preview</h2>
          <div className="overflow-hidden rounded-xl border border-gray-200 xl:grid xl:grid-cols-[minmax(0,1fr)_280px]">
            <div className="flex aspect-[4/3] items-center justify-center bg-gray-100 xl:aspect-auto xl:min-h-[420px]">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- local preview (blob: URL)
                <img src={previewUrl} alt="" className="h-full max-h-[420px] w-full object-contain" />
              ) : (
                <div className="px-6 text-center text-gray-500">
                  <ImagePlus className="mx-auto h-10 w-10" />
                  <p className="mt-2 text-sm">Your photo will appear here</p>
                </div>
              )}
            </div>
            <div className="space-y-3 p-5">
              <p className="break-words text-xl font-bold text-gray-900">{form.title.trim() || "Title"}</p>
              <p className="text-lg font-semibold text-gray-900">
                {form.price.trim() && !Number.isNaN(Number(form.price)) ? formatPrice(Number(form.price)) : "Price"}
              </p>
              <p className="text-sm text-gray-600">
                Listed just now
                <span className="mt-1 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> {form.location.trim() || "Location"}
                </span>
              </p>
              {form.category && <p className="text-sm text-gray-600">Category: {form.category}</p>}
              <div className="border-t border-gray-200 pt-3">
                <p className="text-sm font-semibold text-gray-900">Details</p>
                <p className="mt-1 line-clamp-6 whitespace-pre-line break-words text-sm text-gray-600">
                  {form.description.trim() || "Description will appear here."}
                </p>
              </div>
              <div className="border-t border-gray-200 pt-3">
                <p className="text-sm font-semibold text-gray-900">Seller information</p>
                <p className="mt-1 truncate text-sm text-gray-600">{form.seller_email.trim() || "seller@email.com"}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

function inputClass(error?: string) {
  return `h-11 w-full rounded-lg border bg-white px-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:ring-4 ${
    error ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-gray-300 focus:border-brand focus:ring-brand/10"
  }`;
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-gray-700">{label}</span>
      {children}
      <FieldError message={error} />
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <span role="alert" className="mt-1 block text-sm text-red-600">
      {message}
    </span>
  );
}
