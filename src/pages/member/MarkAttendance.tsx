import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

type Status = "loading" | "success" | "error" | "login_required";

export default function MarkAttendance() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const { user } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status>("loading");
  const [meetingInfo, setMeetingInfo] = useState({ title: "", time: "", location: "" });
  const [errorMessage, setErrorMessage] = useState(
    "This QR code is invalid, expired, or attendance has already been marked.",
  );

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setErrorMessage("Missing attendance token in the URL.");
      return;
    }

    if (!user) {
      setStatus("login_required");
      return;
    }

    const run = async () => {
      try {
        let latitude: number | null = null;
        let longitude: number | null = null;

        if ("geolocation" in navigator) {
          try {
            const position = await new Promise<GeolocationPosition>((resolve, reject) => {
              navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 8000,
                maximumAge: 0,
              });
            });
            latitude = position.coords.latitude;
            longitude = position.coords.longitude;
          } catch {
            // If location fails or permission denied, we still allow attendance without coordinates
          }
        }

        const res = await api.post("/attendance/mark-from-token", {
          token,
          latitude,
          longitude,
        });
        const meeting = res.meeting as { title: string; location_name: string };
        const now = new Date();
        setMeetingInfo({
          title: meeting?.title ?? "Meeting",
          time: now.toLocaleString(),
          location: meeting?.location_name ?? "",
        });
        setStatus("success");
      } catch (err: any) {
        setStatus("error");
        setErrorMessage(err.message || "This QR code is invalid, expired, or attendance has already been marked.");
      }
    };
    run();
  }, [token, user]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6">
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
            <p className="text-center text-sm text-muted-foreground">{errorMessage}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
