import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Spinner, Toast } from "@heroui/react";
import AuthProvider from "./auth/AuthProvider.tsx";
import { GuestOnly, RequireAuth } from "./auth/RouteGuards.tsx";
import AdminLayout from "./layouts/AdminLayout.tsx";
import ClientLayout from "./layouts/ClientLayout.tsx";
import RoleLayout from "./layouts/RoleLayout.tsx";
import StaffLayout from "./layouts/StaffLayout.tsx";
import SupportLayout from "./layouts/SupportLayout.tsx";

// Route-level code-splitting (Lazy loading)
const PublicLayout = lazy(() => import("./layouts/PublicLayout.tsx"));
// The marketing site is one chunk so moving between its pages never suspends.
const marketing = () => import("./pages/marketing/index.ts");
const MarketingLayout = lazy(() => marketing().then((m) => ({ default: m.MarketingLayout })));
const HomePage = lazy(() => marketing().then((m) => ({ default: m.HomePage })));
const FeaturesPage = lazy(() => marketing().then((m) => ({ default: m.FeaturesPage })));
const TemplatesPage = lazy(() => marketing().then((m) => ({ default: m.TemplatesPage })));
const PricingPage = lazy(() => marketing().then((m) => ({ default: m.PricingPage })));
const AboutPage = lazy(() => marketing().then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => marketing().then((m) => ({ default: m.ContactPage })));
const LegalPage = lazy(() => marketing().then((m) => ({ default: m.LegalPage })));
const StartQuestionnairePage = lazy(() => import("./pages/public/StartQuestionnairePage.tsx"));
const ReferralRedirectPage = lazy(() => import("./pages/public/ReferralRedirectPage.tsx"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage.tsx"));
const TemplateDetailPage = lazy(() => import("./pages/public/TemplateDetailPage.tsx"));
const LoginPage = lazy(() => import("./pages/auth/LoginPage.tsx"));
const SignupPage = lazy(() => import("./pages/auth/SignupPage.tsx"));
const ForgotPasswordPage = lazy(() => import("./pages/auth/ForgotPasswordPage.tsx"));
const VerifyEmailPage = lazy(() => import("./pages/auth/VerifyEmailPage.tsx"));
const ResetPasswordPage = lazy(() => import("./pages/auth/ResetPasswordPage.tsx"));
const DashboardPage = lazy(() => import("./pages/client/DashboardPage.tsx"));
const ClientQuestionnairePage = lazy(() => import("./pages/client/ClientQuestionnairePage.tsx"));
const MyWebsitesPage = lazy(() => import("./pages/client/MyWebsitesPage.tsx"));
const AccountSettingsPage = lazy(() => import("./pages/client/AccountSettingsPage.tsx"));
const ConnectsPage = lazy(() => import("./pages/client/ConnectsPage.tsx"));
const ShopPage = lazy(() => import("./pages/client/ShopPage.tsx"));
const AppointmentsPage = lazy(() => import("./pages/client/AppointmentsPage.tsx"));
const OffersPage = lazy(() => import("./pages/client/OffersPage.tsx"));
const FestivalsPage = lazy(() => import("./pages/client/FestivalsPage.tsx"));
const ChatbotPage = lazy(() => import("./pages/client/ChatbotPage.tsx"));
const AccountsPage = lazy(() => import("./pages/client/AccountsPage.tsx"));
const NewsletterPage = lazy(() => import("./pages/client/NewsletterPage.tsx"));
const QrCodesPage = lazy(() => import("./pages/client/QrCodesPage.tsx"));
const ProductionPage = lazy(() => import("./pages/client/ProductionPage.tsx"));
const RoomsPage = lazy(() => import("./pages/client/RoomsPage.tsx"));
const TeamPage = lazy(() => import("./pages/client/TeamPage.tsx"));
const TicketsPage = lazy(() => import("./pages/support/TicketsPage.tsx"));
const LeadsPage = lazy(() => import("./pages/crm/LeadsPage.tsx"));
const MyWorkPage = lazy(() => import("./pages/staff/MyWorkPage.tsx"));
const StaffAccountPage = lazy(() => import("./pages/staff/StaffAccountPage.tsx"));
const EditWebsitePage = lazy(() => import("./pages/staff/EditWebsitePage.tsx"));
const ShopPosPage = lazy(() => import("./pages/client/ShopPosPage.tsx"));
const ShopPosSalesPage = lazy(() => import("./pages/client/ShopPosSalesPage.tsx"));
const ShopSalesSummaryPage = lazy(() => import("./pages/client/ShopSalesSummaryPage.tsx"));
const AnalyticsPage = lazy(() => import("./pages/analytics/AnalyticsPage.tsx"));
const MediaLibraryPage = lazy(() => import("./pages/media/MediaLibraryPage.tsx"));
const CreateWebsitePage = lazy(() => import("./pages/websites/CreateWebsitePage.tsx"));
const WebsitePreviewPage = lazy(() => import("./pages/websites/WebsitePreviewPage.tsx"));
const ProjectDashboardPage = lazy(() => import("./pages/websites/ProjectDashboardPage.tsx"));
const BuilderRoute = lazy(() => import("./features/builder/BuilderRoute.tsx"));
const BecomePartnerPage = lazy(() => import("./pages/marketing/BecomePartnerPage.tsx"));
const PartnerDashboardPage = lazy(() => import("./pages/partner/PartnerDashboardPage.tsx"));
const PartnerReferralsPage = lazy(() => import("./pages/partner/PartnerReferralsPage.tsx"));
const PartnerCommissionsPage = lazy(() => import("./pages/partner/PartnerCommissionsPage.tsx"));
const PartnerMarketingKitPage = lazy(() => import("./pages/partner/PartnerMarketingKitPage.tsx"));
const PartnerProfilePage = lazy(() => import("./pages/partner/PartnerProfilePage.tsx"));
const PartnerLayout = lazy(() => import("./layouts/PartnerLayout.tsx"));
const PartnerLoginPage = lazy(() => import("./pages/partner/PartnerLoginPage.tsx"));
const PartnerSetPasswordPage = lazy(() => import("./pages/partner/PartnerSetPasswordPage.tsx"));

// Admin pages
const ClientsPage = lazy(() => import("./pages/admin/ClientsPage.tsx"));
const EnquiriesPage = lazy(() => import("./pages/admin/EnquiriesPage.tsx"));
const ProjectsPage = lazy(() => import("./pages/client/ProjectsPage.tsx"));
const AppsPage = lazy(() => import("./pages/client/AppsPage.tsx"));
const WebsiteEnquiriesPage = lazy(() => import("./pages/client/WebsiteEnquiriesPage.tsx"));
const QuestionnairesPage = lazy(() => import("./pages/admin/QuestionnairesPage.tsx"));
const PartnersAdminPage = lazy(() => import("./pages/admin/PartnersPage.tsx"));
const PartnerProfileAdminPage = lazy(() => import("./pages/admin/PartnerProfileAdminPage.tsx"));
const ClientFormPage = lazy(() => import("./pages/admin/ClientFormPage.tsx"));
const AllWebsitesPage = lazy(() => import("./pages/admin/AllWebsitesPage.tsx"));
const ClientWebsitesPage = lazy(() => import("./pages/admin/ClientWebsitesPage.tsx"));
const AiUsagePage = lazy(() => import("./pages/admin/AiUsagePage.tsx"));
const AiUsageClientPage = lazy(() => import("./pages/admin/AiUsageClientPage.tsx"));
const TransactionsPage = lazy(() => import("./pages/admin/TransactionsPage.tsx"));
const HostingPage = lazy(() => import("./pages/admin/HostingPage.tsx"));
const CouponsPage = lazy(() => import("./pages/admin/CouponsPage.tsx"));
const CouponDetailPage = lazy(() => import("./pages/admin/CouponDetailPage.tsx"));
const TemplatesAdminPage = lazy(() => import("./pages/admin/TemplatesPage.tsx"));
const SettingsPage = lazy(() => import("./pages/admin/SettingsPage.tsx"));

function PageLoading() {
  return (
    <div className="grid min-h-[60vh] place-items-center bg-canvas">
      <Spinner size="lg" aria-label="Loading..." />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route element={<MarketingLayout />}>
              <Route index element={<HomePage />} />
              <Route path="features" element={<FeaturesPage />} />
              <Route path="templates" element={<TemplatesPage />} />
              <Route path="templates/:templateKey" element={<TemplateDetailPage />} />
              <Route path="pricing" element={<PricingPage />} />
              <Route path="partner" element={<BecomePartnerPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="legal" element={<LegalPage />} />
              <Route path="start" element={<StartQuestionnairePage />} />
            </Route>

            <Route path="become-a-partner" element={<Navigate to="/partner" replace />} />
            <Route path="partnership" element={<Navigate to="/partner/dashboard" replace />} />
            <Route path="r/:code" element={<ReferralRedirectPage />} />
            <Route element={<PublicLayout />}>
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route element={<GuestOnly />}>
              <Route path="login" element={<LoginPage />} />
              <Route path="signup" element={<SignupPage />} />
              <Route path="forgot-password" element={<ForgotPasswordPage />} />
              <Route path="partner/login" element={<PartnerLoginPage />} />
            </Route>
            <Route path="verify-email" element={<VerifyEmailPage />} />
            <Route path="reset-password" element={<ResetPasswordPage />} />
            <Route path="partner/set-password" element={<PartnerSetPasswordPage />} />

            <Route element={<RequireAuth roles={["PARTNER"]} />}>
              <Route element={<PartnerLayout />}>
                <Route path="partner/dashboard" element={<PartnerDashboardPage />} />
                <Route path="partner/referrals" element={<PartnerReferralsPage />} />
                <Route path="partner/commissions" element={<PartnerCommissionsPage />} />
                <Route path="partner/marketing" element={<PartnerMarketingKitPage />} />
                <Route path="partner/profile" element={<PartnerProfilePage />} />
                <Route path="partner" element={<Navigate to="/partner/dashboard" replace />} />
              </Route>
            </Route>

            <Route element={<RequireAuth roles={["CLIENT"]} />}>
              <Route element={<ClientLayout />}>
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="questionnaire" element={<ClientQuestionnairePage />} />
                <Route path="websites" element={<MyWebsitesPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="offers" element={<OffersPage />} />
                <Route path="festivals" element={<FestivalsPage />} />
                <Route path="chatbot" element={<ChatbotPage />} />
                <Route path="qr-codes" element={<QrCodesPage />} />
                <Route path="production" element={<ProductionPage />} />
                <Route path="apps" element={<AppsPage />} />
                <Route path="team" element={<TeamPage />} />
                {/* The media library lives in Account settings now; old links land on that tab. */}
                <Route path="media" element={<Navigate to="/account?tab=media" replace />} />
                <Route path="account" element={<AccountSettingsPage />} />
                <Route path="connects" element={<ConnectsPage />} />
                <Route path="wallet" element={<Navigate to="/connects" replace />} />
              </Route>
            </Route>

            <Route element={<RequireAuth roles={["CLIENT", "STAFF"]} />}>
              <Route element={<SupportLayout />}>
                <Route path="tickets" element={<TicketsPage />} />
                <Route path="leads" element={<LeadsPage />} />
              </Route>
            </Route>

            <Route element={<RequireAuth roles={["CLIENT", "STAFF"]} />}>
              <Route element={<SupportLayout />}>
                <Route path="projects" element={<ProjectsPage />} />
                {/* Shared by the owner and the staff who were given them (Team page). */}
                <Route path="enquiries" element={<WebsiteEnquiriesPage />} />
                <Route path="shop" element={<ShopPage />} />
                <Route path="shop/pos" element={<ShopPosPage />} />
                <Route path="shop/pos/sales" element={<ShopPosSalesPage />} />
                <Route path="shop/sales" element={<ShopSalesSummaryPage />} />
                <Route path="appointments" element={<AppointmentsPage />} />
                <Route path="accounts" element={<AccountsPage />} />
                <Route path="newsletter" element={<NewsletterPage />} />
                <Route path="rooms" element={<RoomsPage />} />
              </Route>
            </Route>

            <Route element={<RequireAuth roles={["STAFF"]} />}>
              <Route element={<StaffLayout />}>
                <Route path="my-work" element={<MyWorkPage />} />
                <Route path="my-account" element={<StaffAccountPage />} />
                <Route path="edit-website" element={<EditWebsitePage />} />
              </Route>
            </Route>

            <Route element={<RequireAuth roles={["CLIENT", "SUPER_ADMIN", "PARTNER"]} />}>
              <Route path="websites/new" element={<CreateWebsitePage />} />
              <Route element={<RoleLayout />}>
                <Route path="websites/:id" element={<ProjectDashboardPage />} />
              </Route>
            </Route>
            {/* Staff who may change the website open the editor too; the server refuses the others. */}
            <Route element={<RequireAuth roles={["CLIENT", "SUPER_ADMIN", "PARTNER", "STAFF"]} />}>
              <Route path="websites/:id/preview" element={<WebsitePreviewPage />} />
              <Route path="websites/:id/edit" element={<BuilderRoute />} />
            </Route>

            <Route element={<RequireAuth roles={["SUPER_ADMIN"]} />}>
              <Route path="admin" element={<AdminLayout />}>
                <Route index element={<ClientsPage />} />
                <Route path="enquiries" element={<EnquiriesPage />} />
                <Route path="questionnaires" element={<QuestionnairesPage />} />
                <Route path="partners" element={<PartnersAdminPage />} />
                <Route path="partners/:id" element={<PartnerProfileAdminPage />} />
                <Route path="clients/new" element={<ClientFormPage />} />
                <Route path="clients/:id" element={<ClientFormPage />} />
                <Route path="websites" element={<AllWebsitesPage />} />
                <Route path="websites/clients/:clientId" element={<ClientWebsitesPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="ai-usage" element={<AiUsagePage />} />
                <Route path="ai-usage/:clientId" element={<AiUsageClientPage />} />
                <Route path="transactions" element={<TransactionsPage />} />
                <Route path="hosting" element={<HostingPage />} />
                <Route path="offers" element={<OffersPage />} />
                <Route path="festivals" element={<FestivalsPage />} />
                <Route path="coupons" element={<CouponsPage />} />
                <Route path="coupons/:couponId" element={<CouponDetailPage />} />
                <Route path="templates" element={<TemplatesAdminPage />} />
                <Route path="media" element={<MediaLibraryPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="settings/email" element={<SettingsPage />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
        {/* One toast region for the whole app; show toasts with toast.success(...) from @heroui/react. */}
        <Toast.Provider placement="top" />
      </AuthProvider>
    </BrowserRouter>
  );
}
