import { useEffect, useState, type ReactNode } from "react";
import { Spinner } from "@heroui/react";
import type { LucideIcon } from "lucide-react";
import { errorMessage } from "../../api/http.ts";
import { websitesApi, type WebsiteDetail, type WebsiteSummary } from "../../api/websites.ts";
import FormAlert from "../ui/FormAlert.tsx";
import SelectInput from "../ui/SelectInput.tsx";
import PageHeader from "./PageHeader.tsx";

type Props = {
  title: string;
  /** Header text when the client has exactly one website for this feature. */
  describeOne: (websiteName: string) => string;
  /** Header text when they have several (or none). */
  describeMany: string;
  /** Shown when none of the client's websites has the feature. */
  empty: { icon: LucideIcon; title: string; text: string };
  /** From a picker hook such as useShopWebsites. */
  picker: { websites: WebsiteSummary[] | null; error: string | null; selectedId: string | null; selectWebsite: (id: string) => void };
  children: (website: WebsiteDetail, setWebsite: (website: WebsiteDetail) => void) => ReactNode;
};

/**
 * A client sidebar page for one website feature (Shop, AI Chatbot): picks one of the client's
 * websites that has it, loads that website and hands it to the feature's panel.
 */
export default function WebsiteFeaturePage({ title, describeOne, describeMany, empty, picker, children }: Props) {
  const { websites, error: listError, selectedId, selectWebsite } = picker;
  const [website, setWebsite] = useState<WebsiteDetail | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    setWebsite(null);
    setDetailError(null);
    websitesApi
      .get(selectedId)
      .then((detail) => !cancelled && setWebsite(detail))
      .catch((err: unknown) => !cancelled && setDetailError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const select = websites && websites.length > 1 && selectedId && (
    <SelectInput
      ariaLabel="Website"
      className="w-64"
      value={selectedId}
      onChange={selectWebsite}
      options={websites.map((item) => ({ value: item.id, label: item.name }))}
    />
  );
  const EmptyIcon = empty.icon;

  return (
    <div className="px-6 py-8 sm:px-8">
      <PageHeader
        title={title}
        description={websites?.length === 1 ? describeOne(websites[0].name) : describeMany}
        actions={select}
      />

      {listError && (
        <div className="mt-6 max-w-2xl">
          <FormAlert status="danger">{listError}</FormAlert>
        </div>
      )}

      {!websites && !listError && (
        <div className="grid place-items-center py-20">
          <Spinner aria-label="Loading websites" />
        </div>
      )}

      {websites?.length === 0 && (
        <section className="mt-8 rounded-xl border border-dashed border-line-strong bg-surface px-6 py-12 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand-soft text-brand">
            <EmptyIcon className="size-6" aria-hidden />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-ink">{empty.title}</h2>
          <p className="mt-1 text-sm text-ink-body">{empty.text}</p>
        </section>
      )}

      {detailError && (
        <div className="mt-6 max-w-2xl">
          <FormAlert status="danger">{detailError}</FormAlert>
        </div>
      )}

      {selectedId && !website && !detailError && (
        <div className="grid place-items-center py-20">
          <Spinner aria-label={`Loading ${title}`} />
        </div>
      )}

      {website && website.id === selectedId && <div className="mt-6">{children(website, setWebsite)}</div>}
    </div>
  );
}
