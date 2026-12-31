import { Link } from "react-router-dom";
import { buttonVariants } from "@heroui/styles";
import { ExternalLink, Pencil } from "lucide-react";
import { websitesApi } from "../../api/websites.ts";
import { useMay } from "../../auth/use-may.ts";
import { ListState } from "../../components/accounts/accounts-ui.tsx";
import { useList } from "../../components/accounts/use-list.ts";
import PageHeader from "../../components/app/PageHeader.tsx";

/** Staff who may change the website: the company's websites, each opening in the editor. */
export default function EditWebsitePage() {
  const { data, error } = useList(() => websitesApi.list({ pageSize: 100 }), "");
  const { may } = useMay();
  return (
    <div className="px-6 py-8 sm:px-8">
      <PageHeader
        title="Edit website"
        description={may("website.publish") ? "Your changes are saved as a draft. Publish to put them live." : "Your changes are saved as a draft. The business owner puts them live."}
      />
      <section className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
        {data?.items.map((website) => (
          <div key={website.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div>
              <p className="font-medium text-ink">{website.name}</p>
              <p className="text-xs text-ink-muted">{!website.publishedAt ? "Not published yet" : website.hasUnpublishedChanges ? "Has changes that aren't live yet" : "Everything is live"}</p>
            </div>
            <div className="flex gap-2">
              <Link to={`/websites/${website.id}/preview`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                <ExternalLink className="size-4" aria-hidden /> Preview
              </Link>
              <Link to={`/websites/${website.id}/edit`} className={buttonVariants({ size: "sm" })}>
                <Pencil className="size-4" aria-hidden /> Edit
              </Link>
            </div>
          </div>
        ))}
        <ListState error={error} loading={!data && !error} empty={data?.items.length === 0 ? "No websites yet." : null} />
      </section>
    </div>
  );
}
