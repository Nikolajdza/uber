import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function SplashPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Portfolio</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">Uber-grade experience</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Passenger, driver, and admin surfaces — frontend-only, API-ready.
        </p>
      </div>
      <div className="flex w-full max-w-xs flex-col gap-3">
        <Link
          href="/login"
          className={cn(buttonVariants({ size: "lg" }), "rounded-2xl justify-center")}
        >
          Continue
        </Link>
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "secondary", size: "lg" }),
            "rounded-2xl justify-center",
          )}
        >
          Skip to map
        </Link>
      </div>
    </div>
  );
}
