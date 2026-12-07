"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, MessageCircle, XCircle } from "lucide-react";
import { sendMessage, type MessageState } from "@/app/actions";

const initialState: MessageState = { status: "idle", message: "" };

export default function MessageSellerForm({ listingId, title }: { listingId: string; title: string }) {
  const [state, formAction, pending] = useActionState(sendMessage, initialState);

  if (state.status === "success") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="font-semibold">Message sent</p>
          <p className="text-sm">{state.message}</p>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="listing_id" value={listingId} />
      <div>
        <label htmlFor="buyer_email" className="mb-1 block text-sm font-medium text-gray-700">
          Your email
        </label>
        <input
          id="buyer_email"
          name="buyer_email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
        />
      </div>
      <div>
        <label htmlFor="message" className="mb-1 block text-sm font-medium text-gray-700">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          maxLength={1000}
          rows={4}
          defaultValue={`Hi, is the "${title}" still available?`}
          className="w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
        />
      </div>

      {state.status === "error" && (
        <p role="alert" className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          <XCircle className="h-4 w-4 shrink-0" /> {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : <MessageCircle className="h-5 w-5" />}
        {pending ? "Sending..." : "Send message"}
      </button>
    </form>
  );
}
