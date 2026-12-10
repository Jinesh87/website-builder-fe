import { Label, Switch } from "@heroui/react";
import { useState } from "react";
import type { InstituteCourse, SyllabusModule } from "../../api/institute.ts";
import { ImageField, LinesField, NumberField, TextField, areaClass, labelClass } from "./institute-fields.tsx";

/** "Module title: what it covers", one per line. */
const syllabusText = (list: SyllabusModule[]) => list.map((m) => (m.detail ? `${m.title}: ${m.detail}` : m.title)).join("\n");
function parseSyllabus(text: string): SyllabusModule[] {
  return text.split("\n").map((line) => {
    const at = line.indexOf(":");
    return at < 0 ? { title: line, detail: "" } : { title: line.slice(0, at), detail: line.slice(at + 1).trimStart() };
  });
}

/** Kept as typed (a trailing ":" stays while the detail is being written). */
function SyllabusField({ value, onChange }: { value: SyllabusModule[]; onChange: (v: SyllabusModule[]) => void }) {
  const [text, setText] = useState(() => syllabusText(value));
  return (
    <label className={labelClass}>
      Syllabus <span className="font-normal text-ink-muted">One module per line: “Module title: what it covers”.</span>
      <textarea
        className={areaClass}
        value={text}
        placeholder={"Foundations: colour theory, fabric study\nPattern making: blocks, darts, sleeves"}
        onChange={(e) => {
          setText(e.target.value);
          onChange(parseSyllabus(e.target.value));
        }}
      />
    </label>
  );
}

const sectionTitle = "text-xs font-semibold uppercase tracking-wide text-ink-muted";

/** Every field of one course: what the course page, course cards and fee forms show. */
export default function CourseEditor({
  course,
  clientId,
  websiteId,
  onChange,
}: {
  course: InstituteCourse;
  clientId: string;
  websiteId: string;
  onChange: (patch: Partial<InstituteCourse>) => void;
}) {
  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <p className={sectionTitle}>Basics</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Course name" value={course.name} max={120} placeholder="Fashion Designing" onChange={(name) => onChange({ name })} />
          <TextField label="Duration" value={course.duration} max={60} placeholder="12 months" onChange={(duration) => onChange({ duration })} />
          <TextField label="Eligibility" value={course.eligibility} placeholder="Class 10 pass" onChange={(eligibility) => onChange({ eligibility })} />
          <TextField label="Mode" value={course.mode} max={120} placeholder="Classroom, in-studio" onChange={(mode) => onChange({ mode })} />
        </div>
        <TextField label="Short description (course cards and under the title)" value={course.summary} max={300} onChange={(summary) => onChange({ summary })} />
        <ImageField clientId={clientId} websiteId={websiteId} value={course.image} onChange={(image) => onChange({ image })} />
        <Switch isSelected={course.featured} onChange={(featured) => onChange({ featured })}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Label className="text-sm text-ink">Show in “Featured courses” on Home</Label>
          </Switch.Content>
        </Switch>
      </div>

      <div className="space-y-3">
        <p className={sectionTitle}>Fees and seats</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField label="Application / admission fee (₹)" value={course.applicationFee} hint="Paid on the Apply page." onChange={(applicationFee) => onChange({ applicationFee })} />
          <NumberField label="Seat reservation (₹)" value={course.reservationFee} hint="Pay now to hold a seat." onChange={(reservationFee) => onChange({ reservationFee })} />
          <NumberField label="Full course fee (₹)" value={course.fullFee} onChange={(fullFee) => onChange({ fullFee })} />
          <NumberField label="Seats left" value={course.seats} max={9999} hint="Goes down by itself as students pay." onChange={(seats) => onChange({ seats })} />
        </div>
        <LinesField label="Batches (the student picks one when paying)" value={course.batches} placeholder={"January 2027 · Weekday\nJanuary 2027 · Weekend"} onChange={(batches) => onChange({ batches })} />
      </div>

      <div className="space-y-3">
        <p className={sectionTitle}>Course page</p>
        <label className={labelClass}>
          Overview
          <textarea className={areaClass} maxLength={2000} value={course.overview} onChange={(e) => onChange({ overview: e.target.value })} />
        </label>
        <LinesField label="Course objectives" value={course.objectives} onChange={(objectives) => onChange({ objectives })} />
        <SyllabusField value={course.syllabus} onChange={(syllabus) => onChange({ syllabus })} />
        <LinesField label="Learning outcomes" value={course.outcomes} onChange={(outcomes) => onChange({ outcomes })} />
        <LinesField label="Skills you will develop" value={course.skills} onChange={(skills) => onChange({ skills })} />
        <LinesField label="Practical training" value={course.practical} onChange={(practical) => onChange({ practical })} />
        <LinesField label="Career opportunities" value={course.careers} onChange={(careers) => onChange({ careers })} />
        <p className="text-xs text-ink-muted">Empty lists are hidden on the course page, with their heading.</p>
      </div>
    </div>
  );
}
