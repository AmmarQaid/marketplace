"use client";

import { AlertTriangle } from "lucide-react";

// Shown if something unexpected breaks while loading a page.
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
      <AlertTriangle className="h-12 w-12 text-amber-500" />
      <h1 className="mt-4 text-2xl font-bold text-gray-900">Something went wrong</h1>
      <p className="mt-2 text-gray-600">Please check your connection and try again.</p>
      <button onClick={reset} className="mt-6 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
        Try again
      </button>
    </main>
  );
}
