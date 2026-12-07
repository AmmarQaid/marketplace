import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CreateListingForm from "@/components/CreateListingForm";

export const metadata: Metadata = { title: "Create listing" };

export default function CreatePage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
      <Link href="/" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900">
        <ArrowLeft className="h-4 w-4" /> Back to Marketplace
      </Link>
      <CreateListingForm />
    </div>
  );
}
