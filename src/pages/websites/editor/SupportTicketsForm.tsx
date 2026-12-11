import {
  DEFAULT_SUPPORT_STEPS,
  type SupportPortalData,
  type SupportPortalPreview,
  type SupportPortalVariant,
  type SupportTicketsData,
  type SupportTicketsStep,
  type SupportTicketsVariant,
  type SupportTrackData,
  type SupportTrackVariant,
} from "../../../site-kit/support-tickets-types.ts";
import { CheckboxField, FormGroup, ItemList, SelectField, TextAreaField, TextField } from "./fields.tsx";

const DESIGN_OPTIONS: { value: SupportTicketsVariant; label: string }[] = [
  { value: "card", label: "Classic card" },
  { value: "split", label: "Split: steps beside the form" },
  { value: "help-centre", label: "Help centre: category tiles" },
  { value: "compact", label: "Compact" },
  { value: "banner", label: "Bold banner" },
];

type Props = { data: SupportTicketsData; onChange: (data: SupportTicketsData) => void };

/** Builder settings of the "Raise a ticket" section. */
export default function SupportTicketsForm({ data, onChange }: Props) {
  const set = (patch: Partial<SupportTicketsData>) => onChange({ ...data, ...patch });
  const variant = data.variant ?? "card";
  return (
    <>
      <FormGroup title="Design" description="Tickets go to Support → Tickets in your dashboard. Turn tickets on for this website there.">
        <SelectField label="Design" value={variant} options={DESIGN_OPTIONS} onChange={(next) => set({ variant: next })} />
      </FormGroup>
      <FormGroup title="Text">
        <TextField label="Heading" value={data.heading ?? ""} onChange={(heading) => set({ heading })} maxLength={120} />
        <TextAreaField label="Intro" value={data.text ?? ""} onChange={(text) => set({ text })} rows={3} maxLength={400} />
        <TextField label="Button label" value={data.submitLabel ?? ""} onChange={(submitLabel) => set({ submitLabel })} maxLength={40} />
      </FormGroup>
      {variant === "split" && <SplitFields data={data} set={set} />}
      {variant === "help-centre" && (
        <FormGroup title="Category tiles" description="One tile per ticket category of this website (Support → Tickets → Website settings).">
          <TextField
            label="Line above the tiles"
            value={data.tilesHeading ?? ""}
            onChange={(tilesHeading) => set({ tilesHeading })}
            maxLength={120}
            placeholder="What do you need help with?"
          />
          <TextField
            label="Last tile (no category)"
            value={data.otherTileLabel ?? ""}
            onChange={(otherTileLabel) => set({ otherTileLabel })}
            maxLength={40}
            placeholder="Something else"
          />
        </FormGroup>
      )}
      <FormGroup title="After sending">
        <TextField
          label="Thank-you heading"
          value={data.successHeading ?? ""}
          onChange={(successHeading) => set({ successHeading })}
          maxLength={80}
          hint="Shown with the ticket number, e.g. “Ticket received · ABC-1001”."
        />
        <TextAreaField label="Thank-you text" value={data.successText ?? ""} onChange={(successText) => set({ successText })} rows={2} maxLength={300} />
        <CheckboxField
          label="Show a “See My tickets” link"
          checked={data.showMyTicketsLink !== false}
          onChange={(showMyTicketsLink) => set({ showMyTicketsLink })}
        />
      </FormGroup>
    </>
  );
}

function SplitFields({ data, set }: { data: SupportTicketsData; set: (patch: Partial<SupportTicketsData>) => void }) {
  const steps = data.steps?.length ? data.steps : DEFAULT_SUPPORT_STEPS;
  return (
    <>
      <FormGroup title="How it works">
        <TextField label="Title" value={data.stepsHeading ?? ""} onChange={(stepsHeading) => set({ stepsHeading })} maxLength={80} placeholder="How it works" />
        <ItemList<SupportTicketsStep>
          label="Steps"
          items={steps}
          max={5}
          onChange={(next) => set({ steps: next })}
          create={() => ({ title: "New step", text: "" })}
          itemTitle={(step) => step.title}
          addLabel="Add step"
          renderItem={(step, update) => (
            <>
              <TextField label="Title" value={step.title} onChange={(title) => update({ ...step, title })} maxLength={80} />
              <TextAreaField label="Text" value={step.text ?? ""} onChange={(text) => update({ ...step, text })} rows={2} maxLength={200} />
            </>
          )}
        />
      </FormGroup>
      <FormGroup title="Other ways to reach you" description="Shown under the steps. Leave empty to hide.">
        <TextField label="Email" value={data.contactEmail ?? ""} onChange={(contactEmail) => set({ contactEmail })} maxLength={120} />
        <TextField label="Phone" value={data.contactPhone ?? ""} onChange={(contactPhone) => set({ contactPhone })} maxLength={40} />
        <TextField label="Hours" value={data.hours ?? ""} onChange={(hours) => set({ hours })} maxLength={80} placeholder="Mon–Sat, 9am–6pm" />
      </FormGroup>
    </>
  );
}

