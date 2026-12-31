import type { StaffCrmAccess, StaffPermission } from "./team.ts";
import { request } from "./http.ts";

/** STAFF: a client's team member, limited to what the owner allows on the Team page. */
export type UserRole = "SUPER_ADMIN" | "CLIENT" | "PARTNER" | "STAFF";
export type UserStatus = "PENDING_VERIFICATION" | "ACTIVE" | "SUSPENDED";

export type AuthUser = {
  id: string;
  email: string | null;
  username: string | null;
  fullName: string;
  phone: string | null;
  /** Hosting notices also go to `phone` on WhatsApp. */
  whatsappNotices?: boolean;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  /** Staff only: what they may do. */
  permissions?: StaffPermission[];
  /** Staff only: which leads (CRM app) they see. */
  crmAccess?: StaffCrmAccess;
  /** Staff only: their team or department. */
  team?: string | null;
  /**
   * posEnabled: one of the client's shops has the POS till on (shows POS under Shop).
   * supportTicketsFeatureEnabled: Apps page for support tickets and the Team page.
   */
  client: {
    id: string;
    businessName: string;
    shopFeatureEnabled?: boolean;
    posEnabled?: boolean;
    /** Apps page: appointments (shows the Appointments menu). */
    appointmentsFeatureEnabled?: boolean;
    supportTicketsFeatureEnabled?: boolean;
    /** Apps pagees: AI chatbot and newsletter (show their menus). */
    chatbotFeatureEnabled?: boolean;
    newsletterFeatureEnabled?: boolean;
    /** Apps page: Accounts (invoices, stock, purchases; shows the Accounts menu). */
    accountsFeatureEnabled?: boolean;
    /** Keys of every module and submodule that is on, e.g. "accounts.reports" (Apps page). */
    activeModules?: string[];
  } | null;
  createdAt: string;
};

type SessionResponse = { user: AuthUser };

export type VerificationDispatch = {
  email: string;
  emailSent: boolean;
  resendAvailableInSeconds: number;
};

export type SignupInput = {
  fullName: string;
  businessName: string;
  email: string;
  password: string;
  phone?: string;
  referralCode?: string;
  acceptTerms: boolean;
};

export type LoginInput = {
  /** Email or username. */
  identifier: string;
  password: string;
  remember: boolean;
};

/** An inbox the login code can go to (email partly hidden). */
export type LoginOtpOption = { id: number; email: string; label: string | null; isAccount: boolean };

/** Login answered with "check your email" instead of a session. */
export type LoginOtpChallenge = {
  otpRequired: true;
  challengeId: string;
  /** True until the user picks which inbox gets the code (accounts with several inboxes). */
  chooseRecipient: boolean;
  options: LoginOtpOption[];
  /** Id of the option the code went to; null until one is chosen. */
  chosenId: number | null;
  /** Masked inbox the code was sent to; empty until one is chosen. */
  sentTo: string[];
  expiresInMinutes: number;
  resendAvailableInSeconds: number;
};

export type LoginResponse = SessionResponse | LoginOtpChallenge;

export type ChangePasswordInput = {
  newPassword: string;
};

export const authApi = {
  signup: (input: SignupInput) =>
    request<VerificationDispatch>("/auth/signup", { method: "POST", body: input }),

  verifyEmail: (email: string, code: string) =>
    request<SessionResponse>("/auth/verify-email", { method: "POST", body: { email, code } }),

  resendVerification: (email: string) =>
    request<VerificationDispatch>("/auth/resend-verification", { method: "POST", body: { email } }),

  login: (input: LoginInput) => request<LoginResponse>("/auth/login", { method: "POST", body: input }),

  verifyLoginOtp: (challengeId: string, code: string) =>
    request<SessionResponse>("/auth/login/verify-otp", { method: "POST", body: { challengeId, code } }),

  resendLoginOtp: (challengeId: string) =>
    request<LoginOtpChallenge>("/auth/login/resend-otp", { method: "POST", body: { challengeId } }),
  sendLoginOtp: (challengeId: string, optionId: number) =>
    request<LoginOtpChallenge>("/auth/login/send-otp", { method: "POST", body: { challengeId, optionId } }),

  logout: () => request<void>("/auth/logout", { method: "POST" }),

  me: () => request<SessionResponse>("/auth/me"),

  forgotPassword: (email: string) =>
    request<void>("/auth/forgot-password", { method: "POST", body: { email } }),

  previewPasswordReset: (token: string) =>
    request<{ email: string; isInvite: boolean }>(`/auth/reset-password?token=${encodeURIComponent(token)}`),

  resetPassword: (token: string, password: string) =>
    request<SessionResponse>("/auth/reset-password", { method: "POST", body: { token, password } }),

  changePassword: (input: ChangePasswordInput) =>
    request<SessionResponse>("/auth/change-password", { method: "POST", body: input }),

  /** An empty string clears the phone number. */
  updatePhone: (phone: string) =>
    request<SessionResponse>("/auth/me", { method: "PATCH", body: { phone } }).then((data) => data.user),

  /** Needs a saved phone; clearing the phone turns it off. */
  updateWhatsAppNotices: (whatsappNotices: boolean) =>
    request<SessionResponse>("/auth/me", { method: "PATCH", body: { whatsappNotices } }).then((data) => data.user),

  /** Emails a code to the new address; the email only changes after `confirmEmailChange`. */
  requestEmailChange: (email: string) =>
    request<VerificationDispatch>("/auth/me/email", { method: "POST", body: { email } }),

  confirmEmailChange: (code: string) =>
    request<SessionResponse>("/auth/me/email/verify", { method: "POST", body: { code } }).then((data) => data.user),

  removeEmail: () => request<SessionResponse>("/auth/me/email", { method: "DELETE" }).then((data) => data.user),
};
