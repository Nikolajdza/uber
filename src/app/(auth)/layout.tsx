import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background px-4 py-6">
      <header className="mb-6 flex items-center justify-between text-sm text-muted-foreground">
        <Link href="/portals" className="hover:text-foreground">
          Apps
        </Link>
        <Link href="/" className="hover:text-foreground">
          Passenger
        </Link>
      </header>
      {children}
    </div>
  );
}
