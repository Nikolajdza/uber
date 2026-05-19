import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminAnalyticsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Analytics</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 md:grid-cols-2">
        <div className="h-40 rounded-xl bg-muted" />
        <div className="h-40 rounded-xl bg-muted" />
        <p className="text-sm text-muted-foreground md:col-span-2">
          Revenue charts + cohort funnels — drop in Tremor/Recharts when ready.
        </p>
      </CardContent>
    </Card>
  );
}
