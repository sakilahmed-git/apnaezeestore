export default function StoreLoading() {
  return (
    <div
      className="bg-[#F5F6FA] min-h-screen pb-16"
      aria-busy="true"
      aria-label="Loading storefront"
    >
      {/* Sunrise Aura Audience Tabs + Icon Row Skeleton */}
      <div className="bg-sunrise-aura border-b border-[#FBCFE8]/50">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 pt-3 pb-1 flex items-center gap-2 overflow-hidden">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div
              key={idx}
              className={`h-8 rounded-t-xl skeleton-shimmer ${
                idx === 0 ? 'w-20 bg-white' : 'w-24 opacity-80'
              }`}
            />
          ))}
        </div>

        <div className="bg-white/90 border-t border-[#FBCFE8]/50">
          <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-3 flex items-center justify-between gap-3 overflow-hidden">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center gap-1.5 shrink-0 w-[62px] sm:w-[74px]"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl skeleton-shimmer" />
                <div className="w-10 h-2.5 rounded skeleton-shimmer" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hero Spotlight + Flash Drop Skeleton */}
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-8 h-[228px] sm:h-[320px] lg:h-[360px] rounded-2xl skeleton-shimmer border border-[#FBCFE8]/60" />
          <div className="lg:col-span-4 bg-coral-offers rounded-2xl border border-[#FECDD3]/80 p-3.5 space-y-2.5">
            <div className="h-11 rounded-xl skeleton-shimmer" />
            <div className="h-24 rounded-xl skeleton-shimmer" />
            <div className="h-24 rounded-xl skeleton-shimmer" />
          </div>
        </div>
      </div>

      {/* Keep Shopping 5-Tile Shimmer Row */}
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-3 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="w-40 h-5 rounded-lg skeleton-shimmer" />
            <div className="w-56 h-7 rounded-xl skeleton-shimmer hidden sm:block" />
          </div>
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="aspect-square sm:aspect-[5/3] rounded-xl skeleton-shimmer" />
            ))}
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 pt-1">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E2E8F0] overflow-hidden bg-white"
              >
                <div className="aspect-[4/4.3] sm:aspect-[4/3] w-full skeleton-shimmer" />
                <div className="p-2.5 sm:p-3 space-y-2">
                  <div className="w-16 h-2.5 rounded skeleton-shimmer" />
                  <div className="w-full h-3.5 rounded skeleton-shimmer" />
                  <div className="w-24 h-3 rounded skeleton-shimmer" />
                  <div className="pt-1.5 flex items-center justify-between">
                    <div className="w-16 h-4 rounded skeleton-shimmer" />
                    <div className="w-14 h-8 rounded-lg skeleton-shimmer" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
