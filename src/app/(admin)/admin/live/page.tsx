import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminLivePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Live rides</CardTitle>
      </CardHeader>
      <CardContent className="h-[420px] rounded-xl bg-muted text-sm text-muted-foreground">
        Full-bleed map + websocket-fed markers — reuse passenger map engine.
      </CardContent>
    </Card>
  );
}
