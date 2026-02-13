import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Meeting } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Link as LinkIcon } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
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
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function PRMeetings() {
  const navigate = useNavigate();
  const [activeMeetings, setActiveMeetings] = useState<Meeting[]>([]);

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackMeetingId, setFeedbackMeetingId] = useState<string | null>(null);
  const [feedbackForm, setFeedbackForm] = useState({ rating: "", comments: "" });

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.get("/meetings/active");
        setActiveMeetings(data as Meeting[]);
      } catch (err: any) {
        toast({ title: "Failed to load meetings", description: err.message, variant: "destructive" });
      }
    };
    load();
  }, []);

  const feedbackMeeting = activeMeetings.find((m) => m.id === feedbackMeetingId) ?? null;
  const todayLabel = format(new Date(), "yyyy-MM-dd");

  return (
    <div className="mx-auto max-w-4xl p-6 animate-fade-in">
      <h1 className="mb-2 text-2xl font-bold">Select a Meeting</h1>
          <p className="mb-6 text-muted-foreground">
            Choose a meeting to display its QR code, share the Google Meet link, and record session feedback.
          </p>

      {activeMeetings.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No active meetings available
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {activeMeetings.map((m) => {
          const isOffline = m.type === "offline";
          const attendanceUrl = `${window.location.origin}/mark-attendance?token=${m.qr_token}`;
          return (
            <Card
              key={m.id}
              className={`relative overflow-hidden rounded-2xl border-0 text-white shadow-md transition-transform hover:-translate-y-0.5 ${
                isOffline
                  ? "bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500"
                  : "bg-gradient-to-br from-slate-600 via-slate-700 to-slate-900"
              }`}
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
                  className="mt-1 w-full justify-center rounded-lg bg-gradient-to-r from-amber-300 to-amber-500 text-xs font-semibold text-black shadow"
                  variant="secondary"
                  onClick={() => navigate(`/pr/display/${m.id}`)}
                >
                  Display QR Code for {todayLabel}
                </Button>
                <div className="mt-2 grid gap-2 text-[11px]">
                  {!isOffline && m.meet_link && (
                    <Button
                      type="button"
                      variant="secondary"
                      className="w-full justify-center rounded-lg bg-white/90 text-slate-900 hover:bg-white"
                      size="sm"
                      onClick={async () => {
                        await navigator.clipboard.writeText(m.meet_link || "");
                        toast({ title: "Meet link copied", description: "Google Meet link copied to clipboard." });
                      }}
                    >
                      <LinkIcon className="mr-1 h-3 w-3" />
                      Copy Google Meet Link
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full justify-center rounded-lg bg-white/80 text-slate-900 hover:bg-white"
                    size="sm"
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
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full justify-center rounded-lg bg-white text-primary hover:bg-slate-50"
                    size="sm"
                    onClick={() => {
                      setFeedbackMeetingId(m.id);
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

      <Dialog
        open={feedbackOpen}
        onOpenChange={(open) => {
          setFeedbackOpen(open);
          if (!open) setFeedbackMeetingId(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Session Feedback</DialogTitle>
            <DialogDescription>
              Capture feedback for the selected meeting to improve future sessions.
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
                placeholder="Notes about attendance, engagement, or logistics..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              onClick={async () => {
                if (!feedbackForm.rating.trim()) {
                  toast({
                    title: "Rating required",
                    description: "Please add a rating between 1 and 5.",
                    variant: "destructive",
                  });
                  return;
                }
                try {
                  if (!feedbackMeetingId) {
                    throw new Error("No meeting selected");
                  }
                  await api.post("/feedback", {
                    meetingId: feedbackMeetingId,
                    rating: Number(feedbackForm.rating),
                    comments: feedbackForm.comments,
                  });
                  toast({ title: "Feedback recorded", description: "Session feedback saved." });
                  setFeedbackOpen(false);
                  setFeedbackMeetingId(null);
                } catch (err: any) {
                  toast({ title: "Failed to save feedback", description: err.message, variant: "destructive" });
                }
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
