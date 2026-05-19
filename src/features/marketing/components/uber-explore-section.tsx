import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const cards = [
  {
    title: "Ride",
    body: "Go anywhere with Uber. Request a ride, hop in, and go.",
    icon: "🚗",
    href: "/ride/book",
  },
  {
    title: "Reserve",
    body: "Reserve your ride in advance so you can relax on the day of your trip.",
    icon: "📅",
    href: "/ride/book",
  },
  {
    title: "Rental Cars",
    body: "Your perfect rental car is a few clicks away. Learn more about Uber Rent.",
    icon: "🔑",
    href: "/ride/search?for=dropoff",
  },
] as const;

export function UberExploreSection() {
  return (
    <section className="bg-neutral-50 py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 md:text-3xl">
          Explore what you can do with Uber
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
          {cards.map((c) => (
            <article
              key={c.title}
              className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-neutral-950">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">{c.body}</p>
                </div>
                <span className="text-4xl" aria-hidden>
                  {c.icon}
                </span>
              </div>
              <Link
                href={c.href}
                className={cn(
                  buttonVariants({ variant: "secondary", size: "sm" }),
                  "mt-6 w-fit rounded-full border border-neutral-200 bg-neutral-100 text-neutral-900 hover:bg-neutral-200/80",
                )}
              >
                Details
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
