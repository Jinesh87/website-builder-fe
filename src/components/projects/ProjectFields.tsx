import type { ProjectDetails } from "../../api/project-runs.ts";
import { useProjectAccess } from "./project-access.ts";
import { rupeeText } from "../accounts/accounts-draft.ts";
import { DateInput } from "../accounts/accounts-ui.tsx";
import { rupeesToPaise } from "../shop/pos/pos-cart.ts";
import TextAreaInput from "../ui/TextAreaInput.tsx";
import TextInput from "../ui/TextInput.tsx";

/** The agreed details as typed: scope, price, budget and timeline. */
export type ProjectForm = { name: string; customerName: string; customerPhone: string; customerEmail: string; scope: string; value: string; budget: string; startDate: string; deadline: string };

export const projectForm = (project: Partial<ProjectDetails> & { startDate: string }): ProjectForm => ({
  name: project.name ?? "",
  customerName: project.customerName ?? "",
  customerPhone: project.customerPhone ?? "",
  customerEmail: project.customerEmail ?? "",
  scope: project.scope ?? "",
  value: rupeeText(project.valuePaise ?? null),
  budget: rupeeText(project.budgetPaise ?? null),
  startDate: project.startDate,
  deadline: project.deadline ?? "",
});

const amount = (text: string) => (text.trim() ? rupeesToPaise(text) : null);
const trim = (text: string) => text.trim() || null;

export const readProjectForm = (form: ProjectForm): ProjectDetails => ({
  name: form.name.trim(),
  customerName: trim(form.customerName),
  customerPhone: trim(form.customerPhone),
  customerEmail: trim(form.customerEmail),
  scope: trim(form.scope),
  valuePaise: amount(form.value),
  budgetPaise: amount(form.budget),
  deadline: form.deadline || null,
});

/** What's wrong before saving, or null. */
export function projectFormProblem(form: ProjectForm): string | null {
  if (!form.name.trim()) return "Give the project a name.";
  if (form.value.trim() && amount(form.value) === null) return "Enter the agreed price in rupees.";
  if (form.budget.trim() && amount(form.budget) === null) return "Enter the budget in rupees.";
  if (!form.startDate) return "Choose the start date.";
  if (form.deadline && form.deadline < form.startDate) return "The deadline is before the start date.";
  return null;
}

/** Name, customer, scope, budget and timeline of a project. The start date is set once, when it is created. */
export default function ProjectFields({ form, onChange, isNew = false }: { form: ProjectForm; onChange: (form: ProjectForm) => void; isNew?: boolean }) {
  const { money } = useProjectAccess();
  const set = (key: keyof ProjectForm) => (value: string) => onChange({ ...form, [key]: value });
  return (
    <div className="space-y-4">
      <TextInput label="Project name" name="name" value={form.name} onChange={set("name")} placeholder="e.g. Office fit-out, MG Road" isRequired autoFocus={isNew} />
      <div className="grid gap-4 sm:grid-cols-3">
        <TextInput label="Customer" name="customerName" value={form.customerName} onChange={set("customerName")} />
        <TextInput label="Phone" name="customerPhone" type="tel" value={form.customerPhone} onChange={set("customerPhone")} />
        <TextInput label="Email" name="customerEmail" type="email" value={form.customerEmail} onChange={set("customerEmail")} />
      </div>
      <TextAreaInput label="Agreed scope" name="scope" rows={3} value={form.scope} onChange={set("scope")} placeholder="What you agreed to do" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {money && <TextInput label="Agreed price ₹" name="value" value={form.value} onChange={set("value")} description="What the customer pays." />}
        {money && <TextInput label="Budget ₹" name="budget" value={form.budget} onChange={set("budget")} description="What the job may cost you." />}
        {isNew && <DateInput label="Start date" value={form.startDate} onChange={set("startDate")} />}
        <DateInput label="Deadline" value={form.deadline} min={form.startDate} onChange={set("deadline")} />
      </div>
    </div>
  );
}
