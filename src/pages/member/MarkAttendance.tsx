import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2, QrCode } from "lucide-react";

type Status = "loading" | "success" | "error" | "login_required";

export default function MarkAttendance() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const { user } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status>("loading");
  const [meetingInfo, setMeetingInfo] = useState({ title: "", time: "", location: "" });

  useEffect(() => {
    if (!user) {
      setStatus("login_required");
      return;
    }
    if (!token) {
      setStatus("error");
      return;
    }
    // Mock: simulate validation
    const timer = setTimeout(() => {
      if (token.startsWith("tk_")) {
        setStatus("success");
        setMeetingInfo({ title: "Weekly Team Standup", time: new Date().toLocaleString(), location: "Conference Room A" });
      } else {
        setStatus("error");
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [token, user]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6">
      <div className="mb-6 flex items-center gap-2">
        <QrCode className="h-6 w-6 text-primary" />
        <span className="text-lg font-semibold">AttendQR</span>
      </div>

      {status === "loading" && (
        <Card className="w-full max-w-sm">
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-muted-foreground">Validating attendance...</p>
          </CardContent>
        </Card>
      )}

      {status === "login_required" && (
        <Card className="w-full max-w-sm">
          <CardContent className="flex flex-col items-center gap-4 py-8">
            <p className="text-muted-foreground">Please log in to mark attendance</p>
            <Button onClick={() => navigate(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`)}>
              Go to Login
            </Button>
          </CardContent>
        </Card>
      )}

      {status === "success" && (
        <Card className="w-full max-w-sm border-green-500/30 animate-fade-in">
          <CardContent className="flex flex-col items-center gap-4 py-8">
            <CheckCircle2 className="h-16 w-16 text-green-500" />
            <h2 className="text-xl font-bold">Attendance Marked!</h2>
            <div className="w-full space-y-2 rounded-lg bg-muted p-4 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Meeting</span><span className="font-medium">{meetingInfo.title}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Time</span><span className="font-medium">{meetingInfo.time}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Location</span><span className="font-medium">{meetingInfo.location}</span></div>
            </div>
          </CardContent>
        </Card>
      )}

      {status === "error" && (
        <Card className="w-full max-w-sm border-destructive/30 animate-fade-in">
          <CardContent className="flex flex-col items-center gap-4 py-8">
            <XCircle className="h-16 w-16 text-destructive" />
            <h2 className="text-xl font-bold">Invalid or Expired</h2>
            <p className="text-center text-sm text-muted-foreground">This QR code is invalid, expired, or attendance has already been marked.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
