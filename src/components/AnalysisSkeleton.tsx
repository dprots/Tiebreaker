interface AnalysisSkeletonProps {
  prompt: string;
}

export function AnalysisSkeleton({ prompt }: AnalysisSkeletonProps) {
  return (
    <div className="max-w-5xl mx-auto w-full px-6 py-8 lg:py-10" aria-busy="true" aria-live="polite">
      <div className="mb-8">
        <p className="text-xs font-medium text-blue-700 mb-2">
          Building Pros &amp; Cons, Comparison Table, and SWOT Analysis...
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 max-w-3xl">
          {prompt}
        </h2>
      </div>

      {/* Framework tabs skeleton */}
      <div className="flex items-center gap-2 pb-6 border-b border-slate-200">
        <div className="h-9 w-28 bg-slate-200/80 rounded-lg animate-pulse" />
        <div className="h-9 w-36 bg-slate-200/60 rounded-lg animate-pulse" />
        <div className="h-9 w-32 bg-slate-200/60 rounded-lg animate-pulse" />
        <div className="h-9 w-28 bg-slate-200/60 rounded-lg animate-pulse" />
      </div>

      {/* Content columns skeleton */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[0, 1].map((col) => (
          <div
            key={col}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
          >
            <div className="space-y-2">
              <div className="h-5 w-44 bg-slate-200/80 rounded animate-pulse" />
              <div className="h-3.5 w-full bg-slate-100 rounded animate-pulse" />
            </div>

            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full w-1/2 bg-slate-200 animate-pulse" />
            </div>

            <div className="space-y-4 pt-2">
              {[0, 1, 2].map((row) => (
                <div key={row} className="space-y-2 pt-3 border-t border-slate-100">
                  <div className="h-4 w-3/4 bg-slate-200/70 rounded animate-pulse" />
                  <div className="h-3 w-full bg-slate-100 rounded animate-pulse" />
                  <div className="h-3 w-5/6 bg-slate-100 rounded animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
