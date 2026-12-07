// Grey boxes shown while listings load.
export default function GridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading listings"
      className="grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="animate-pulse p-1.5">
          <div className="aspect-square rounded-lg bg-gray-200" />
          <div className="mt-3 h-4 w-16 rounded bg-gray-200" />
          <div className="mt-2 h-3.5 w-full rounded bg-gray-200" />
          <div className="mt-2 h-3 w-24 rounded bg-gray-200" />
        </div>
      ))}
    </div>
  );
}
