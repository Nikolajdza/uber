import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AdminReportsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Reports</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button variant="secondary" type="button">
          Export CSV (mock)
        </Button>
        <Button variant="outline" type="button">
          Safety incidents
        </Button>
      </CardContent>
    </Card>
  );
}
