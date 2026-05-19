import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminUsersPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Users</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        Advanced table, CSV export, and row actions — wire to `/api/v1/admin/users` later.
      </CardContent>
    </Card>
  );
}
