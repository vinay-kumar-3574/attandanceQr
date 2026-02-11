import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockMembers, mockMeetings, mockAttendance } from "@/lib/mock-data";
import { Users, CalendarDays, TrendingUp, Activity } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const totalMembers = mockMembers.filter((m) => m.role === "member").length;
const totalMeetings = mockMeetings.length;
const overallRate = Math.round((mockAttendance.length / (totalMembers * totalMeetings)) * 100);

const meetingAttendanceData = mockMeetings.map((m) => ({
  name: m.title.length > 15 ? m.title.slice(0, 15) + "…" : m.title,
  attendance: mockAttendance.filter((a) => a.meeting_id === m.id).length,
  total: totalMembers,
  rate: Math.round((mockAttendance.filter((a) => a.meeting_id === m.id).length / totalMembers) * 100),
}));

const COLORS = ["hsl(220, 70%, 50%)", "hsl(142, 71%, 45%)", "hsl(38, 92%, 50%)", "hsl(0, 84%, 60%)"];

export default function Dashboard() {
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
        <StatCard icon={Activity} label="Active Meetings" value={mockMeetings.filter((m) => m.is_active).length} />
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
            {mockAttendance.slice(0, 5).map((a) => {
              const meeting = mockMeetings.find((m) => m.id === a.meeting_id);
              return (
                <div key={a.id} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="text-sm font-medium">{a.user_name}</p>
                    <p className="text-xs text-muted-foreground">Attended: {meeting?.title}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{new Date(a.timestamp).toLocaleString()}</span>
                </div>
              );
            })}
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
