import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Camera, CheckCircle2, Clock, MapPin, UserCheck, XCircle } from "lucide-react";
import { format } from "date-fns";
import { mockMeetings, mockMembers, Meeting, Member } from "@/lib/mock-data";

type ScanState = "idle" | "scanning" | "success" | "error";

export default function StudentScanner() {
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);
  const [lastStudent, setLastStudent] = useState<Member | null>(null);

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

  const startScanning = () => {
    if (!selectedMeeting) {
      toast({
        title: "Select a meeting first",
        description: "Choose a meeting for which you want to scan student QR codes.",
        variant: "destructive",
      });
      return;
    }

    setScanState("scanning");
    setTimeout(() => {
      const membersOnly = mockMembers.filter((m) => m.role === "member");
      const randomStudent =
        membersOnly[Math.floor(Math.random() * membersOnly.length)] ?? membersOnly[0] ?? null;

      const success = !!randomStudent && Math.random() > 0.1;

      if (success && randomStudent) {
        setScanState("success");
        setLastStudent(randomStudent);
        toast({
          title: "Attendance marked",
          description: `${randomStudent.full_name} marked present for "${selectedMeeting.title}".`,
        });
      } else {
        setScanState("error");
        toast({
          title: "Scan failed",
          description: "Student QR invalid, expired, or already marked for this meeting.",
          variant: "destructive",
        });
      }
    }, 2000);
  };

  const reset = () => {
    setScanState("idle");
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 p-6 animate-fade-in">
      <div>
        <h1 className="mb-2 text-2xl font-bold">Scan Student QR</h1>
        <p className="text-sm text-muted-foreground">
          Select the meeting and scan each student&apos;s QR code to mark their attendance.
        </p>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Select Meeting</h2>
          {selectedMeeting && (
            <Badge variant="outline">Selected: {selectedMeeting.title}</Badge>
          )}
        </div>

        {activeMeetings.length === 0 && (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No active meetings available to scan attendance.
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activeMeetings.map((m) => {
            const isSelected = m.id === selectedMeetingId;
            return (
              <Card
                key={m.id}
                className={`cursor-pointer transition-all ${
                  isSelected ? "border-primary shadow-md" : "hover:border-primary/40"
                }`}
                onClick={() => setSelectedMeetingId(m.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="line-clamp-2 text-sm font-semibold">{m.title}</CardTitle>
                    <Badge variant={m.type === "online" ? "secondary" : "outline"} className="text-[10px] uppercase">
                      {m.type}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>
                      {format(new Date(m.start_time), "MMM d, yyyy h:mm a")} –{" "}
                      {format(new Date(m.end_time), "h:mm a")}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    <span>{m.location_name}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-primary">
                    {isSelected ? "Selected for student scanning" : "Tap to select this meeting"}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-md flex-col items-center">
        <p className="mb-4 text-sm font-medium text-muted-foreground">
          {selectedMeeting
            ? `Scanning students for: ${selectedMeeting.title}`
            : "Select a meeting above to enable student scanning."}
        </p>

        {scanState === "idle" && (
          <Card className="w-full">
            <CardContent className="flex flex-col items-center gap-6 py-12">
              <div className="flex h-32 w-32 items-center justify-center rounded-2xl border-2 border-dashed border-muted-foreground/30">
                <UserCheck className="h-12 w-12 text-muted-foreground/50" />
              </div>
              <Button size="lg" onClick={startScanning} className="gap-2" disabled={!selectedMeeting}>
                <Camera className="h-5 w-5" />
                {selectedMeeting ? "Start Student Scanner" : "Select a meeting to start"}
              </Button>
              <p className="text-xs text-muted-foreground">Scan each student&apos;s QR one by one.</p>
            </CardContent>
          </Card>
        )}

        {scanState === "scanning" && (
          <Card className="w-full">
            <CardContent className="flex flex-col items-center gap-6 py-12">
              <div className="relative flex h-48 w-48 items-center justify-center rounded-2xl bg-muted">
                <div className="absolute inset-0 animate-pulse rounded-2xl border-2 border-primary/50" />
                <Camera className="h-16 w-16 text-primary/50" />
              </div>
              <p className="text-sm text-muted-foreground">Scanning student QR...</p>
              <Button variant="outline" onClick={reset}>
                Cancel
              </Button>
            </CardContent>
          </Card>
        )}

        {scanState === "success" && lastStudent && selectedMeeting && (
          <Card className="w-full border-green-500/30">
            <CardContent className="flex flex-col items-center gap-4 py-8">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
              <h2 className="text-xl font-bold">Student Marked Present</h2>
              <div className="w-full space-y-2 rounded-lg bg-muted p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Student</span>
                  <span className="font-medium">{lastStudent.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Meeting</span>
                  <span className="font-medium">{selectedMeeting.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium">{lastStudent.email}</span>
                </div>
              </div>
              <Button onClick={reset} className="mt-2 w-full">
                Scan Next Student
              </Button>
            </CardContent>
          </Card>
        )}

        {scanState === "error" && (
          <Card className="w-full border-destructive/30">
            <CardContent className="flex flex-col items-center gap-4 py-8">
              <XCircle className="h-16 w-16 text-destructive" />
              <h2 className="text-xl font-bold">Scan Failed</h2>
              <p className="text-center text-sm text-muted-foreground">
                The student QR may be invalid, expired, or attendance is already recorded for this meeting.
              </p>
              <Button onClick={reset} className="mt-2 w-full">
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}

