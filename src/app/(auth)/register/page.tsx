import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function RegisterPage() {
  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur">
      <CardHeader>
        <CardTitle>Create account</CardTitle>
        <CardDescription>UI shell — wire to your auth API later.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Link
          href="/verify-otp"
          className={cn(buttonVariants(), "flex w-full rounded-2xl justify-center")}
        >
          Continue with phone (mock)
        </Link>
        <Link
          href="/login"
          className={cn(
            buttonVariants({ variant: "secondary" }),
            "flex w-full rounded-2xl justify-center",
          )}
        >
          Back to sign in
        </Link>
      </CardContent>
    </Card>
  );
}
