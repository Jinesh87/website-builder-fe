import { useState } from "react";
import { schoolApi, type SchoolClass } from "../../api/school.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { NumberField } from "../institute/institute-fields.tsx";
import { useSavedList } from "../temple/useSavedList.ts";
import { formatInr } from "../shop/shop-format.ts";
import SchoolListPanel from "./SchoolListPanel.tsx";

const MAX_FEE = 5_000_000;

/** Shop → Classes, seats & fees. The classes are the ones in the application form, so only the seats and fees change here. */
export default function SchoolClassesPanel({ website }: { website: WebsiteDetail }) {
  const api = schoolApi(website.id);
  const [taken, setTaken] = useState<Record<string, number>>({});
  const keep = (reply: Awaited<ReturnType<typeof api.content>>) => {
    setTaken(reply.taken);
    return reply.content.classes;
  };
  const list = useSavedList<SchoolClass>(() => api.content().then(keep), (classes) => api.save({ classes }).then(keep), website.id);
  return (
    <SchoolListPanel
      title="Classes, seats & fees"
      about="Seats offered in each class. An approved or confirmed admission takes one seat; the website shows the seats left, “Few seats left” and “Full” by itself. Parents pay the application fee when they apply, and the registration and admission fees together after you approve the child."
      noun="class"
      fixed
      max={40}
      list={list}
      empty={() => ({ name: "", seats: 0, applicationFee: 0, registrationFee: 0, admissionFee: 0 })}
      name={(item) => item.name}
      complete={(item) => Boolean(item.name.trim())}
    >
      {(item, set) => (
        <>
          <div className="grid items-end gap-3 sm:grid-cols-2">
            <NumberField label="Seats offered" value={item.seats} max={5000} onChange={(seats) => set({ seats })} />
            <p className="pb-2 text-sm text-ink-body">
              {taken[item.name] ?? 0} taken · {Math.max(0, item.seats - (taken[item.name] ?? 0))} left
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <NumberField label="Application fee (₹)" value={item.applicationFee} max={MAX_FEE} onChange={(applicationFee) => set({ applicationFee })} />
            <NumberField label="Registration fee (₹)" value={item.registrationFee} max={MAX_FEE} onChange={(registrationFee) => set({ registrationFee })} />
            <NumberField label="Admission fee (₹)" value={item.admissionFee} max={MAX_FEE} onChange={(admissionFee) => set({ admissionFee })} />
          </div>
          <p className="text-sm text-ink-body">
            The parent pays {formatInr(item.applicationFee * 100)} when applying and {formatInr((item.registrationFee + item.admissionFee) * 100)} after approval.
          </p>
        </>
      )}
    </SchoolListPanel>
  );
}
