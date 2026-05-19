import Link from "next/link";
import { FooterLocationRow } from "./footer-location-row";

export function UberSiteFooter() {
  return (
    <footer className="bg-black text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-8">
          <div>
            <div className="text-2xl font-semibold tracking-tight">Uber</div>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-300">
              <li>
                <Link href="/help" className="hover:text-white">
                  Visit Help Center
                </Link>
              </li>
            </ul>
          </div>

          <FooterCol
            title="Company"
            links={[
              ["/legal", "About us"],
              ["/ride/book", "Our offerings"],
              ["/legal", "Newsroom"],
              ["/legal", "Investors"],
              ["/legal", "Blog"],
              ["/legal", "Careers"],
              ["/uber-one", "Uber One"],
              ["/legal", "Company information"],
            ]}
          />
          <FooterCol
            title="Products"
            links={[
              ["/ride/book", "Ride"],
              ["/driver", "Drive"],
              ["/legal", "Deliver"],
              ["https://www.ubereats.com", "Eat", true],
              ["/work", "Uber for Business"],
              ["/legal", "Uber Freight"],
              ["/promos", "Gift cards"],
              ["/legal", "Uber Health"],
              ["/legal", "Merchants"],
            ]}
          />
          <FooterCol
            title="Global citizenship"
            links={[
              ["/help", "Safety"],
              ["/legal", "Sustainability"],
            ]}
          />
          <FooterCol
            title="Travel"
            links={[
              ["/ride/book", "Reserve"],
              ["/ride/search?for=dropoff", "Airports"],
              ["/ride/search?for=dropoff", "Cities"],
            ]}
          />
        </div>

        <div className="mt-12 flex flex-col gap-8 border-t border-white/15 pt-10 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-4">
            <div className="flex gap-3 text-sm font-medium">
              <a
                href="https://linkedin.com"
                aria-label="LinkedIn"
                className="flex size-9 items-center justify-center rounded-full border border-white/25 opacity-80 hover:opacity-100"
              >
                in
              </a>
              <a
                href="https://youtube.com"
                aria-label="YouTube"
                className="flex size-9 items-center justify-center rounded-full border border-white/25 opacity-80 hover:opacity-100"
              >
                yt
              </a>
              <a
                href="https://instagram.com"
                aria-label="Instagram"
                className="flex size-9 items-center justify-center rounded-full border border-white/25 opacity-80 hover:opacity-100"
              >
                ig
              </a>
            </div>
            <div className="flex flex-wrap gap-3">
              <span className="inline-flex items-center rounded-md border border-white/25 px-3 py-1.5 text-xs font-medium">
                Get it on Google Play
              </span>
              <span className="inline-flex items-center rounded-md border border-white/25 px-3 py-1.5 text-xs font-medium">
                Download on the App Store
              </span>
            </div>
          </div>
          <FooterLocationRow />
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: ([string, string] | [string, string, true])[];
}) {
  return (
    <div>
      <div className="text-sm font-semibold uppercase tracking-wide text-neutral-400">{title}</div>
      <ul className="mt-4 space-y-2.5 text-sm text-neutral-300">
        {links.map((tuple) => {
          const [href, label, external] = tuple;
          return (
            <li key={label}>
              {external ? (
                <a href={href} className="hover:text-white" target="_blank" rel="noreferrer">
                  {label}
                </a>
              ) : (
                <Link href={href} className="hover:text-white">
                  {label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
