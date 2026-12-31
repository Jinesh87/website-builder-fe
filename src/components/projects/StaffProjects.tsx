import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { myWorkApi } from "../../api/my-work.ts";
import { ListState } from "../accounts/accounts-ui.tsx";
import { useList } from "../accounts/use-list.ts";
import PageHeader from "../app/PageHeader.tsx";
import SelectInput from "../ui/SelectInput.tsx";

/** The Projects page for staff: picks the website from the ones they may work in (they can't open the websites themselves). */
export default function StaffProjects({ children }: { children: (website: { id: string }) => ReactNode }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, error } = useList(() => myWorkApi.get(), "");
  const wanted = searchParams.get("website");
  // Without one in the address: the website where they have work, else the newest.
  const website = data?.websites.find((item) => item.id === wanted) ?? data?.websites.find((item) => item.id === data.stages[0]?.website.id) ?? data?.websites[0];
  return (
    <div className="px-6 py-8 sm:px-8">
      <PageHeader
        title="Projects"
        description={website ? `Projects of ${website.name}.` : undefined}
        actions={
          website && data && data.websites.length > 1 ? (
            <SelectInput
              ariaLabel="Website"
              className="w-64"
              value={website.id}
              onChange={(id) => setSearchParams({ website: id }, { replace: true })}
              options={data.websites.map((item) => ({ value: item.id, label: item.name }))}
            />
          ) : null
        }
      />
      <div className="mt-6">
        {website ? children(website) : <ListState error={error} loading={!data && !error} empty={data ? "You don't have access to Projects. Ask the business owner to allow it on their Team page." : null} />}
      </div>
    </div>
  );
}
