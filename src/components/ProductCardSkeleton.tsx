export function ProductCardSkeleton() {
  return (
    <div className="border border-line bg-surface flex flex-col animate-pulse">
      <div className="h-6 border-b border-line bg-bg/60" />
      <div className="h-48 bg-bg/60" />
      <div className="px-4 py-4 flex flex-col gap-2">
        <div className="h-4 w-3/4 bg-bg rounded" />
        <div className="h-3 w-full bg-bg rounded" />
        <div className="h-3 w-2/3 bg-bg rounded" />
        <div className="h-5 w-1/3 bg-bg rounded mt-2" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
