"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Globe } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type NavItem =
  | { label: string; href: string }
  | { label: string; href: string; external: true };

const nav: NavItem[] = [
  { href: "/ride/book", label: "Ride" },
  { href: "/driver", label: "Earn" },
  { href: "/work", label: "Business" },
  { href: "https://www.ubereats.com", label: "Uber Eats", external: true },
];

export function UberSiteHeader() {
  const router = useRouter();
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black text-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 md:h-16 md:px-6">
        <Link href="/" className="text-xl font-semibold tracking-tight">
          Uber
        </Link>
        <nav className="hidden flex-1 items-center gap-5 text-sm font-medium md:flex">
          {nav.map((item) =>
            "external" in item ? (
              <a
                key={item.label}
                href={item.href}
                className="opacity-90 transition hover:opacity-100"
                target="_blank"
                rel="noreferrer"
              >
                {item.label}
              </a>
            ) : (
              <Link key={item.label} href={item.href} className="opacity-90 transition hover:opacity-100">
                {item.label}
              </Link>
            ),
          )}
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex items-center gap-1 opacity-90 outline-none transition hover:opacity-100">
              About
              <ChevronDown className="size-3.5 opacity-70" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-48">
              <DropdownMenuItem onClick={() => router.push("/legal")}>Legal</DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/help")}>Help center</DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/portals")}>Engineering portals</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm md:gap-5">
          <button
            type="button"
            className="hidden items-center gap-1.5 opacity-90 hover:opacity-100 md:inline-flex"
          >
            <Globe className="size-4" aria-hidden />
            <span>EN</span>
          </button>
          <Link href="/help" className="hidden opacity-90 hover:opacity-100 md:inline">
            Help
          </Link>
          <Link href="/login" className="opacity-90 hover:opacity-100">
            Log in
          </Link>
          <Link
            href="/register"
            className={cn(
              buttonVariants({ variant: "secondary", size: "sm" }),
              "rounded-full bg-white px-4 text-black hover:bg-white/90",
            )}
          >
            Sign up
          </Link>
        </div>
      </div>
    </header>
  );
}
