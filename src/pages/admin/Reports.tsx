import { useEffect, useState } from "react";
import type { Meeting } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { api } from "@/lib/api";

export default function Reports() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [selectedMeeting, setSelectedMeeting] = useState<string>("");
  const [attendance, setAttendance] = useState<
    { id: string; user_name: string; user_email: string; timestamp: string; latitude: number; longitude: number }[]
  >([]);
  const [totalMembers, setTotalMembers] = useState(0);
  const [rate, setRate] = useState(0);

  const meeting = meetings.find((m) => m.id === selectedMeeting);

  useEffect(() => {
    const loadMeetings = async () => {
      try {
        const data = await api.get("/meetings");
        setMeetings(data as Meeting[]);
      } catch (err: any) {
        toast({ title: "Failed to load meetings", description: err.message, variant: "destructive" });
      }
    };
    loadMeetings();
  }, []);

  useEffect(() => {
    const loadReport = async () => {
      if (!selectedMeeting) {
        setAttendance([]);
        setTotalMembers(0);
        setRate(0);
        return;
      }
      try {
        const data = await api.get(`/reports/meeting/${selectedMeeting}`);
        setAttendance(data.attendance ?? []);
        setTotalMembers(data.totalMembers ?? 0);
        setRate(data.rate ?? 0);
      } catch (err: any) {
        toast({ title: "Failed to load report", description: err.message, variant: "destructive" });
      }
    };
    loadReport();
  }, [selectedMeeting]);

  const exportCSV = () => {
    if (!attendance.length) return;
    const header = "Name,Email,Timestamp,Latitude,Longitude\n";
    const rows = attendance.map((a) => `${a.user_name},${a.user_email},${a.timestamp},${a.latitude},${a.longitude}`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance_${meeting?.title?.replace(/\s+/g, "_") || "report"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "CSV exported" });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground">View and export attendance data</p>
      </div>

      <div className="flex items-center gap-4">
        <Select value={selectedMeeting} onValueChange={setSelectedMeeting}>
          <SelectTrigger className="w-80"><SelectValue placeholder="Select a meeting" /></SelectTrigger>
          <SelectContent>
            {meetings.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.title} — {format(new Date(m.start_time), "MMM d, yyyy")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {attendance.length > 0 && (
          <Button variant="outline" onClick={exportCSV}>
            <Download className="mr-2 h-4 w-4" />Export CSV
          </Button>
        )}
      </div>

      {selectedMeeting && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">Total Attended</p>
              <p className="text-2xl font-bold">{attendance.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">Total Members</p>
              <p className="text-2xl font-bold">{totalMembers}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">Attendance Rate</p>
              <p className="text-2xl font-bold">{rate}%</p>
            </CardContent>
          </Card>
        </div>
      )}

      {selectedMeeting && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Attendance for: {meeting?.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Latitude</TableHead>
                  <TableHead>Longitude</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attendance.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{a.user_name}</TableCell>
                    <TableCell>{a.user_email}</TableCell>
                    <TableCell>{format(new Date(a.timestamp), "MMM d, yyyy h:mm:ss a")}</TableCell>
                    <TableCell>{a.latitude != null ? a.latitude.toFixed(4) : "-"}</TableCell>
                    <TableCell>{a.longitude != null ? a.longitude.toFixed(4) : "-"}</TableCell>
                  </TableRow>
                ))}
                {attendance.length === 0 && (
                  <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">No attendance records</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
