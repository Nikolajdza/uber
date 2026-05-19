import {
  UberExploreSection,
  UberMarketingHero,
  UberSiteFooter,
  UberSiteHeader,
  UberStickySeePrices,
} from "@/features/marketing";

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-white pb-24 text-neutral-950">
      <UberSiteHeader />
      <main>
        <UberMarketingHero />
        <UberExploreSection />
        <section className="border-t border-neutral-200 bg-neutral-50 py-12 md:py-16">
          <div className="mx-auto max-w-7xl px-4 md:px-6">
            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">It&apos;s easier in the apps</h2>
            <p className="mt-2 max-w-2xl text-sm text-neutral-600 md:text-base">
              Scan to download the rider or driver experience — placeholders until store badges wire to real URLs.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                <div>
                  <div className="font-semibold">Download the Uber app</div>
                  <div className="mt-1 text-sm text-neutral-500">Scan to download</div>
                </div>
                <div className="grid size-24 place-items-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50 text-[10px] text-neutral-500">
                  QR
                </div>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                <div>
                  <div className="font-semibold">Download the Driver app</div>
                  <div className="mt-1 text-sm text-neutral-500">Scan to download</div>
                </div>
                <div className="grid size-24 place-items-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50 text-[10px] text-neutral-500">
                  QR
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <UberSiteFooter />
      <UberStickySeePrices />
    </div>
  );
}
