import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, RefreshCw, Users, Clock, Link as LinkIcon } from "lucide-react";
import { format } from "date-fns";
import type { Meeting } from "@/lib/mock-data";
import { api } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

export default function QRDisplay() {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [attendanceCount, setAttendanceCount] = useState(0);
  const [qrToken, setQrToken] = useState("");
  const [remaining, setRemaining] = useState(30);

  useEffect(() => {
    const load = async () => {
      if (!meetingId) return;
      try {
        const [m, report] = await Promise.all([
          api.get(`/meetings/${meetingId}`),
          api.get(`/reports/meeting/${meetingId}`),
        ]);
        setMeeting(m as Meeting);
        setQrToken((m as Meeting).qr_token);
        setAttendanceCount((report.totalAttended as number) ?? 0);
      } catch (err: any) {
        toast({ title: "Failed to load meeting", description: err.message, variant: "destructive" });
      }
    };
    load();
  }, [meetingId]);

  const refreshQR = async () => {
    if (!meetingId) return;
    try {
      const data = await api.post(`/meetings/${meetingId}/refresh-token`);
      setQrToken(data.qr_token as string);
      setRemaining(30);
    } catch (err: any) {
      toast({ title: "Failed to refresh QR", description: err.message, variant: "destructive" });
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          // rotate token every 30s
          setQrToken(`tk_${crypto.randomUUID().slice(0, 12)}`);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!meeting) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Meeting not found</p>
      </div>
    );
  }

  const attendanceUrl = `${window.location.origin}/mark-attendance?token=${qrToken}`;
  // Using a QR code API for display (mock — in production use a QR library)
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(attendanceUrl)}`;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6">
      <div className="absolute left-4 top-4">
        <Button variant="ghost" onClick={() => navigate("/pr/meetings")}>
          <ArrowLeft className="mr-2 h-4 w-4" />Back
        </Button>
      </div>

      <div className="flex flex-col items-center gap-6 animate-fade-in">
        <div className="text-center">
          <h1 className="text-3xl font-bold">{meeting.title}</h1>
          <div className="mt-2 flex items-center justify-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {format(new Date(meeting.start_time), "h:mm a")} — {format(new Date(meeting.end_time), "h:mm a")}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border-4 border-primary/20 bg-card p-6 shadow-lg">
          <img src={qrImageUrl} alt="QR Code" className="h-72 w-72 sm:h-96 sm:w-96" />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 rounded-full bg-primary/10 px-5 py-2">
            <Users className="h-5 w-5 text-primary" />
            <span className="text-lg font-bold">{attendanceCount}</span>
            <span className="text-sm text-muted-foreground">attended</span>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-xs">
            <RefreshCw className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">
              Auto-refresh in{" "}
              <span className="font-semibold text-foreground">
                {remaining.toString().padStart(2, "0")}s
              </span>
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={refreshQR}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh now
          </Button>
        </div>

        <div className="mt-4 flex flex-col items-center gap-2 text-xs text-muted-foreground">
          <p className="max-w-sm text-center">
            Members can scan this QR code or visit the attendance link to mark their attendance.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-3 text-[11px]"
              onClick={async () => {
                await navigator.clipboard.writeText(attendanceUrl);
                toast({
                  title: "Attendance link copied",
                  description: "Paste this link into the Meet chat for members.",
                });
              }}
            >
              <LinkIcon className="mr-1 h-3 w-3" />
              Copy Attendance Link
            </Button>
            {meeting.type === "online" && meeting.meet_link && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 px-3 text-[11px]"
                  onClick={async () => {
                    await navigator.clipboard.writeText(meeting.meet_link || "");
                    toast({
                      title: "Meet link copied",
                      description: "Google Meet link copied to clipboard.",
                    });
                  }}
                >
                  <LinkIcon className="mr-1 h-3 w-3" />
                  Copy Google Meet Link
                </Button>
                <Button
                  size="sm"
                  variant="default"
                  className="h-8 px-3 text-[11px] bg-primary text-primary-foreground hover:bg-primary/90"
                  asChild
                >
                  <a href={meeting.meet_link || "#"} target="_blank" rel="noopener noreferrer">
                    <LinkIcon className="mr-1 h-3 w-3" />
                    Join Google Meet
                  </a>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
