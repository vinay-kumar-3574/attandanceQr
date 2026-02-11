import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CalendarDays, TrendingUp, Activity } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import type { Meeting } from "@/lib/mock-data";
import { api } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

type OverviewResponse = {
  totalMembers: number;
  totalMeetings: number;
  activeMeetings: number;
  overallRate: number;
};

type MeetingStats = {
  meetingId: string;
  title: string;
  attendance: number;
  totalMembers: number;
  rate: number;
};

type RecentAttendance = {
  id: string;
  user_name: string;
  user_email: string;
  timestamp: string;
  meetingTitle?: string;
};

const COLORS = ["hsl(220, 70%, 50%)", "hsl(142, 71%, 45%)", "hsl(38, 92%, 50%)", "hsl(0, 84%, 60%)"];

export default function Dashboard() {
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [meetingStats, setMeetingStats] = useState<MeetingStats[]>([]);
  const [recent, setRecent] = useState<RecentAttendance[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [ov, meetings, recentAttendance] = await Promise.all([
          api.get("/reports/overview"),
          api.get("/meetings"),
          api.get("/reports/recent-attendance"),
        ]);
        setOverview(ov as OverviewResponse);

        const meetingList = meetings as Meeting[];
        const statsPromises = meetingList.map(async (m) => {
          try {
            const detail = await api.get(`/reports/meeting/${m.id}`);
            return {
              meetingId: m.id,
              title: m.title,
              attendance: (detail.totalAttended as number) ?? 0,
              totalMembers: (detail.totalMembers as number) ?? 0,
              rate: (detail.rate as number) ?? 0,
            } as MeetingStats;
          } catch {
            return {
              meetingId: m.id,
              title: m.title,
              attendance: 0,
              totalMembers: 0,
              rate: 0,
            } as MeetingStats;
          }
        });

        const stats = await Promise.all(statsPromises);
        setMeetingStats(stats);
        setRecent(recentAttendance as RecentAttendance[]);
      } catch (err: any) {
        toast({ title: "Failed to load dashboard data", description: err.message, variant: "destructive" });
      }
    };
    load();
  }, []);

  const totalMembers = overview?.totalMembers ?? 0;
  const totalMeetings = overview?.totalMeetings ?? 0;
  const overallRate = overview?.overallRate ?? 0;
  const activeMeetings = overview?.activeMeetings ?? 0;

  const meetingAttendanceData = meetingStats.map((s) => ({
    name: s.title.length > 15 ? s.title.slice(0, 15) + "…" : s.title,
    attendance: s.attendance,
    total: s.totalMembers,
    rate: s.rate,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your attendance system</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total Members" value={totalMembers} />
        <StatCard icon={CalendarDays} label="Total Meetings" value={totalMeetings} />
        <StatCard icon={TrendingUp} label="Attendance Rate" value={`${overallRate}%`} />
        <StatCard icon={Activity} label="Active Meetings" value={activeMeetings} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Meeting Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={meetingAttendanceData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                    color: "hsl(var(--card-foreground))",
                  }}
                />
                <Bar dataKey="attendance" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Attendance Rate by Meeting</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={meetingAttendanceData} dataKey="rate" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, rate }) => `${name}: ${rate}%`}>
                  {meetingAttendanceData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recent.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">{a.user_name}</p>
                  <p className="text-xs text-muted-foreground">Attended: {a.meetingTitle ?? "Meeting"}</p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(a.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
            {recent.length === 0 && (
              <p className="text-xs text-muted-foreground">No recent attendance records.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 pt-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
