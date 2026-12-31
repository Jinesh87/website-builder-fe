import { useAuth } from "../auth/auth-context.ts";
import ClientLayout from "./ClientLayout.tsx";
import StaffLayout from "./StaffLayout.tsx";

/** Support and Projects pages are shared by the owner and their staff: shows the sidebar of whoever is signed in. */
export default function SupportLayout() {
  const { user } = useAuth();
  return user?.role === "STAFF" ? <StaffLayout /> : <ClientLayout />;
}
