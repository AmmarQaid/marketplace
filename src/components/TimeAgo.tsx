"use client";

import { useEffect, useState } from "react";
import { timeAgo } from "@/lib/format";

// Shows "3 hours ago". The clock is read only in the browser,
// so the server render and the browser render never disagree.
export default function TimeAgo({ date }: { date: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setNow(Date.now());
    const first = setTimeout(update, 0);
    const timer = setInterval(update, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  return (
    <time dateTime={date} title={new Date(date).toUTCString()}>
      {now === null ? "recently" : timeAgo(date, now)}
    </time>
  );
}
