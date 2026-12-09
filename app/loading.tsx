export default function StoreLoading() {
  return (
    <div
      className="bg-[#FFFBF5] min-h-[60vh]"
      aria-busy="true"
      aria-label="Loading storefront"
    >
      <div className="h-0.5 w-full bg-gradient-to-r from-[#EA580C] via-[#FACC15] to-[#FB7185] animate-pulse" />
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 space-y-3">
        <div className="h-14 rounded-2xl skeleton-shimmer border border-[#F1E2D0]/60" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#F3E2D0] overflow-hidden bg-white"
            >
              <div className="aspect-[4/4.2] w-full skeleton-shimmer" />
              <div className="p-2.5 space-y-2">
                <div className="w-16 h-2.5 rounded skeleton-shimmer" />
                <div className="w-full h-3.5 rounded skeleton-shimmer" />
                <div className="w-20 h-3 rounded skeleton-shimmer" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
