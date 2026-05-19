import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const rows = [
  { id: "t1", rider: "Alex", driver: "Jordan", status: "completed", fare: "$18.40" },
  { id: "t2", rider: "Sam", driver: "Casey", status: "active", fare: "$9.10" },
  { id: "t3", rider: "Riley", driver: "—", status: "canceled", fare: "$0.00" },
];

export default function AdminTripsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Trips</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Rider</TableHead>
              <TableHead>Driver</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Fare</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono text-xs">{r.id}</TableCell>
                <TableCell>{r.rider}</TableCell>
                <TableCell>{r.driver}</TableCell>
                <TableCell>
                  <Badge variant={r.status === "active" ? "default" : "secondary"}>{r.status}</Badge>
                </TableCell>
                <TableCell className="text-right">{r.fare}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
