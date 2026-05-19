import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

export default function AdminSurgePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Surge controls</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Downtown multiplier (mock)</Label>
          <Slider defaultValue={[1.2]} max={3} min={1} step={0.05} className="mt-3" />
        </div>
        <p className="text-xs text-muted-foreground">Optimistic UI + rollback when API fails.</p>
      </CardContent>
    </Card>
  );
}
