import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import Logo from "./Logo";
import SearchBar, { SearchBarFallback } from "./SearchBar";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Logo />
        <div className="mx-auto w-full max-w-xl">
          <Suspense fallback={<SearchBarFallback />}>
            <SearchBar />
          </Suspense>
        </div>
        <Link
          href="/create"
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-brand px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark sm:px-4"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          <span className="hidden sm:inline">Create listing</span>
          <span className="sr-only sm:hidden">Create listing</span>
        </Link>
      </div>
    </header>
  );
}
