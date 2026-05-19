import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DriverHistoryPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Ride history</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Virtualized list + filters — same query layer as passenger Activity.
      </CardContent>
    </Card>
  );
}
