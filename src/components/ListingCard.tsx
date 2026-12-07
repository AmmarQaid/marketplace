import Image from "next/image";
import Link from "next/link";
import { ImageOff, MapPin } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { Listing } from "@/lib/types";
import TimeAgo from "./TimeAgo";

export default function ListingCard({ listing, priority }: { listing: Listing; priority?: boolean }) {
  return (
    <Link
      href={`/item/${listing.id}`}
      className="group block rounded-xl p-1.5 transition hover:bg-white hover:shadow-md focus-visible:bg-white focus-visible:outline-2 focus-visible:outline-brand"
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-gray-200">
        {listing.image_url ? (
          <Image
            src={listing.image_url}
            alt={listing.title}
            fill
            priority={priority}
            sizes="(min-width: 1536px) 18vw, (min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            <ImageOff className="h-8 w-8" />
          </div>
        )}
      </div>
      <div className="px-0.5 pb-1 pt-2">
        <p className="text-[17px] font-bold text-gray-900">{formatPrice(listing.price)}</p>
        <p className="line-clamp-2 text-[15px] leading-snug text-gray-800">{listing.title}</p>
        <p className="mt-1 flex items-center gap-1 truncate text-[13px] text-gray-500">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{listing.location || "Unknown location"}</span>
        </p>
        <p className="text-[13px] text-gray-500">
          Listed <TimeAgo date={listing.created_at} />
        </p>
      </div>
    </Link>
  );
}
