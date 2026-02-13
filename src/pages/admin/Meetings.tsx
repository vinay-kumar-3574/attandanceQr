import { useEffect, useState } from "react";
import type { Meeting } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Video, MapPin, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { api } from "@/lib/api";

function getMeetingStatus(m: Meeting): "active" | "upcoming" | "past" {
  const now = Date.now();
  if (new Date(m.end_time).getTime() < now) return "past";
  if (new Date(m.start_time).getTime() > now) return "upcoming";
  return "active";
}

export default function Meetings() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", start_time: "", end_time: "",
    type: "offline" as "offline" | "online", meet_link: "", location_name: "",
    latitude: "", longitude: "",
  });

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.get("/meetings");
        setMeetings(data as Meeting[]);
      } catch (err: any) {
        toast({ title: "Failed to load meetings", description: err.message, variant: "destructive" });
      }
    };
    load();
  }, []);

  const toggleActive = async (id: string) => {
    try {
      const updated = (await api.patch(`/meetings/${id}/toggle-active`)) as Meeting;
      setMeetings((prev) => prev.map((m) => (m.id === id ? updated : m)));
    } catch (err: any) {
      toast({ title: "Failed to update meeting", description: err.message, variant: "destructive" });
    }
  };

  const refreshToken = async (id: string) => {
    try {
      const data = await api.post(`/meetings/${id}/refresh-token`);
      setMeetings((prev) =>
        prev.map((m) =>
          m.id === id
            ? { ...m, qr_token: data.qr_token as string, qr_expires_at: (data.qr_expires_at as string) ?? m.qr_expires_at }
            : m,
        ),
      );
      toast({ title: "QR token refreshed" });
    } catch (err: any) {
      toast({ title: "Failed to refresh token", description: err.message, variant: "destructive" });
    }
  };

  const handleCreate = async () => {
    if (!form.title.trim() || !form.start_time || !form.end_time) {
      toast({ title: "Validation Error", description: "Title and times are required", variant: "destructive" });
      return;
    }
    try {
      const payload = {
        title: form.title,
        description: form.description,
        start_time: form.start_time,
        end_time: form.end_time,
        type: form.type,
        meet_link: form.type === "online" ? form.meet_link : null,
        location_name: form.location_name || "TBD",
        latitude: form.latitude ? parseFloat(form.latitude) : null,
        longitude: form.longitude ? parseFloat(form.longitude) : null,
      };
      const created = (await api.post("/meetings", payload)) as Meeting;
      setMeetings((prev) => [created, ...prev]);
      setDialogOpen(false);
      setForm({
        title: "",
        description: "",
        start_time: "",
        end_time: "",
        type: "offline",
        meet_link: "",
        location_name: "",
        latitude: "",
        longitude: "",
      });
      toast({ title: "Meeting created" });
    } catch (err: any) {
      toast({ title: "Failed to create meeting", description: err.message, variant: "destructive" });
    }
  };

  const statusBadge = (m: Meeting) => {
    const s = getMeetingStatus(m);
    const v: Record<string, "default" | "secondary" | "outline"> = { active: "default", upcoming: "secondary", past: "outline" };
    return <Badge variant={v[s]}>{s.charAt(0).toUpperCase() + s.slice(1)}</Badge>;
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/meetings/${id}`);
      setMeetings((prev) => prev.filter((m) => m.id !== id));
      toast({ title: "Meeting deleted" });
    } catch (err: any) {
      toast({ title: "Failed to delete meeting", description: err.message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Meetings</h1>
          <p className="text-muted-foreground">Create and manage meetings</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />Create Meeting</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[80vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Create Meeting</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} /></div>
              <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Start Time</Label><Input type="datetime-local" value={form.start_time} onChange={(e) => setForm((f) => ({ ...f, start_time: e.target.value }))} /></div>
                <div className="space-y-2"><Label>End Time</Label><Input type="datetime-local" value={form.end_time} onChange={(e) => setForm((f) => ({ ...f, end_time: e.target.value }))} /></div>
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v: "offline" | "online") => setForm((f) => ({ ...f, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="offline">Offline</SelectItem>
                    <SelectItem value="online">Online</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {form.type === "online" && (
                <div className="space-y-2"><Label>Google Meet Link</Label><Input value={form.meet_link} onChange={(e) => setForm((f) => ({ ...f, meet_link: e.target.value }))} placeholder="https://meet.google.com/..." /></div>
              )}
              <div className="space-y-2"><Label>Location Name</Label><Input value={form.location_name} onChange={(e) => setForm((f) => ({ ...f, location_name: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Latitude (optional)</Label><Input value={form.latitude} onChange={(e) => setForm((f) => ({ ...f, latitude: e.target.value }))} /></div>
                <div className="space-y-2"><Label>Longitude (optional)</Label><Input value={form.longitude} onChange={(e) => setForm((f) => ({ ...f, longitude: e.target.value }))} /></div>
              </div>
              <Button onClick={handleCreate} className="w-full">Create Meeting</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {meetings.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-medium">{m.title}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {m.type === "online" ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                      <span className="capitalize">{m.type}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{format(new Date(m.start_time), "MMM d, yyyy h:mm a")}</TableCell>
                  <TableCell>{statusBadge(m)}</TableCell>
                  <TableCell><Switch checked={m.is_active} onCheckedChange={() => toggleActive(m.id)} /></TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => refreshToken(m.id)}
                      title="Refresh QR Token"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(m.id)}
                      title="Delete Meeting"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
