import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { useMay } from "../../auth/use-may.ts";

/** A link to Accounts → Settings. Works on the client's own Accounts page and on the Super Admin's view of a website alike. */
export default function SettingsLink({ children = "Accounts settings" }: { children?: ReactNode }) {
  const location = useLocation();
  const { isStaff } = useMay();
  const params = new URLSearchParams(location.search);
  params.set("section", "settings");
  // The settings are the owner's.
  if (isStaff) return <>{children}</>;
  return (
    <Link to={`${location.pathname}?${params.toString()}`} className="font-medium text-brand underline">
      {children}
    </Link>
  );
}

/** What is still to be set in the settings, and shows on what is being made. */
export function SettingsHints({ kind, gstin, canPay }: { kind: "invoice" | "quotation"; gstin: string | null; canPay: boolean }) {
  const missing = [!gstin && "your GSTIN", kind === "invoice" && !canPay && "how customers can pay (bank or UPI)"].filter(Boolean) as string[];
  if (missing.length === 0) return null;
  const list = missing.join(" and ");
  const many = missing.length > 1;
  return (
    <>
      {`${list[0]!.toUpperCase()}${list.slice(1)} ${many ? "aren't" : "isn't"} set, so ${many ? "they" : "it"} won't be on the ${kind}. Add ${many ? "them" : "it"} in `}
      <SettingsLink />.
    </>
  );
}
