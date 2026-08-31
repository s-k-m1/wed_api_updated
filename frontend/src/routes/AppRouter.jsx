import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router";
import { ProtectedRoute } from "./ProtectedRoute";
import { DashboardLayout } from "../components/layouts/DashboardLayout";
import { AuthLayout } from "../components/layouts/AuthLayout";

const LoginPage = lazy(() => import("../pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("../pages/auth/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("../pages/auth/ForgotPasswordPage"));

const LandingPage = lazy(() => import("../pages/LandingPage"));

const DashboardPage = lazy(() => import("../pages/DashboardPage"));
const AdminDashboardPage = lazy(() => import("../pages/AdminDashboardPage"));
const WeddingsPage = lazy(() => import("../pages/WeddingsPage"));
const CouplesPage = lazy(() => import("../pages/CouplesPage"));
const GuestsPage = lazy(() => import("../pages/GuestsPage"));
const InvitationsPage = lazy(() => import("../pages/InvitationsPage"));
const RSVPPage = lazy(() => import("../pages/RSVPPage"));
const VendorsPage = lazy(() => import("../pages/VendorsPage"));
const VenuesPage = lazy(() => import("../pages/VenuesPage"));
const SeatingPage = lazy(() => import("../pages/SeatingPage"));
const BudgetPage = lazy(() => import("../pages/BudgetPage"));
const TimelinePage = lazy(() => import("../pages/TimelinePage"));
const CalendarPage = lazy(() => import("../pages/CalendarPage"));
const WeddingHistoryPage = lazy(() => import("../pages/WeddingHistoryPage"));
const ReportsPage = lazy(() => import("../pages/ReportsPage"));
const NotificationsPage = lazy(() => import("../pages/NotificationsPage"));
const NoticesPage = lazy(() => import("../pages/NoticesPage"));
const ClientPortalPage = lazy(() => import("../pages/ClientPortalPage"));
const ProfilePage = lazy(() => import("../pages/ProfilePage"));
const SettingsPage = lazy(() => import("../pages/SettingsPage"));
const PaymentSuccessPage = lazy(() => import("../pages/PaymentSuccessPage"));

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        <Route element={<ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="admin" element={<AdminDashboardPage />} />
          <Route path="weddings" element={<WeddingsPage />} />
          <Route path="couples" element={<CouplesPage />} />
          <Route path="guests" element={<GuestsPage />} />
          <Route path="invitations" element={<InvitationsPage />} />
          <Route path="rsvp" element={<RSVPPage />} />
          <Route path="vendors" element={<VendorsPage />} />
          <Route path="venues" element={<VenuesPage />} />
          <Route path="seating" element={<SeatingPage />} />
          <Route path="budget" element={<BudgetPage />} />
          <Route path="timeline" element={<TimelinePage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="history" element={<WeddingHistoryPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="notices" element={<NoticesPage />} />
          <Route path="portal" element={<ClientPortalPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        <Route path="/payments/success" element={<PaymentSuccessPage />} />
        <Route path="/payments/failed" element={<PaymentSuccessPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

