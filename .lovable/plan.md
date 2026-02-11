

# QR-Based Attendance Management Portal — Full Implementation Plan

## Overview
A production-ready, secure QR-based attendance system with Admin, PR Team, and Member roles. Built with React + Supabase (Lovable Cloud) for auth, database, RLS, and edge functions.

---

## Phase 1: Backend Setup (Supabase)

### Database Schema
- **`profiles`** table linked to `auth.users` with `full_name`, `email`, auto-created via trigger on signup
- **`user_roles`** table with `app_role` enum (`admin`, `pr`, `member`), unique constraint on `(user_id, role)`
- **`meetings`** table: `title`, `description`, `start_time`, `end_time`, `type` (offline/online), `meet_link`, `location_name`, `latitude`, `longitude`, `qr_token`, `qr_expires_at`, `is_active`, `created_by`
- **`attendance`** table: `meeting_id`, `user_id`, `timestamp`, `latitude`, `longitude` with unique constraint on `(meeting_id, user_id)`

### Security
- RLS enabled on all tables
- `has_role()` security definer function for safe role checks
- Policies: Admins full access, PR read meetings, Members read own attendance
- JWT validation in edge functions

### Edge Functions
- **`validate-attendance`**: Validates JWT → checks role = member → fetches meeting by `qr_token` → verifies `is_active`, time window (`start_time` ≤ now ≤ `end_time`), `qr_expires_at > now` → checks duplicate → inserts attendance → returns success/error
- **`generate-qr-token`**: Creates secure random token + expiry for a meeting (admin only)

---

## Phase 2: Authentication & Role Routing

### Login Page
- Email/password login with Supabase Auth
- After login, fetch user role and redirect:
  - Admin → `/admin/dashboard`
  - PR → `/pr/meetings`
  - Member → `/scanner`
- Protected routes that enforce role access

---

## Phase 3: Admin Dashboard

### Layout
- Sidebar navigation with collapsible menu (Dashboard, Members, Meetings, Reports)
- Dark/light mode toggle in header

### Dashboard Home (`/admin/dashboard`)
- Stats cards: Total Members, Total Meetings, Overall Attendance Rate
- Meeting-wise attendance percentage chart (bar/pie chart using Recharts)
- Recent activity feed

### Members Management (`/admin/members`)
- Table of all members with name, email, role
- Add member form (creates auth user + assigns role)
- Edit role, delete member
- Search and filter

### Meetings Management (`/admin/meetings`)
- List of all meetings with status (upcoming, active, past)
- Create meeting form with all fields: title, description, start/end time, type toggle (offline/online), Google Meet link (if online), location name, optional lat/lng for geofencing
- Auto-generate secure QR token on creation
- Activate/deactivate meeting toggle
- QR auto-refresh button (regenerate token every 60 seconds option)

### Attendance Reports (`/admin/reports`)
- Select meeting → view attendance table (member name, timestamp, lat/lng)
- Export to CSV button
- Attendance percentage per meeting

---

## Phase 4: PR Team View

### Meeting Selector (`/pr/meetings`)
- List of upcoming/active meetings
- Select a meeting to display QR

### QR Display (`/pr/display/:meetingId`)
- Full-screen QR code generated from `https://app-url/mark-attendance?token=RANDOM_TOKEN`
- Live attendance count (auto-refreshes every 10 seconds via polling or Supabase realtime)
- Meeting info overlay (title, time remaining)
- QR auto-refresh option every 60 seconds (regenerates token via edge function)

---

## Phase 5: Member Scanner View

### Scanner Page (`/scanner`)
- Mobile-first layout
- In-app camera QR scanner (using `html5-qrcode` library)
- On scan: auto-capture browser geolocation + timestamp
- Calls `validate-attendance` edge function with token, lat, lng
- **Success screen**: Meeting name, date/time, location confirmation with checkmark animation
- **Error handling**: Already marked, meeting expired, outside time window, invalid QR — all shown as clear toast messages

### Mark Attendance via URL (`/mark-attendance?token=...`)
- For online meetings: members click the link
- Same validation flow as scanner — captures geolocation + timestamp
- Shows same confirmation/error UI

---

## Phase 6: QR Code Logic

- Each meeting gets a cryptographically random `qr_token` (UUID v4 or similar)
- QR encodes a URL: `https://app-url/mark-attendance?token=TOKEN_VALUE`
- QR never contains raw meeting ID
- `qr_expires_at` set to meeting `end_time` by default (or custom expiry)
- Optional: Auto-refresh QR every 60 seconds (PR view regenerates token, old token invalidated)

---

## Phase 7: Bonus Features

- **Geofencing**: If meeting has lat/lng, validate member's geolocation is within configurable radius (e.g., 200 meters) before allowing attendance
- **Live attendance count**: Real-time counter on PR display using Supabase Realtime subscriptions
- **Analytics charts**: Recharts-based bar charts for meeting attendance trends on Admin dashboard
- **Dark/Light mode**: Theme toggle using `next-themes` (already installed)
- **Smooth animations**: CSS transitions and subtle animations for page transitions, scanner feedback, and dashboard cards

---

## Design & UX
- **Admin**: Sidebar layout with clean navigation, modern card-based dashboard
- **PR**: Minimal UI focused on large QR display with live count
- **Member**: Mobile-optimized scanner with large camera viewfinder and clear feedback
- **Color scheme**: Professional, accessible, works in both light and dark modes
- **Responsive**: All views work on desktop and mobile
- **Toast notifications**: For all success/error states