const TRACK_OPTIONS: { value: SupportTrackVariant; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "brand", label: "Brand colour" },
];

/** Builder settings of the "Track my tickets" band. */
export function SupportTrackForm({ data, onChange }: { data: SupportTrackData; onChange: (data: SupportTrackData) => void }) {
  const set = (patch: Partial<SupportTrackData>) => onChange({ ...data, ...patch });
  return (
    <FormGroup title="Track my tickets" description="The button opens My tickets in the visitor's account.">
      <SelectField label="Design" value={data.variant ?? "light"} options={TRACK_OPTIONS} onChange={(variant) => set({ variant })} />
      <TextField label="Heading" value={data.heading ?? ""} onChange={(heading) => set({ heading })} maxLength={120} />
      <TextAreaField label="Text" value={data.text ?? ""} onChange={(text) => set({ text })} rows={2} maxLength={300} />
      <TextField label="Button label" value={data.buttonLabel ?? ""} onChange={(buttonLabel) => set({ buttonLabel })} maxLength={40} />
    </FormGroup>
  );
}

const PORTAL_DESIGNS: { value: SupportPortalVariant; label: string }[] = [
  { value: "classic", label: "Classic: one centred card" },
  { value: "dashboard", label: "Dashboard: counts and filter tabs" },
  { value: "sidebar", label: "Sidebar: list beside the conversation" },
  { value: "timeline", label: "Timeline: progress and latest reply" },
  { value: "minimal", label: "Minimal: plain list" },
];

const PORTAL_STATES: { value: SupportPortalPreview; label: string }[] = [
  { value: "signin", label: "Sign in: enter email" },
  { value: "code", label: "Sign in: enter the code" },
  { value: "list", label: "Signed in: ticket list" },
  { value: "ticket", label: "Signed in: one ticket open" },
  { value: "new", label: "Signed in: raising a ticket" },
];

/** Builder settings of the Support portal (sign in with an emailed code, then My tickets). */
export function SupportPortalForm({ data, onChange }: { data: SupportPortalData; onChange: (data: SupportPortalData) => void }) {
  const set = (patch: Partial<SupportPortalData>) => onChange({ ...data, ...patch });
  return (
    <>
      <FormGroup
        title="Design"
        description="Visitors sign in with a code we email them (no password, separate from shop accounts) and see every ticket raised with that email. Keep this page at /my-tickets: emails and “My tickets” links go there."
      >
        <SelectField label="Design" value={data.variant ?? "classic"} options={PORTAL_DESIGNS} onChange={(variant) => set({ variant })} />
        <SelectField
          label="Show in editor"
          value={data.preview ?? "list"}
          options={PORTAL_STATES}
          onChange={(preview) => set({ preview })}
          hint="Only changes what you see here, with sample tickets. Visitors always see the real state."
        />
      </FormGroup>
      <FormGroup title="Text">
        <TextField label="Heading" value={data.heading ?? ""} onChange={(heading) => set({ heading })} maxLength={120} placeholder="My tickets" />
        <TextAreaField label="Intro" value={data.text ?? ""} onChange={(text) => set({ text })} rows={2} maxLength={300} />
      </FormGroup>
      <FormGroup title="Sign-in step">
        <TextField
          label="Heading"
          value={data.signInHeading ?? ""}
          onChange={(signInHeading) => set({ signInHeading })}
          maxLength={120}
          placeholder="Sign in to see your tickets"
        />
        <TextAreaField label="Text" value={data.signInText ?? ""} onChange={(signInText) => set({ signInText })} rows={3} maxLength={300} />
      </FormGroup>
    </>
  );
}
