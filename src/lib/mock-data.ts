export interface Meeting {
  id: string;
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  type: "offline" | "online";
  meet_link: string | null;
  location_name: string;
  latitude: number | null;
  longitude: number | null;
  qr_token: string;
  qr_expires_at: string;
  is_active: boolean;
  created_by: string;
}

export interface Member {
  id: string;
  full_name: string;
  email: string;
  role: "admin" | "pr" | "member";
}

export interface AttendanceRecord {
  id: string;
  meeting_id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  timestamp: string;
  latitude: number;
  longitude: number;
}

export const mockMembers: Member[] = [
  { id: "u1", full_name: "Admin User", email: "admin@example.com", role: "admin" },
  { id: "u2", full_name: "PR Team User", email: "pr@example.com", role: "pr" },
  { id: "u3", full_name: "John Member", email: "member@example.com", role: "member" },
  { id: "u4", full_name: "Alice Johnson", email: "alice@example.com", role: "member" },
  { id: "u5", full_name: "Bob Williams", email: "bob@example.com", role: "member" },
  { id: "u6", full_name: "Carol Davis", email: "carol@example.com", role: "member" },
  { id: "u7", full_name: "David Brown", email: "david@example.com", role: "member" },
  { id: "u8", full_name: "Eva Martinez", email: "eva@example.com", role: "member" },
];

export const mockMeetings: Meeting[] = [
  {
    id: "m1",
    title: "Weekly Team Standup",
    description: "Regular weekly standup meeting for the development team",
    start_time: new Date(Date.now() - 3600000).toISOString(),
    end_time: new Date(Date.now() + 3600000).toISOString(),
    type: "offline",
    meet_link: null,
    location_name: "Conference Room A",
    latitude: 28.6139,
    longitude: 77.209,
    qr_token: "tk_abc123def456",
    qr_expires_at: new Date(Date.now() + 3600000).toISOString(),
    is_active: true,
    created_by: "u1",
  },
  {
    id: "m2",
    title: "Sprint Retrospective",
    description: "End-of-sprint retrospective to discuss improvements",
    start_time: new Date(Date.now() + 86400000).toISOString(),
    end_time: new Date(Date.now() + 86400000 + 3600000).toISOString(),
    type: "online",
    meet_link: "https://meet.google.com/abc-defg-hij",
    location_name: "Virtual",
    latitude: null,
    longitude: null,
    qr_token: "tk_xyz789ghi012",
    qr_expires_at: new Date(Date.now() + 86400000 + 3600000).toISOString(),
    is_active: true,
    created_by: "u1",
  },
  {
    id: "m3",
    title: "All Hands Meeting",
    description: "Monthly all-hands company meeting",
    start_time: new Date(Date.now() - 86400000 * 2).toISOString(),
    end_time: new Date(Date.now() - 86400000 * 2 + 7200000).toISOString(),
    type: "offline",
    meet_link: null,
    location_name: "Main Auditorium",
    latitude: 28.6129,
    longitude: 77.2295,
    qr_token: "tk_past_meeting_01",
    qr_expires_at: new Date(Date.now() - 86400000 * 2 + 7200000).toISOString(),
    is_active: false,
    created_by: "u1",
  },
  {
    id: "m4",
    title: "Design Review",
    description: "Review of Q1 design proposals",
    start_time: new Date(Date.now() + 86400000 * 3).toISOString(),
    end_time: new Date(Date.now() + 86400000 * 3 + 5400000).toISOString(),
    type: "online",
    meet_link: "https://meet.google.com/klm-nopq-rst",
    location_name: "Virtual",
    latitude: null,
    longitude: null,
    qr_token: "tk_future_design_01",
    qr_expires_at: new Date(Date.now() + 86400000 * 3 + 5400000).toISOString(),
    is_active: true,
    created_by: "u1",
  },
];

export const mockAttendance: AttendanceRecord[] = [
  { id: "a1", meeting_id: "m1", user_id: "u3", user_name: "John Member", user_email: "member@example.com", timestamp: new Date(Date.now() - 1800000).toISOString(), latitude: 28.6139, longitude: 77.209 },
  { id: "a2", meeting_id: "m1", user_id: "u4", user_name: "Alice Johnson", user_email: "alice@example.com", timestamp: new Date(Date.now() - 1700000).toISOString(), latitude: 28.6140, longitude: 77.2091 },
  { id: "a3", meeting_id: "m1", user_id: "u5", user_name: "Bob Williams", user_email: "bob@example.com", timestamp: new Date(Date.now() - 1600000).toISOString(), latitude: 28.6138, longitude: 77.2089 },
  { id: "a4", meeting_id: "m3", user_id: "u3", user_name: "John Member", user_email: "member@example.com", timestamp: new Date(Date.now() - 86400000 * 2 + 600000).toISOString(), latitude: 28.6129, longitude: 77.2295 },
  { id: "a5", meeting_id: "m3", user_id: "u4", user_name: "Alice Johnson", user_email: "alice@example.com", timestamp: new Date(Date.now() - 86400000 * 2 + 700000).toISOString(), latitude: 28.6130, longitude: 77.2296 },
  { id: "a6", meeting_id: "m3", user_id: "u5", user_name: "Bob Williams", user_email: "bob@example.com", timestamp: new Date(Date.now() - 86400000 * 2 + 800000).toISOString(), latitude: 28.6128, longitude: 77.2294 },
  { id: "a7", meeting_id: "m3", user_id: "u6", user_name: "Carol Davis", user_email: "carol@example.com", timestamp: new Date(Date.now() - 86400000 * 2 + 900000).toISOString(), latitude: 28.6131, longitude: 77.2297 },
  { id: "a8", meeting_id: "m3", user_id: "u7", user_name: "David Brown", user_email: "david@example.com", timestamp: new Date(Date.now() - 86400000 * 2 + 1000000).toISOString(), latitude: 28.6127, longitude: 77.2293 },
];
