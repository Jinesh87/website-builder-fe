import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FolderKanban } from "lucide-react";
import { projectRunsApi } from "../../api/project-runs.ts";
import { useAuth } from "../../auth/auth-context.ts";

type Props = { websiteId: string; text: string; from: { kind: "quotation" | "order"; id: string }; /** The customer has said yes: accepted quotation, confirmed order. */ confirmed: boolean };

/**
 * On an accepted quotation or a confirmed order: starts a project from it, when the Projects app is installed
 * and it has no project yet. Shows nothing otherwise, so normal sales look the same as before.
 */
export default function StartProjectLink({ websiteId, text, from: { kind, id }, confirmed }: Props) {
  const { user } = useAuth();
  const [startable, setStartable] = useState(false);
  const wanted = Boolean(user?.client?.activeModules?.includes("projects")) && confirmed;

  useEffect(() => {
    if (!wanted) return setStartable(false);
    let cancelled = false;
    const api = projectRunsApi(websiteId);
    (kind === "order" ? api.orders(id) : api.quotations())
      .then((list) => !cancelled && setStartable(list.some((item) => item.id === id)))
      .catch(() => !cancelled && setStartable(false));
    return () => {
      cancelled = true;
    };
  }, [wanted, websiteId, kind, id]);

  if (!startable) return null;
  const to = `/projects?website=${websiteId}&section=projects&${kind === "order" ? "fromOrder" : "fromQuotation"}=${id}`;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm text-ink-body">
      <span>{text}</span>
      <Link to={to} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 font-medium text-ink hover:bg-canvas">
        <FolderKanban className="size-4" aria-hidden /> Start project
      </Link>
    </div>
  );
}
