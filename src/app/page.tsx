import Link from "next/link";
import { Suspense } from "react";
import { AlertCircle, PackageSearch } from "lucide-react";
import CategoryNav from "@/components/CategoryNav";
import GridSkeleton from "@/components/GridSkeleton";
import ListingCard from "@/components/ListingCard";
import { categoryFromSlug } from "@/lib/categories";
import { cleanSearch, getListings } from "@/lib/listings";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <div className="mx-auto flex max-w-[1440px] gap-8 px-4 py-5 sm:px-6">
      <Suspense
        fallback={
          <>
            <CategoryNav />
            <main className="min-w-0 flex-1">
              <div className="mb-4 h-7 w-40 animate-pulse rounded bg-gray-200" />
              <GridSkeleton />
            </main>
          </>
        }
      >
        <HomeContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function HomeContent({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const params = await searchParams;
  const slug = typeof params.category === "string" ? params.category : undefined;
  const rawQ = typeof params.q === "string" ? params.q : "";
  const q = cleanSearch(rawQ);
  const category = categoryFromSlug(slug);

  const { listings, error } = await getListings({ category: category?.name, q });

  const heading = q
    ? `Results for “${q}”${category ? ` in ${category.name}` : ""}`
    : category
      ? category.name
      : "Today's picks";

  return (
    <>
      <CategoryNav activeSlug={category?.slug} q={q} />
      <main className="min-w-0 flex-1">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">{heading}</h2>
          {!error && (
            <p className="text-sm text-gray-500">
              {listings.length} {listings.length === 1 ? "listing" : "listings"}
            </p>
          )}
        </div>

        {error ? (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>{error}</p>
          </div>
        ) : listings.length === 0 ? (
          <div className="flex flex-col items-center rounded-xl bg-white px-6 py-16 text-center shadow-sm">
            <PackageSearch className="h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-semibold text-gray-900">No listings found</h3>
            <p className="mt-1 max-w-sm text-gray-600">
              {q || category
                ? "Try a different keyword or category."
                : "Nothing is for sale yet. Be the first to post something!"}
            </p>
            <div className="mt-6 flex gap-3">
              {(q || category) && (
                <Link href="/" className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-gray-300">
                  See all listings
                </Link>
              )}
              <Link href="/create" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
                Create listing
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {listings.map((listing, i) => (
              <ListingCard key={listing.id} listing={listing} priority={i < 5} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
