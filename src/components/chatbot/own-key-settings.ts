import type { AuthUser } from "../../api/auth.ts";
import { OWN_AI_KEY_ANCHOR } from "../account/OwnAiKeySection.tsx";

/** Where the company's own OpenAI key is set: Account settings → AI for clients, the client page for Super Admin. */
export function ownKeySettingsPath(user: AuthUser | null, clientId: string): string | null {
  if (user?.role === "SUPER_ADMIN") return `/admin/clients/${clientId}#${OWN_AI_KEY_ANCHOR}`;
  // Partners can't open either settings page.
  return user?.role === "CLIENT" ? `/account?tab=ai#${OWN_AI_KEY_ANCHOR}` : null;
}
