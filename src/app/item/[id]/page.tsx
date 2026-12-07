import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CheckCircle2, Clock, ImageOff, MapPin, Tag } from "lucide-react";
import MessageSellerForm from "@/components/MessageSellerForm";
import TimeAgo from "@/components/TimeAgo";
import { slugFromCategory } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import { getListing } from "@/lib/listings";

export default function ItemPage({ params, searchParams }: PageProps<"/item/[id]">) {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
      <Link href="/" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900">
        <ArrowLeft className="h-4 w-4" /> Back to Marketplace
      </Link>
      <Suspense fallback={<DetailSkeleton />}>
        <ItemDetail params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ItemDetail({
  params,
  searchParams,
}: Pick<PageProps<"/item/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  const { created } = await searchParams;
  const listing = await getListing(id);
  if (!listing) notFound();

  const categorySlug = slugFromCategory(listing.category);
  const sellerInitial = listing.seller_email.charAt(0).toUpperCase();

  return (
    <>
      {created === "1" && (
        <div role="status" className="mb-4 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <p>
            <span className="font-semibold">Your listing is live!</span> Anyone can now find it on Marketplace.
          </p>
        </div>
      )}

      <article className="overflow-hidden rounded-2xl bg-white shadow-sm lg:grid lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="relative aspect-square bg-gray-900 sm:aspect-[4/3] lg:aspect-auto lg:min-h-[600px]">
          {listing.image_url ? (
            <>
              {/* Blurred copy fills the empty space around the photo */}
              <Image src={listing.image_url} alt="" fill sizes="10vw" className="scale-110 object-cover opacity-40 blur-2xl" aria-hidden />
              <Image
                src={listing.image_url}
                alt={listing.title}
                fill
                priority
                sizes="(min-width: 1024px) 65vw, 100vw"
                className="object-contain"
              />
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-gray-500">
              <ImageOff className="h-12 w-12" />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5 p-5 sm:p-6">
          <div>
            <h1 className="text-2xl font-bold leading-tight text-gray-900">{listing.title}</h1>
            <p className="mt-1 text-2xl font-semibold text-gray-900">{formatPrice(listing.price)}</p>
            <div className="mt-3 space-y-1.5 text-sm text-gray-600">
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4" /> Listed <TimeAgo date={listing.created_at} />
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4" /> {listing.location || "Unknown location"}
              </p>
              <p className="flex items-center gap-2">
                <Tag className="h-4 w-4" />
                {categorySlug ? (
                  <Link href={`/?category=${categorySlug}`} className="font-medium text-brand hover:underline">
                    {listing.category}
                  </Link>
                ) : (
                  listing.category
                )}
              </p>
            </div>
          </div>

          <section className="border-t border-gray-200 pt-5">
            <h2 className="text-[17px] font-semibold text-gray-900">Details</h2>
            <p className="mt-2 whitespace-pre-line break-words text-[15px] leading-relaxed text-gray-700">
              {listing.description || "The seller didn't add a description."}
            </p>
          </section>

          <section className="border-t border-gray-200 pt-5">
            <h2 className="text-[17px] font-semibold text-gray-900">Seller information</h2>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft font-semibold text-brand">
                {sellerInitial}
              </span>
              <a href={`mailto:${listing.seller_email}`} className="truncate text-[15px] font-medium text-gray-900 hover:underline">
                {listing.seller_email}
              </a>
            </div>
          </section>

          <section className="border-t border-gray-200 pt-5">
            <h2 className="mb-3 text-[17px] font-semibold text-gray-900">Message seller</h2>
            <MessageSellerForm listingId={listing.id} title={listing.title} />
          </section>
        </div>
      </article>
    </>
  );
}

function DetailSkeleton() {
  return (
    <div role="status" aria-label="Loading listing" className="animate-pulse overflow-hidden rounded-2xl bg-white shadow-sm lg:grid lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="aspect-square bg-gray-200 sm:aspect-[4/3] lg:aspect-auto lg:min-h-[600px]" />
      <div className="space-y-4 p-6">
        <div className="h-7 w-3/4 rounded bg-gray-200" />
        <div className="h-7 w-24 rounded bg-gray-200" />
        <div className="h-4 w-1/2 rounded bg-gray-200" />
        <div className="h-24 w-full rounded bg-gray-200" />
        <div className="h-40 w-full rounded bg-gray-200" />
      </div>
    </div>
  );
}
