function HeroSkeleton() {
  return (
    <div className="card min-h-[420px] p-5 sm:p-7 lg:col-span-7 lg:p-8">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <span className="skeleton h-7 w-7 rounded-full" />
          <div>
            <span className="skeleton block h-4 w-28 rounded-full" />
            <span className="skeleton mt-2 block h-3 w-40 rounded-full" />
          </div>
        </div>
        <span className="skeleton h-6 w-14 rounded-full" />
      </div>

      <div className="mt-8 flex items-center justify-between gap-6">
        <div>
          <span className="skeleton block h-[72px] w-[130px] rounded-2xl" />
          <span className="skeleton mt-5 block h-4 w-32 rounded-full" />
          <span className="skeleton mt-2.5 block h-3 w-40 rounded-full" />
        </div>
        <span className="skeleton h-[150px] w-[150px] rounded-full sm:h-[184px] sm:w-[184px]" />
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-5">
        {[0, 1, 2].map((item) => (
          <div key={item}>
            <span className="skeleton block h-2.5 w-16 rounded-full" />
            <span className="skeleton mt-2.5 block h-4 w-10 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

function SunSkeleton() {
  return (
    <div className="card flex min-h-[420px] flex-col p-5 sm:p-6 lg:col-span-5 lg:p-7">
      <div className="flex items-start justify-between">
        <div>
          <span className="skeleton block h-2.5 w-16 rounded-full" />
          <span className="skeleton mt-3 block h-4 w-32 rounded-full" />
        </div>
        <span className="skeleton h-6 w-24 rounded-full" />
      </div>
      <div className="flex flex-1 items-center justify-center py-5">
        <span className="skeleton h-28 w-full max-w-[300px] rounded-[50px]" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[0, 1].map((item) => (
          <span key={item} className="skeleton h-[60px] rounded-2xl" />
        ))}
      </div>
      <span className="skeleton mx-auto mt-5 h-3 w-36 rounded-full" />
    </div>
  )
}

function HourlySkeleton() {
  return (
    <div className="card p-5 sm:p-6 lg:col-span-12">
      <div className="flex items-center justify-between">
        <div>
          <span className="skeleton block h-2.5 w-20 rounded-full" />
          <span className="skeleton mt-3 block h-4 w-28 rounded-full" />
        </div>
        <span className="skeleton h-8 w-8 rounded-full" />
      </div>
      <div className="mt-5 flex gap-2 overflow-hidden">
        {Array.from({ length: 11 }).map((_, index) => (
          <div key={index} className="flex min-w-[68px] flex-col items-center py-2">
            <span className="skeleton h-2.5 w-8 rounded-full" />
            <span className="skeleton mt-4 h-9 w-9 rounded-full" />
            <span className="skeleton mt-3 h-3.5 w-8 rounded-full" />
            <span className="skeleton mt-2 h-2.5 w-7 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

function WeeklySkeleton() {
  return (
    <div className="card p-5 sm:p-6 lg:col-span-7">
      <div className="flex items-end justify-between">
        <div>
          <span className="skeleton block h-2.5 w-16 rounded-full" />
          <span className="skeleton mt-3 block h-4 w-32 rounded-full" />
        </div>
        <span className="skeleton h-3 w-28 rounded-full" />
      </div>
      <div className="mt-5 space-y-3">
        {Array.from({ length: 7 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 px-2 py-1.5">
            <span className="skeleton h-3 w-12 rounded-full" />
            <span className="skeleton h-7 w-7 rounded-full" />
            <span className="skeleton hidden h-3 w-20 rounded-full sm:block" />
            <span className="skeleton h-1.5 flex-1 rounded-full" />
            <span className="skeleton h-3 w-7 rounded-full" />
            <span className="skeleton h-3 w-7 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

function DetailsSkeleton() {
  return (
    <div className="card p-5 sm:p-6 lg:col-span-5">
      <span className="skeleton block h-2.5 w-20 rounded-full" />
      <span className="skeleton mt-3 block h-4 w-32 rounded-full" />
      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="rounded-2xl border border-line/70 bg-sunken/60 p-4">
            <div className="flex items-center justify-between">
              <span className="skeleton h-2.5 w-14 rounded-full" />
              <span className="skeleton h-7 w-7 rounded-lg" />
            </div>
            <span className="skeleton mt-3 block h-5 w-12 rounded-full" />
            <span className="skeleton mt-3 block h-1 w-full rounded-full" />
            <span className="skeleton mt-2.5 block h-2.5 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function LoadingSkeleton() {
  return (
    <div
      className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Loading the latest forecast…</span>
      <HeroSkeleton />
      <SunSkeleton />
      <HourlySkeleton />
      <WeeklySkeleton />
      <DetailsSkeleton />
    </div>
  )
}
