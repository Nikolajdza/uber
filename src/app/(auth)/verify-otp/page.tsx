import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function VerifyOtpPage() {
  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur">
      <CardHeader>
        <CardTitle>Verify OTP</CardTitle>
        <CardDescription>Enter the 6-digit code (any value works in mock).</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="otp">Code</Label>
          <Input id="otp" inputMode="numeric" maxLength={6} placeholder="000000" />
        </div>
        <Link
          href="/complete-profile"
          className={cn(buttonVariants(), "flex w-full rounded-2xl justify-center")}
        >
          Verify
        </Link>
      </CardContent>
    </Card>
  );
}
