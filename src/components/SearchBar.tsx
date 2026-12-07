"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

// Search box in the header. On the home page, results update as you type
// (after a short pause). Anywhere else, pressing Enter opens the results.
export default function SearchBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";

  const [value, setValue] = useState(urlQuery);
  const [timer, setTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const [lastPushed, setLastPushed] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);

  // If the URL changes from outside (back button, a link), show its query.
  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    if (urlQuery !== lastPushed) setValue(urlQuery);
  }

  function buildUrl(q: string) {
    const params = new URLSearchParams(pathname === "/" ? searchParams.toString() : "");
    if (q.trim()) params.set("q", q.trim());
    else params.delete("q");
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  }

  function go(q: string, mode: "push" | "replace") {
    setLastPushed(q.trim());
    if (mode === "push") router.push(buildUrl(q));
    else router.replace(buildUrl(q), { scroll: false });
  }

  function onChange(next: string) {
    setValue(next);
    if (timer) clearTimeout(timer);
    if (pathname !== "/") return;
    setTimer(setTimeout(() => go(next, "replace"), 350));
  }

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (timer) clearTimeout(timer);
        go(value, "push");
      }}
      className="relative w-full"
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
      <input
        type="search"
        name="q"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search Marketplace"
        aria-label="Search listings"
        maxLength={60}
        className="h-10 w-full rounded-full border border-transparent bg-gray-100 pl-10 pr-10 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-brand/40 focus:bg-white focus:ring-4 focus:ring-brand/10 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            if (timer) clearTimeout(timer);
            if (pathname === "/") go("", "replace");
          }}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-gray-500 hover:bg-gray-200"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </form>
  );
}

// Shown for a split second before the real search box loads.
export function SearchBarFallback() {
  return <div className="h-10 w-full rounded-full bg-gray-100" />;
}
