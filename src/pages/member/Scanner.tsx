import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Camera, CheckCircle2, Clock, MapPin, XCircle } from "lucide-react";
import { format } from "date-fns";
import { mockMeetings, Meeting } from "@/lib/mock-data";
import { useAuth } from "@/contexts/AuthContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

type ScanState = "idle" | "scanning" | "success" | "error";

export default function Scanner() {
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [result, setResult] = useState<{ meetingTitle: string; time: string; location: string } | null>(null);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
  const [qrMeeting, setQrMeeting] = useState<Meeting | null>(null);
  const [feedbackMeeting, setFeedbackMeeting] = useState<Meeting | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState({ rating: "", comments: "" });
  const [scannerOpen, setScannerOpen] = useState(false);
  const { user } = useAuth();

  const activeMeetings = useMemo(
    () =>
      mockMeetings.filter(
        (m) => m.is_active && new Date(m.end_time).getTime() > Date.now(),
      ),
    [],
  );

  const selectedMeeting: Meeting | undefined = useMemo(
    () => activeMeetings.find((m) => m.id === (selectedMeetingId ?? "")),
    [activeMeetings, selectedMeetingId],
  );

  const startScanning = (meetingOverride?: Meeting) => {
    const meetingToUse = meetingOverride ?? selectedMeeting;
    if (!meetingToUse) {
      toast({
        title: "Select a meeting first",
        description: "Choose a meeting for which you want to mark attendance.",
        variant: "destructive",
      });
      return;
    }

    setSelectedMeetingId(meetingToUse.id);
    setScanState("scanning");
    setTimeout(() => {
      const success = Math.random() > 0.2;
      if (success && meetingToUse) {
        setScanState("success");
        setResult({
          meetingTitle: meetingToUse.title,
          time: new Date().toLocaleString(),
          location: meetingToUse.location_name,
        });
        toast({
          title: "Attendance marked!",
          description: `You have been checked in for "${meetingToUse.title}".`,
        });
      } else {
        setScanState("error");
        toast({
          title: "Scan failed",
          description: "QR code expired or attendance already marked.",
          variant: "destructive",
        });
      }
    }, 2000);
  };

  const reset = () => {
    setScanState("idle");
    setResult(null);
  };

  const todayLabel = format(new Date(), "yyyy-MM-dd");

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 p-6 animate-fade-in">
      <div>
        <h1 className="mb-2 text-2xl font-bold">Scan QR Code</h1>
        <p className="text-sm text-muted-foreground">
          First select the meeting, then scan its QR code to mark your attendance.
        </p>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Select Meeting</h2>
          {selectedMeeting && <Badge variant="outline">Selected: {selectedMeeting.title}</Badge>}
        </div>

        {activeMeetings.length === 0 && (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No active meetings available to mark attendance.
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activeMeetings.map((m) => {
            const isSelected = m.id === selectedMeetingId;
            const isOffline = m.type === "offline";
            return (
              <Card
                key={m.id}
                className={`relative cursor-pointer overflow-hidden rounded-2xl border-0 text-white shadow-md transition-transform hover:-translate-y-0.5 ${
                  isOffline
                    ? "bg-gradient-to-br from-fuchsia-500 via-purple-500 to-pink-500"
                    : "bg-gradient-to-br from-slate-600 via-slate-700 to-slate-900"
                } ${isSelected ? "ring-2 ring-offset-2 ring-offset-background ring-primary" : ""}`}
                onClick={() => setSelectedMeetingId(m.id)}
              >
                <div className="absolute right-4 top-4 rounded-full bg-black/30 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide">
                  {isOffline ? "Offline" : "Online"}
                </div>
                <CardHeader className="pb-3">
                  <p className="text-xs font-medium opacity-80">Class:</p>
                  <CardTitle className="line-clamp-2 text-base font-semibold leading-snug">
                    {m.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs text-white/90">
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-white/10 px-3 py-1 text-[11px] font-medium">
                      <span className="opacity-80">Starts:</span>&nbsp;
                      {format(new Date(m.start_time), "MMM d, yyyy")}
                    </Badge>
                    <Badge className="bg-white/10 px-3 py-1 text-[11px] font-medium">
                      <span className="opacity-80">Ends:</span>&nbsp;
                      {format(new Date(m.end_time), "MMM d, yyyy")}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-white/10 px-3 py-1 text-[11px] font-medium">
                      <Clock className="mr-1 inline h-3 w-3" />
                      <span className="opacity-80">Timings:</span>&nbsp;
                      {format(new Date(m.start_time), "hh:mm a")} –{" "}
                      {format(new Date(m.end_time), "hh:mm a")}
                    </Badge>
                  </div>
                  <Button
                    size="sm"
                    className="mt-1 w-full justify-center rounded-lg bg-gradient-to-r from-emerald-400 to-green-500 text-xs font-semibold text-black shadow"
                    variant="secondary"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedMeetingId(m.id);
                      setScanState("idle");
                      setResult(null);
                      setScannerOpen(true);
                    }}
                  >
                    Mark Attendance for {todayLabel}
                  </Button>
                  <div className="mt-2 grid gap-2 text-[11px]">
                    <Button
                      type="button"
                      variant="secondary"
                      className="w-full justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
                      size="sm"
                      disabled={!user}
                      onClick={(e) => {
                        e.stopPropagation();
                        setQrMeeting(m);
                      }}
                    >
                      Show My QR Code
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      className="w-full justify-center rounded-lg bg-white text-primary hover:bg-slate-50"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFeedbackMeeting(m);
                        setFeedbackForm({ rating: "", comments: "" });
                        setFeedbackOpen(true);
                      }}
                    >
                      Give Session Feedback
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Scanner dialog */}
      <Dialog
        open={scannerOpen}
        onOpenChange={(open) => {
          setScannerOpen(open);
          if (!open) {
            reset();
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Scan QR Code</DialogTitle>
            <DialogDescription>
              {selectedMeeting
                ? `Scanning for: ${selectedMeeting.title}`
                : "Select a meeting card to start scanning."}
            </DialogDescription>
          </DialogHeader>
          {scanState === "idle" && (
            <Card className="w-full border-none shadow-none">
              <CardContent className="flex flex-col items-center gap-6 py-6">
                <div className="flex h-32 w-32 items-center justify-center rounded-2xl border-2 border-dashed border-muted-foreground/30">
                  <Camera className="h-12 w-12 text-muted-foreground/50" />
                </div>
                <Button size="lg" onClick={() => startScanning()} className="gap-2" disabled={!selectedMeeting}>
                  <Camera className="h-5 w-5" />
                  {selectedMeeting ? "Start Scanner" : "Select a meeting to start"}
                </Button>
                <p className="text-xs text-muted-foreground">Camera access will be requested</p>
              </CardContent>
            </Card>
          )}

          {scanState === "scanning" && (
            <Card className="w-full border-none shadow-none">
              <CardContent className="flex flex-col items-center gap-6 py-6">
                <div className="relative flex h-48 w-48 items-center justify-center rounded-2xl bg-muted">
                  <div className="absolute inset-0 animate-pulse rounded-2xl border-2 border-primary/50" />
                  <Camera className="h-16 w-16 text-primary/50" />
                </div>
                <p className="text-sm text-muted-foreground">Scanning...</p>
                <Button variant="outline" onClick={reset}>
                  Cancel
                </Button>
              </CardContent>
            </Card>
          )}

          {scanState === "success" && result && (
            <Card className="w-full border-green-500/30">
              <CardContent className="flex flex-col items-center gap-4 py-6">
                <CheckCircle2 className="h-16 w-16 text-green-500" />
                <h2 className="text-xl font-bold">Attendance Marked!</h2>
                <div className="w-full space-y-2 rounded-lg bg-muted p-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Meeting</span>
                    <span className="font-medium">{result.meetingTitle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Time</span>
                    <span className="font-medium">{result.time}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Location</span>
                    <span className="font-medium">{result.location}</span>
                  </div>
                </div>
                <Button
                  onClick={() => {
                    reset();
                    startScanning();
                  }}
                  className="mt-2 w-full"
                >
                  Scan Another
                </Button>
              </CardContent>
            </Card>
          )}

          {scanState === "error" && (
            <Card className="w-full border-destructive/30">
              <CardContent className="flex flex-col items-center gap-4 py-6">
                <XCircle className="h-16 w-16 text-destructive" />
                <h2 className="text-xl font-bold">Scan Failed</h2>
                <p className="text-center text-sm text-muted-foreground">
                  The QR code may be expired, or you may have already marked attendance for this meeting.
                </p>
                <Button onClick={reset} className="mt-2 w-full">
                  Try Again
                </Button>
              </CardContent>
            </Card>
          )}
        </DialogContent>
      </Dialog>

      {/* QR dialog */}
      <Dialog open={!!qrMeeting} onOpenChange={(open) => !open && setQrMeeting(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>My QR Code</DialogTitle>
            <DialogDescription>
              Show this QR code to the PR team or scanner to mark your attendance for the selected meeting.
            </DialogDescription>
          </DialogHeader>
          {qrMeeting && (
            <div className="flex flex-col items-center gap-4 py-4">
              <p className="text-sm font-medium text-center">{qrMeeting.title}</p>
              <div className="rounded-xl border bg-muted p-3">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
                    `${window.location.origin}/mark-attendance?token=tk_${qrMeeting.id}_${user?.email ?? "guest"}`,
                  )}`}
                  alt="Attendance QR"
                  className="h-52 w-52"
                />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Session feedback dialog */}
      <Dialog
        open={feedbackOpen}
        onOpenChange={(open) => {
          setFeedbackOpen(open);
          if (!open) {
            setFeedbackMeeting(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Session Feedback</DialogTitle>
            <DialogDescription>
              Share your feedback for this session to help improve future meetings.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {feedbackMeeting && (
              <p className="text-sm font-medium">
                Meeting: <span className="font-semibold">{feedbackMeeting.title}</span>
              </p>
            )}
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Rating (1–5)</label>
              <Input
                type="number"
                min={1}
                max={5}
                value={feedbackForm.rating}
                onChange={(e) => setFeedbackForm((f) => ({ ...f, rating: e.target.value }))}
                placeholder="5"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Comments</label>
              <Textarea
                rows={4}
                value={feedbackForm.comments}
                onChange={(e) => setFeedbackForm((f) => ({ ...f, comments: e.target.value }))}
                placeholder="What went well? What can be improved?"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              onClick={() => {
                if (!feedbackForm.rating.trim()) {
                  toast({
                    title: "Rating required",
                    description: "Please add a rating between 1 and 5.",
                    variant: "destructive",
                  });
                  return;
                }
                toast({ title: "Feedback submitted", description: "Thank you for your feedback!" });
                setFeedbackOpen(false);
                setFeedbackMeeting(null);
              }}
            >
              Submit Feedback
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
