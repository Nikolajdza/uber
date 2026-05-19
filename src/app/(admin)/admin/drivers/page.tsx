import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminDriversPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Drivers</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Compliance docs, vehicle inspection, ratings distribution — placeholder.
      </CardContent>
    </Card>
  );
}
