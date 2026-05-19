import Link from "next/link";

const rows: { href: string; title: string; hint?: string }[] = [
  { href: "/wallet", title: "Wallet", hint: "Free mock balance" },
  { href: "/activity", title: "Activity" },
  { href: "/work", title: "Uber for Business" },
  { href: "/payment", title: "Payment" },
  { href: "/messages", title: "Messages", hint: "Coming soon" },
  { href: "/uber-one", title: "Uber One" },
  { href: "/settings", title: "Settings" },
  { href: "/help", title: "Help" },
  { href: "/promos", title: "Promotions" },
  { href: "/refer", title: "Refer friends" },
  { href: "/legal", title: "Legal" },
];

export function MenuList() {
  return (
    <ul className="divide-y divide-white/10">
      {rows.map((r) => (
        <li key={r.href}>
          <Link
            href={r.href}
            className="flex items-center justify-between py-4 text-[15px] font-medium text-white"
          >
            <span>{r.title}</span>
            {r.hint ? (
              <span className="text-xs font-normal text-zinc-400">{r.hint}</span>
            ) : (
              <span className="text-zinc-500">›</span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
