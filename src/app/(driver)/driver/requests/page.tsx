import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function DriverRequestsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Incoming requests</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <p className="text-sm text-muted-foreground">Accept / reject flows + optimistic updates.</p>
      </CardContent>
    </Card>
  );
}
