import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export default function CompleteProfilePage() {
  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur">
      <CardHeader>
        <CardTitle>Complete profile</CardTitle>
        <CardDescription>Add your name — Cloudinary upload hooks in later.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" placeholder="Alex Rider" />
        </div>
        <Link href="/" className={cn(buttonVariants(), "flex w-full rounded-2xl justify-center")}>
          Finish & go to map
        </Link>
      </CardContent>
    </Card>
  );
}
