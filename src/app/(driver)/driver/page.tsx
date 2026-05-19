import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

export default function DriverHomePage() {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base font-medium">Go online</CardTitle>
          <Switch defaultChecked aria-label="Online" />
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Socket.io channel + availability states hook in here when backend exists.
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Next ride</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-3">
          <div>
            <div className="font-medium">No incoming requests</div>
            <div className="text-xs text-muted-foreground">Realtime subscription idle (mock)</div>
          </div>
          <Badge variant="secondary">Idle</Badge>
        </CardContent>
      </Card>
      <Button className="w-full rounded-2xl" variant="secondary" type="button">
        Open navigation mode (mock)
      </Button>
    </div>
  );
}
