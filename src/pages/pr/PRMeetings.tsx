import { useNavigate } from "react-router-dom";
import { mockMeetings } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/contexts/AuthContext";
import { QrCode, LogOut, Video, MapPin, Clock } from "lucide-react";
import { format } from "date-fns";

export default function PRMeetings() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const activeMeetings = mockMeetings.filter(
    (m) => m.is_active && new Date(m.end_time).getTime() > Date.now()
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <QrCode className="h-5 w-5 text-primary" />
          <span className="font-semibold">AttendQR — PR View</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{user?.full_name}</span>
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={() => { logout(); navigate("/login"); }}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl p-6 animate-fade-in">
        <h1 className="mb-2 text-2xl font-bold">Select a Meeting</h1>
        <p className="mb-6 text-muted-foreground">Choose a meeting to display its QR code</p>

        {activeMeetings.length === 0 && (
          <Card><CardContent className="py-12 text-center text-muted-foreground">No active meetings available</CardContent></Card>
        )}

        <div className="space-y-3">
          {activeMeetings.map((m) => (
            <Card key={m.id} className="cursor-pointer transition-colors hover:bg-accent/50" onClick={() => navigate(`/pr/display/${m.id}`)}>
              <CardContent className="flex items-center justify-between py-4">
                <div className="space-y-1">
                  <p className="font-medium">{m.title}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      {m.type === "online" ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                      {m.location_name}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {format(new Date(m.start_time), "h:mm a")} — {format(new Date(m.end_time), "h:mm a")}
                    </span>
                  </div>
                </div>
                <Badge>Display QR</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
