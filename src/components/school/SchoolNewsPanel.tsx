import { schoolApi, type SchoolNews } from "../../api/school.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { ImageField, TextField, areaClass, labelClass } from "../institute/institute-fields.tsx";
import { useSavedList } from "../temple/useSavedList.ts";
import SchoolListPanel from "./SchoolListPanel.tsx";

/** Shop → News & events. */
export default function SchoolNewsPanel({ website }: { website: WebsiteDetail }) {
  const api = schoolApi(website.id);
  const list = useSavedList<SchoolNews>(
    () => api.content().then((reply) => reply.content.news),
    (news) => api.save({ news }).then((reply) => reply.content.news),
    website.id,
  );
  return (
    <SchoolListPanel
      title="News & events"
      about="Every item is on the News & Events page, newest date first. The first three are also on Home."
      noun="news item"
      max={200}
      sortable={false}
      list={list}
      empty={() => ({ title: "", category: "News", date: "", text: "", image: { mediaId: null, url: "" } })}
      name={(item) => item.title}
      complete={(item) => Boolean(item.title.trim() && item.date)}
    >
      {(item, set) => (
        <>
          <TextField label="Title" value={item.title} onChange={(title) => set({ title })} placeholder="Annual Day 2027" />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="Date" type="date" value={item.date} onChange={(date) => set({ date })} />
            <TextField label="Category" max={40} value={item.category} onChange={(category) => set({ category })} placeholder="Event" />
          </div>
          <label className={labelClass}>
            Text
            <textarea className={areaClass} maxLength={5000} value={item.text} onChange={(e) => set({ text: e.target.value })} />
          </label>
          <ImageField clientId={website.clientId} websiteId={website.id} value={item.image} onChange={(image) => set({ image })} />
        </>
      )}
    </SchoolListPanel>
  );
}
