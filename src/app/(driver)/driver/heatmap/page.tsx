import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DriverHeatmapPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Demand heatmap</CardTitle>
      </CardHeader>
      <CardContent className="h-48 rounded-xl bg-muted text-sm text-muted-foreground">
        Map layer placeholder — reuse `features/map` provider when wiring data.
      </CardContent>
    </Card>
  );
}
