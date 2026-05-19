import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DriverEarningsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Earnings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Today</span>
          <span className="font-semibold">$128.40</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Week</span>
          <span className="font-semibold">$902.10</span>
        </div>
        <p className="pt-2 text-xs text-muted-foreground">TanStack Query infinite history + charts later.</p>
      </CardContent>
    </Card>
  );
}
