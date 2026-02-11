import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { mockMeetings, Meeting } from "@/lib/mock-data";

type Status = "loading" | "success" | "error" | "login_required";

type StoredAttendance = {
  meetingId: string;
  email: string;
  timestamp: string;
};

const ATTENDANCE_STORAGE_KEY = "attendqr_link_attendance";

function loadAttendance(): StoredAttendance[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ATTENDANCE_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as StoredAttendance[];
  } catch {
    return [];
  }
}

function saveAttendance(list: StoredAttendance[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ATTENDANCE_STORAGE_KEY, JSON.stringify(list));
}

function resolveTokenToMeeting(token: string, fallbackEmail: string | null): {
  meeting: Meeting | null;
  attendeeEmail: string | null;
} {
  if (!token.startsWith("tk_")) return { meeting: null, attendeeEmail: fallbackEmail };

  const raw = token.slice(3);

  // Personal QR generated from member scanner: tk_<meetingId>_<email>
  const personalMatch = /^m[0-9]+_/.test(raw);
  if (personalMatch) {
    const [meetingId, ...emailParts] = raw.split("_");
    const emailFromToken = emailParts.join("_") || fallbackEmail;
    const meeting = mockMeetings.find((m) => m.id === meetingId) ?? null;
    return { meeting, attendeeEmail: emailFromToken };
  }

  // Generic meeting QR (from PR display): match by qr_token
  const meetingByToken = mockMeetings.find((m) => m.qr_token === token) ?? null;
  return { meeting: meetingByToken, attendeeEmail: fallbackEmail };
}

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

    const email = user.email.toLowerCase();
    const { meeting, attendeeEmail } = resolveTokenToMeeting(token, email);

    if (!meeting) {
      setStatus("error");
      setErrorMessage("This attendance link is not associated with any meeting.");
      return;
    }

    const finalEmail = (attendeeEmail || email).toLowerCase();

    const existing = loadAttendance();
    const alreadyMarked = existing.some(
      (a) => a.meetingId === meeting.id && a.email.toLowerCase() === finalEmail,
    );

    const now = new Date();
    const meetingEnd = new Date(meeting.end_time);
    const isExpired = now.getTime() > meetingEnd.getTime();

    const timer = setTimeout(() => {
      if (isExpired) {
        setStatus("error");
        setErrorMessage("This attendance link has expired for this meeting.");
        return;
      }

      if (alreadyMarked) {
        setStatus("error");
        setErrorMessage("Attendance has already been marked for this meeting with this account.");
        return;
      }

      const updated: StoredAttendance[] = [
        ...existing,
        {
          meetingId: meeting.id,
          email: finalEmail,
          timestamp: now.toISOString(),
        },
      ];
      saveAttendance(updated);

      setMeetingInfo({
        title: meeting.title,
        time: now.toLocaleString(),
        location: meeting.location_name,
      });
      setStatus("success");
    }, 900);

    return () => clearTimeout(timer);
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
