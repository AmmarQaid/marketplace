const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });

// 120 -> "$120", 99.5 -> "$99.50", 1500 -> "$1,500", 0 -> "Free"
export function formatPrice(price: number) {
  const value = Number(price);
  if (value === 0) return "Free";
  return Number.isInteger(value) ? whole.format(value) : cents.format(value);
}

// Turns a date into "just now", "5 minutes ago", "3 days ago"...
// `now` is passed in so the result is the same on server and browser.
export function timeAgo(isoDate: string, now: number) {
  const seconds = Math.max(0, Math.floor((now - new Date(isoDate).getTime()) / 1000));
  const units: [number, string][] = [
    [60 * 60 * 24 * 365, "year"],
    [60 * 60 * 24 * 30, "month"],
    [60 * 60 * 24 * 7, "week"],
    [60 * 60 * 24, "day"],
    [60 * 60, "hour"],
    [60, "minute"],
  ];
  for (const [size, name] of units) {
    const count = Math.floor(seconds / size);
    if (count >= 1) return `${count} ${name}${count > 1 ? "s" : ""} ago`;
  }
  return "just now";
}
