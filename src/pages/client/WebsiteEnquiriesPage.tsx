import { Spinner } from "@heroui/react";
import { Inbox } from "lucide-react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/app/PageHeader.tsx";
import WebsiteEnquiriesPanel from "../../components/enquiries/WebsiteEnquiriesPanel.tsx";
import FormAlert from "../../components/ui/FormAlert.tsx";
import SelectInput from "../../components/ui/SelectInput.tsx";
import { announceWebsiteEnquiriesChanged, useWebsiteEnquiryCounts } from "../../hooks/use-website-enquiry-counts.ts";
import { useWebsitePicker } from "../../hooks/use-website-picker.ts";

/** Browser storage for the last website picked here, so the page reopens on it. */
const SELECTED_WEBSITE_KEY = "enquiries:selectedWebsiteId";
const everyWebsite = () => true;

/**
 * Client "Enquiries" page: messages from the contact forms of one website at a time. Opens on the website
 * picked last (else the first one); the choice lives in `?website=<id>`.
 */
export default function WebsiteEnquiriesPage() {
  const { websites, error, selectedId, selectWebsite } = useWebsitePicker(SELECTED_WEBSITE_KEY, everyWebsite, "all");
  const counts = useWebsiteEnquiryCounts();

  const picker = websites && websites.length > 1 && selectedId && (
    <SelectInput
      ariaLabel="Website"
      className="w-64"
      value={selectedId}
      onChange={selectWebsite}
      options={websites.map((item) => {
        const fresh = counts.byWebsite[item.id] ?? 0;
        return { value: item.id, label: fresh > 0 ? `${item.name} (${fresh} new)` : item.name };
      })}
    />
  );

  return (
    <div className="px-6 py-8 sm:px-8">
      <PageHeader
        title="Enquiries"
        description={
          websites?.length === 1
            ? `Messages from the contact forms on ${websites[0].name}.`
            : "Messages from your websites' contact forms. Choose a website to see its enquiries."
        }
        actions={picker}
      />

      {error && (
        <div className="mt-6 max-w-2xl">
          <FormAlert status="danger">{error}</FormAlert>
        </div>
      )}

      {!websites && !error && (
        <div className="grid place-items-center py-20">
          <Spinner aria-label="Loading websites" />
        </div>
      )}

      {websites?.length === 0 && (
        <section className="mt-8 rounded-xl border border-dashed border-line-strong bg-surface px-6 py-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand-soft text-brand">
            <Inbox className="size-6" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-ink">No websites yet</h2>
          <p className="mt-1 text-sm text-ink-body">
            Messages from your website's contact form show up here. <Link to="/websites" className="font-medium text-brand hover:underline">Create a website</Link> to get started.
          </p>
        </section>
      )}

      {selectedId && (
        <div className="mt-6">
          <WebsiteEnquiriesPanel key={selectedId} websiteId={selectedId} onChanged={announceWebsiteEnquiriesChanged} />
        </div>
      )}
    </div>
  );
}
