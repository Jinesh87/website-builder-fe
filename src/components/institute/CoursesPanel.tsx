import { Button, Spinner } from "@heroui/react";
import { ArrowDown, ArrowUp, ChevronDown, ExternalLink, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { INSTITUTE_COURSES_MAX, emptyCourse, instituteApi, type InstituteCourse } from "../../api/institute.ts";
import type { WebsiteDetail } from "../../api/websites.ts";
import { useSavedList } from "../temple/useSavedList.ts";
import FormAlert from "../ui/FormAlert.tsx";
import { getLiveSiteUrl } from "../../utils/live-url.ts";
import CourseEditor from "./CourseEditor.tsx";
import { inr } from "./institute-fields.tsx";

const iconButton = "grid size-8 place-items-center rounded-md text-ink-muted hover:bg-canvas hover:text-ink disabled:opacity-30";

/** Shop → Courses (institute templates): each course gets its own page, its fees and its place in every course list. */
export default function CoursesPanel({ website }: { website: WebsiteDetail }) {
  const liveUrl = website.publishedAt ? getLiveSiteUrl(website.subdomain, website.customDomain) : null;
  const api = instituteApi(website.id);
  const list = useSavedList<InstituteCourse>(api.courses, api.saveCourses, website.id);
  const [open, setOpen] = useState<number | null>(null);
  // Editors keep some typed text of their own: a new version starts them afresh after saving or discarding.
  const [version, setVersion] = useState(0);
  const { draft } = list;

  if (!draft) return list.error ? <FormAlert status="danger">{list.error}</FormAlert> : <Spinner size="sm" />;

  const missing = draft.some((c) => !c.name.trim());
  const names = draft.map((c) => c.name.trim().toLowerCase());
  const duplicate = names.some((n, i) => n && names.indexOf(n) !== i);

  function moveCourse(index: number, delta: -1 | 1) {
    list.move(index, delta);
    setOpen(open === index ? index + delta : open === index + delta ? index : open);
    setVersion((v) => v + 1);
  }

  async function save() {
    await list.submit();
    setVersion((v) => v + 1);
  }

  return (
    <div className="max-w-3xl space-y-4">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-base font-semibold text-ink">Courses</h2>
        <p className="mt-1 text-sm text-ink-body">
          Each course gets its own page on the website, shows in the Courses list, Home (when featured), the footer and the
          course choices of the Apply, Enquire and Contact forms. Set its application fee, seat reservation and full fee here:
          students pay them online and every payment arrives in Orders.
        </p>
      </section>

      {draft.map((course, index) => {
        const expanded = open === index;
        return (
          <section key={`${index}-${version}`} className="rounded-xl border border-line bg-surface">
            <div className="flex items-center gap-2 p-4">
              <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => setOpen(expanded ? null : index)}>
                {course.image.url ? (
                  <img src={course.image.url} alt="" className="h-12 w-16 shrink-0 rounded-md object-cover" />
                ) : (
                  <div className="h-12 w-16 shrink-0 rounded-md bg-canvas" />
                )}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">{course.name || "New course"}</span>
                  <span className="block truncate text-xs text-ink-muted">
                    {[course.duration, `Application ${inr(course.applicationFee)}`, `Reserve ${inr(course.reservationFee)}`, `Full ${inr(course.fullFee)}`, `${course.seats} seats left`]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <ChevronDown className={`ml-auto size-4 shrink-0 text-ink-muted transition-transform ${expanded ? "rotate-180" : ""}`} />
              </button>
              {course.id && liveUrl && (
                <a href={`${liveUrl}/course-${course.id}`} target="_blank" rel="noreferrer" aria-label={`Open the ${course.name} page`} className={iconButton}>
                  <ExternalLink className="size-4" />
                </a>
              )}
              <button type="button" aria-label="Move up" className={iconButton} disabled={index === 0} onClick={() => moveCourse(index, -1)}>
                <ArrowUp className="size-4" />
              </button>
              <button type="button" aria-label="Move down" className={iconButton} disabled={index === draft.length - 1} onClick={() => moveCourse(index, 1)}>
                <ArrowDown className="size-4" />
              </button>
              <button
                type="button"
                aria-label={`Remove ${course.name || "course"}`}
                className={`${iconButton} hover:text-ed-danger`}
                onClick={() => {
                  list.change(draft.filter((_, i) => i !== index));
                  setOpen(null);
                }}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            {expanded && (
              <div className="border-t border-line p-5">
                <CourseEditor course={course} clientId={website.clientId} websiteId={website.id} onChange={(patch) => list.edit(index, patch)} />
              </div>
            )}
          </section>
        );
      })}

      <Button
        size="sm"
        variant="secondary"
        isDisabled={draft.length >= INSTITUTE_COURSES_MAX}
        onPress={() => {
          list.change([...draft, emptyCourse()]);
          setOpen(draft.length);
        }}
      >
        <Plus className="size-4" /> Add a course
      </Button>

      {list.error && <FormAlert status="danger">{list.error}</FormAlert>}
      {list.done && !list.dirty && <FormAlert status="success">Saved. The website shows the courses and their fees now.</FormAlert>}
      {missing && <p className="text-sm text-ed-danger">Every course needs a name.</p>}
      {duplicate && <p className="text-sm text-ed-danger">Two courses have the same name.</p>}
      <p className="text-xs text-ink-muted">Removing a course takes its page off the website. Its past payments stay in Orders.</p>
      <div className="flex gap-2">
        <Button onPress={save} isDisabled={!list.dirty || missing || duplicate || list.saving} isPending={list.saving}>
          Save courses
        </Button>
        <Button
          variant="ghost"
          isDisabled={!list.dirty || list.saving}
          onPress={() => {
            list.discard();
            setVersion((v) => v + 1);
          }}
        >
          Discard changes
        </Button>
      </div>
    </div>
  );
}
