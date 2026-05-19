import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminOverviewPage() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Metric title="Active trips" value="12" hint="Realtime monitor" />
      <Metric title="GMV (24h)" value="$48.2k" hint="Stripe mock later" />
      <Metric title="Online drivers" value="214" hint="Socket.io presence" />
    </div>
  );
}

function Metric({ title, value, hint }: { title: string; value: string; hint: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-semibold tracking-tight">{value}</div>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}
