export default function StoreLoading() {
  return (
    <div className="bg-[#F1F3F6] min-h-screen pb-14" aria-busy="true" aria-label="Loading storefront">
      {/* Category Shimmer Bar */}
      <div className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-3 flex items-center justify-between gap-3 overflow-hidden">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="flex flex-col items-center gap-1.5 shrink-0 w-[64px] sm:w-[76px]">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl skeleton-shimmer" />
              <div className="w-10 h-2.5 rounded skeleton-shimmer" />
            </div>
          ))}
        </div>
      </div>

      {/* Hero + Flash Deal Shimmer Grid */}
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-8 h-[212px] sm:h-[310px] lg:h-[360px] rounded-xl skeleton-shimmer border border-[#E2E8F0]" />
          <div className="lg:col-span-4 bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-3">
            <div className="h-11 rounded-lg skeleton-shimmer" />
            <div className="h-24 rounded-xl skeleton-shimmer" />
            <div className="h-24 rounded-xl skeleton-shimmer" />
          </div>
        </div>
      </div>

      {/* Product Cards Shimmer Grid */}
      <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="w-44 h-6 rounded-lg skeleton-shimmer" />
            <div className="w-60 h-8 rounded-xl skeleton-shimmer hidden sm:block" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="rounded-xl border border-[#E2E8F0] overflow-hidden bg-white">
                <div className="aspect-square sm:aspect-[4/3] w-full skeleton-shimmer" />
                <div className="p-3 space-y-2">
                  <div className="w-16 h-2.5 rounded skeleton-shimmer" />
                  <div className="w-full h-4 rounded skeleton-shimmer" />
                  <div className="w-24 h-3 rounded skeleton-shimmer" />
                  <div className="pt-2 flex items-center justify-between">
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
