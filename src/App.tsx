import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminLayout } from "@/components/AdminLayout";
import { PRLayout } from "@/components/PRLayout";
import { MemberLayout } from "@/components/MemberLayout";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import ChangePassword from "@/pages/ChangePassword";
import Dashboard from "@/pages/admin/Dashboard";
import Members from "@/pages/admin/Members";
import Meetings from "@/pages/admin/Meetings";
import Reports from "@/pages/admin/Reports";
import PRMeetings from "@/pages/pr/PRMeetings";
import StudentScanner from "@/pages/pr/StudentScanner";
import QRDisplay from "@/pages/pr/QRDisplay";
import Scanner from "@/pages/member/Scanner";
import MarkAttendance from "@/pages/member/MarkAttendance";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route
                path="/change-password"
                element={
                  <ProtectedRoute allowedRoles={["admin", "pr", "member"]}>
                    <ChangePassword />
                  </ProtectedRoute>
                }
              />

              {/* Admin routes */}
              <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminLayout /></ProtectedRoute>}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="members" element={<Members />} />
                <Route path="meetings" element={<Meetings />} />
                <Route path="reports" element={<Reports />} />
              </Route>

              {/* PR routes */}
              <Route
                path="/pr"
                element={
                  <ProtectedRoute allowedRoles={["pr"]}>
                    <PRLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="meetings" element={<PRMeetings />} />
                <Route path="scan-student" element={<StudentScanner />} />
                <Route path="display/:meetingId" element={<QRDisplay />} />
              </Route>

              {/* Member routes */}
              <Route
                path="/"
                element={
                  <ProtectedRoute allowedRoles={["member"]}>
                    <MemberLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="scanner" element={<Scanner />} />
                <Route path="mark-attendance" element={<MarkAttendance />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
