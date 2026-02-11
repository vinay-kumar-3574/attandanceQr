import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ThemeToggle";
import { toast } from "@/hooks/use-toast";
import { QrCode, LogOut, Camera, CheckCircle2, XCircle } from "lucide-react";

type ScanState = "idle" | "scanning" | "success" | "error";

export default function Scanner() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [result, setResult] = useState<{ meetingTitle: string; time: string; location: string } | null>(null);

  const startScanning = () => {
    setScanState("scanning");
    // Simulate a scan after 2 seconds (mock)
    setTimeout(() => {
      // Mock: simulate successful attendance
      const success = Math.random() > 0.2;
      if (success) {
        setScanState("success");
        setResult({
          meetingTitle: "Weekly Team Standup",
          time: new Date().toLocaleString(),
          location: "Conference Room A",
        });
        toast({ title: "Attendance marked!", description: "You have been checked in successfully." });
      } else {
        setScanState("error");
        toast({ title: "Scan failed", description: "QR code expired or attendance already marked.", variant: "destructive" });
      }
    }, 2000);
  };

  const reset = () => {
    setScanState("idle");
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <QrCode className="h-5 w-5 text-primary" />
          <span className="font-semibold">AttendQR</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{user?.full_name}</span>
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={() => { logout(); navigate("/login"); }}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <main className="mx-auto flex max-w-md flex-col items-center p-6 animate-fade-in">
        <h1 className="mb-2 text-2xl font-bold">Scan QR Code</h1>
        <p className="mb-8 text-center text-sm text-muted-foreground">Point your camera at the meeting QR code to mark attendance</p>

        {scanState === "idle" && (
          <Card className="w-full">
            <CardContent className="flex flex-col items-center gap-6 py-12">
              <div className="flex h-32 w-32 items-center justify-center rounded-2xl border-2 border-dashed border-muted-foreground/30">
                <Camera className="h-12 w-12 text-muted-foreground/50" />
              </div>
              <Button size="lg" onClick={startScanning} className="gap-2">
                <Camera className="h-5 w-5" />
                Start Scanner
              </Button>
              <p className="text-xs text-muted-foreground">Camera access will be requested</p>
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
              <p className="text-sm text-muted-foreground">Scanning...</p>
              <Button variant="outline" onClick={reset}>Cancel</Button>
            </CardContent>
          </Card>
        )}

        {scanState === "success" && result && (
          <Card className="w-full border-green-500/30">
            <CardContent className="flex flex-col items-center gap-4 py-8">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
              <h2 className="text-xl font-bold">Attendance Marked!</h2>
              <div className="w-full space-y-2 rounded-lg bg-muted p-4 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Meeting</span><span className="font-medium">{result.meetingTitle}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Time</span><span className="font-medium">{result.time}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Location</span><span className="font-medium">{result.location}</span></div>
              </div>
              <Button onClick={reset} className="mt-2 w-full">Scan Another</Button>
            </CardContent>
          </Card>
        )}

        {scanState === "error" && (
          <Card className="w-full border-destructive/30">
            <CardContent className="flex flex-col items-center gap-4 py-8">
              <XCircle className="h-16 w-16 text-destructive" />
              <h2 className="text-xl font-bold">Scan Failed</h2>
              <p className="text-center text-sm text-muted-foreground">The QR code may be expired, or you may have already marked attendance for this meeting.</p>
              <Button onClick={reset} className="mt-2 w-full">Try Again</Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
