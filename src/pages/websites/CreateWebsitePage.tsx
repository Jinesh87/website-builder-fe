import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Button, Spinner } from "@heroui/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  FileCode2,
  LayoutTemplate,
  MousePointerClick,
  Trash2,
  Upload,
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { adminClientsApi, type Client } from "../../api/admin-clients.ts";
import { ApiError, errorMessage } from "../../api/http.ts";
import {
  websitesApi,
  MAX_BRIEF_IMAGES,
  MAX_GENERATED_PAGES,
  type CreateWebsiteInput,
  type GenerationTone,
  type ThemeOption,
  type WebsiteDetail,
  type WebsiteTemplate,
} from "../../api/websites.ts";
import {
  adminQuestionnairesApi,
  type Questionnaire,
} from "../../features/questionnaire/api.ts";
import { useAuth } from "../../auth/auth-context.ts";
import { validateEmail } from "../../auth/validation.ts";
import { AiSparklesIcon } from "../../components/icons/AiSparklesIcon.tsx";
import AiBriefStep, {
  EMPTY_AI_BRIEF,
  validateAiBrief,
  type AiBrief,
  type AiBriefErrors,
} from "../../components/websites/AiBriefStep.tsx";
import CommonModal from "../../components/ui/CommonModal.tsx";
import FormAlert from "../../components/ui/FormAlert.tsx";
import SelectInput, {
  type SelectOption,
} from "../../components/ui/SelectInput.tsx";
import TextAreaInput from "../../components/ui/TextAreaInput.tsx";
import TextInput from "../../components/ui/TextInput.tsx";
import TemplateThumbnail from "../../components/websites/TemplateThumbnail.tsx";
import {
  IMPORT_FORM_RULES,
  IMPORT_MARKER_RULES,
  IMPORT_MARKUP_COPY_TEXT,
  IMPORT_MARKUP_SUMMARY,
  IMPORT_MENU_CSS,
  IMPORT_MENU_RULES,
  IMPORT_MARKUP_TEMPLATE,
  IMPORT_SECTION_TYPES,
} from "../../features/websites/importHtmlConvention.ts";
import { getTemplateKey } from "../../site-kit/templates/index.ts";
import { resolveTemplateKey } from "../../site-kit/templates/template-key-aliases.ts";
import {
  convertDraftToBuilder,
  convertImportedSection,
  extractImportedContent,
  suggestSectionTypes,
} from "../../site-kit/imported-html-convert.ts";
import type { SectionOf } from "../../site-kit/types.ts";
import { draftFromWebsite, toSaveInput } from "./editor/editor-state.ts";
import { getTemplateDisplayId } from "../marketing/use-gallery-templates.ts";

type Step = 1 | 2 | 3 | 4;

type InfoForm = {
  name: string;
  businessName: string;
  websiteType: string;
  industry: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  description: string;
};

type InfoErrors = Partial<Record<keyof InfoForm | "clientId", string>>;

export type CreatedState = { created?: boolean };

type BuilderMode = "MANUAL" | "AI" | "IMPORT";

const STEPS: Record<BuilderMode, { step: Step; label: string }[]> = {
  MANUAL: [
    { step: 1, label: "Builder type" },
    { step: 2, label: "Website info" },
    { step: 3, label: "Theme selection" },
    { step: 4, label: "Template selection" },
  ],
  AI: [
    { step: 1, label: "Builder type" },
    { step: 2, label: "Website info" },
    { step: 3, label: "Describe it" },
    { step: 4, label: "AI builds it" },
  ],
  IMPORT: [
    { step: 1, label: "Builder type" },
    { step: 2, label: "Website info" },
    { step: 3, label: "Upload HTML" },
  ],
};

const WEBSITE_TYPES: SelectOption<string>[] = [
  { value: "", label: "Select a type" },
  { value: "Business / Services", label: "Business / Services" },
  { value: "Agency", label: "Agency" },
  { value: "Portfolio", label: "Portfolio" },
  { value: "Restaurant / Café", label: "Restaurant / Café" },
  { value: "Retail / Shop", label: "Retail / Shop" },
  { value: "Personal", label: "Personal" },
  { value: "Other", label: "Other" },
];

const PHONE_PATTERN = /^\+?[0-9 ()-]{7,20}$/;
const INFO_FIELDS = new Set<string>([
  "name",
  "businessName",
  "websiteType",
  "industry",
  "contactEmail",
  "contactPhone",
  "address",
  "description",
  "clientId",
]);

/** Mirrors the backend length limits for the optional text fields. */
const MAX_LENGTHS = {
  businessName: 160,
  industry: 80,
  contactEmail: 255,
  description: 2000,
} as const;

function tooLong(
  value: string,
  max: number,
  label: string,
): string | undefined {
  return value.trim().length > max
    ? `${label} must be at most ${max} characters`
    : undefined;
}

function validateInfo(
  form: InfoForm,
  needsClient: boolean,
  clientId: string,
): InfoErrors {
  const name = form.name.trim();
  const contactEmail = form.contactEmail.trim();
  const contactPhone = form.contactPhone.trim();

  return {
    clientId:
      needsClient && !clientId
        ? "Choose the client this website is for"
        : undefined,
    name: !name
      ? "Website name is required"
      : name.length < 2
        ? "Website name must be at least 2 characters"
        : tooLong(name, 120, "Website name"),
    businessName: tooLong(
      form.businessName,
      MAX_LENGTHS.businessName,
      "Business name",
    ),
    industry: tooLong(form.industry, MAX_LENGTHS.industry, "Industry"),
    contactEmail: contactEmail
      ? (validateEmail(contactEmail) ??
        tooLong(contactEmail, MAX_LENGTHS.contactEmail, "Contact email"))
      : undefined,
    contactPhone:
      contactPhone && !PHONE_PATTERN.test(contactPhone)
        ? "Enter a valid phone number"
        : undefined,
    description: tooLong(
      form.description,
      MAX_LENGTHS.description,
      "Business description",
    ),
  };
}

function optional(value: string): string | undefined {
  return value.trim() || undefined;
}

function styleToTone(style?: string): GenerationTone | "" {
  switch (style) {
    case "Modern":
      return "minimal";
    case "Corporate":
    case "Classic":
      return "professional";
    case "Bold":
      return "bold";
    case "Vintage":
      return "luxury";
    case "You choose":
    default:
      return "";
  }
}

const QUESTIONNAIRE_WEBSITE_TYPES: Record<string, string> = {
  "Restaurant / Café": "Restaurant / Café",
  "Shop / Store": "Retail / Shop",
  "Services / Agency": "Agency",
  "Photo / Video / Events": "Portfolio",
  Portfolio: "Portfolio",
  Other: "Other",
};

function questionnaireWebsiteType(businessType?: string): string {
  if (!businessType) return "";
  return QUESTIONNAIRE_WEBSITE_TYPES[businessType] ?? "Business / Services";
}

/** The AI brief and website description share the 2000-character backend limit. */
const BRIEF_MAX_LENGTH = 2000;

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function answersToPrompt(q: Questionnaire): string {
  const a = q.answers;
  const parts: string[] = [];
  const style = a?.style && a.style !== "You choose" ? `${a.style.toLowerCase()} ` : "";
  parts.push(`Build a ${style}website for ${q.businessName}.`);
  if (a?.businessType) parts.push(`Business type: ${a.businessType}.`);
  if (a?.look || a?.palette) {
    parts.push(`Design preference: ${a.look ? `${a.look} look` : ""}${a.look && a.palette ? ", " : ""}${a.palette ? `${a.palette} colour palette` : ""}.`);
  }
  if (a?.features && a.features.length > 0) {
    parts.push(`Key features needed: ${a.features.join(", ")}.`);
  }

  const contact: string[] = [];
  if (a?.reach?.call?.enabled) contact.push(`a call button (${a.reach.call.differentContact || q.phone})`);
  if (a?.reach?.whatsapp?.enabled) contact.push(`a WhatsApp button (${a.reach.whatsapp.differentContact || q.phone})`);
  if (a?.reach?.enquiryForm?.enabled) contact.push("an enquiry form");
  if (a?.reach?.mapLocation?.enabled) contact.push("a map with the location");
  if (contact.length > 0) parts.push(`Visitors should reach the business through ${contact.join(", ")}.`);
  if (a?.reach?.socialLinks && a.reach.socialLinks.length > 0) {
    parts.push(`Link to their social profiles: ${a.reach.socialLinks.join(", ")}.`);
  }

  if (a?.text === "You write it") parts.push("Write all the website copy.");
  if (a?.photos === "Stock") parts.push("Use stock-style imagery.");
  if (a?.logo === "Use my name") parts.push("Use the business name as a text logo.");
  if (q.notes) parts.push(`Client notes: ${q.notes}`);
  return clip(parts.join(" "), BRIEF_MAX_LENGTH);
}

export default function CreateWebsitePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isAdmin = user?.role === "SUPER_ADMIN";
  const backTo = isAdmin ? "/admin/websites" : "/websites";

  const rawRequested = resolveTemplateKey(searchParams.get("templateKey") ?? "");
  const requestedThemeParam = searchParams.get("themeId") ?? "";
  const questionnaireId = searchParams.get("questionnaireId");
  const [requestedTemplateKey] = useState(
    () => getTemplateKey(rawRequested) ?? rawRequested,
  );
  const [step, setStep] = useState<Step>(() =>
    searchParams.get("templateKey") || questionnaireId ? 2 : 1,
  );
  const [mode, setMode] = useState<BuilderMode>(() => {
    const builder = searchParams.get("builder") ?? searchParams.get("mode");
    if (builder === "import") return "IMPORT";
    if (builder === "ai" || Boolean(questionnaireId)) return "AI";
    return "MANUAL";
  });
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importFileError, setImportFileError] = useState<string | null>(null);
  const [importMode, setImportMode] = useState<"exact" | "builder">("exact");
  const [importRulesCopied, setImportRulesCopied] = useState(false);
  const [aiBrief, setAiBrief] = useState<AiBrief>(EMPTY_AI_BRIEF);
  const [aiErrors, setAiErrors] = useState<AiBriefErrors>({});
  const [form, setForm] = useState<InfoForm>({
    name: "",
    businessName: user?.client?.businessName ?? "",
    websiteType: "",
    industry: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
    description: "",
  });
  const [errors, setErrors] = useState<InfoErrors>({});
  const [clientId, setClientId] = useState(searchParams.get("clientId") ?? "");
  const [clients, setClients] = useState<Client[] | null>(null);

  const [templates, setTemplates] = useState<WebsiteTemplate[] | null>(null);
  const [themes, setThemes] = useState<ThemeOption[] | null>(null);
  const [category, setCategory] = useState("All");
  /** Empty = start blank. */
  const [templateKey, setTemplateKey] = useState(requestedTemplateKey);
  const [themeId, setThemeId] = useState(requestedThemeParam);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [templateToDelete, setTemplateToDelete] =
    useState<WebsiteTemplate | null>(null);
  const [isDeletingTemplate, setIsDeletingTemplate] = useState(false);
  const [deleteTemplateError, setDeleteTemplateError] = useState<string | null>(
    null,
  );

  // A Super Admin sees the selected client's own templates next to the platform ones.
  const templateOwner = isAdmin ? clientId || undefined : undefined;
  useEffect(() => {
    let cancelled = false;
    websitesApi
      .templates(templateOwner)
      .then((loaded) => {
        if (cancelled) return;
        setTemplates(loaded);
        const requested = loaded.find(
          (template) =>
            template.key === requestedTemplateKey ||
            (rawRequested && template.key === getTemplateKey(rawRequested)),
        );
        setTemplateKey(
          (current) =>
            requested?.key ??
            (loaded.some((candidate) => candidate.key === current)
              ? current
              : ""),
        );
        if (requestedThemeParam) {
          setThemeId(requestedThemeParam);
        } else if (requested?.themeId && !requested.isCustom) {
          setThemeId((current) => current || requested.themeId || "");
        }
        if (requested?.name) {
          setForm((prev) => ({
            ...prev,
            name: prev.name || requested.name,
            websiteType: prev.websiteType || requested.category || "",
          }));
        }
      })
      .catch((err: unknown) => !cancelled && setLoadError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [templateOwner, requestedTemplateKey, rawRequested]);

  useEffect(() => {
    if (!questionnaireId) return;
    let cancelled = false;
    adminQuestionnairesApi
      .get(questionnaireId)
      .then((detail) => {
        if (cancelled) return;
        const q = detail.questionnaire;
        const { assets } = detail;
        if (q.clientId && !clientId) {
          setClientId(q.clientId);
        }
        setForm((prev) => ({
          ...prev,
          name: prev.name || q.businessName,
          businessName: prev.businessName || q.businessName,
          websiteType: prev.websiteType || questionnaireWebsiteType(q.answers?.businessType),
          industry: prev.industry || q.answers?.businessType || "",
          contactEmail: prev.contactEmail || q.email || "",
          contactPhone: prev.contactPhone || q.phone || "",
          description: prev.description || clip(q.notes ?? "", MAX_LENGTHS.description),
        }));

        const chosenThemeId = assets.theme?.id ?? "";
        if (assets.template) {
          // A chosen template is copied as-is, which only the manual builder does.
          setMode("MANUAL");
          setTemplateKey(assets.template.key);
          setThemeId(chosenThemeId || assets.template.themeId || "");
          return;
        }

        if (chosenThemeId) setThemeId(chosenThemeId);
        setAiBrief((prev) => ({
          ...prev,
          prompt: prev.prompt || answersToPrompt(q),
          pages:
            q.answers?.pages && q.answers.pages.length > 0
              ? q.answers.pages
                  .filter((p) => p.toLowerCase() !== "home")
                  .slice(0, MAX_GENERATED_PAGES - 1)
              : prev.pages,
          tone: q.answers?.style ? styleToTone(q.answers.style) : prev.tone,
          themeId: prev.themeId || chosenThemeId,
          images:
            prev.images.length > 0
              ? prev.images
              : assets.files.filter((file) => file.kind === "IMAGE").slice(0, MAX_BRIEF_IMAGES),
          logo: prev.logo ?? assets.logo,
        }));
      })
      .catch((err: unknown) => !cancelled && setLoadError(errorMessage(err)));
    return () => {
      cancelled = true;
    };
  }, [questionnaireId, clientId]);

  useEffect(() => {
    let cancelled = false;
    websitesApi
      .themes()
      .then((loaded) => {
        if (cancelled) return;
        setThemes(loaded);
        setThemeId((current) => current || loaded[0]?.id || "");
      })
      .catch((err: unknown) => !cancelled && setLoadError(errorMessage(err)));
    if (isAdmin) {
      adminClientsApi
        .list({ pageSize: 100 })
        .then((result) => !cancelled && setClients(result.items))
        .catch((err: unknown) => !cancelled && setLoadError(errorMessage(err)));
    }
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const selectedClient = clients?.find((client) => client.id === clientId);
  const clientLabel = isAdmin
    ? (selectedClient?.businessName ?? "Not selected")
    : (user?.client?.businessName ?? "");

  const myTemplates = (templates ?? []).filter((template) => template.isCustom);
  const selectedTemplate = templates?.find(
    (template) => template.key === templateKey,
  );
  const selectedTheme = themes?.find((theme) => theme.id === themeId);
  const platformTemplates = useMemo(
    () => (templates ?? []).filter((template) => !template.isCustom),
    [templates],
  );
  const categories = useMemo(
    () => [
      "All",
      ...new Set(platformTemplates.map((template) => template.category)),
    ],
    [platformTemplates],
  );
  const visibleTemplates = platformTemplates.filter(
    (template) => category === "All" || template.category === category,
  );

  function openTemplateDelete(template: WebsiteTemplate) {
    setDeleteTemplateError(null);
    setTemplateToDelete(template);
  }

  function closeTemplateDelete() {
    if (isDeletingTemplate) return;
    setTemplateToDelete(null);
    setDeleteTemplateError(null);
  }

  async function handleTemplateDeleteConfirm() {
    if (!templateToDelete) return;
    const template = templateToDelete;
    setIsDeletingTemplate(true);
    setDeleteTemplateError(null);
    try {
      await websitesApi.deleteTemplate(template.id);
      setTemplates(
        (current) =>
          current?.filter((candidate) => candidate.id !== template.id) ?? null,
      );
      if (templateKey === template.key) setTemplateKey("");
      setTemplateToDelete(null);
    } catch (err) {
      setDeleteTemplateError(errorMessage(err));
    } finally {
      setIsDeletingTemplate(false);
    }
  }

  const clientOptions: SelectOption<string>[] = [
    { value: "", label: clients ? "Select a client" : "Loading clients…" },
    ...(clients ?? []).map((client) => {
      const login = client.owner?.username
        ? `@${client.owner.username}`
        : client.owner?.email;
      return {
        value: client.id,
        label: login
          ? `${client.businessName} (${login})`
          : client.businessName,
      };
    }),
  ];

  function update<K extends keyof InfoForm>(key: K) {
    return (value: InfoForm[K]) =>
      setForm((current) => ({ ...current, [key]: value }));
  }

  function continueFromInfo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateInfo(form, isAdmin, clientId);
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    setStep(3);
  }

  function chooseTemplate(template: WebsiteTemplate | null) {
    setTemplateKey(template?.key ?? "");
    if (template?.isCustom) setThemeId("");
    else if (!themeId) setThemeId(template?.themeId ?? themes?.[0]?.id ?? "");
  }

  function infoInput(): CreateWebsiteInput {
    return {
      ...(isAdmin ? { clientId } : {}),
      name: form.name.trim(),
      businessName: optional(form.businessName),
      websiteType: optional(form.websiteType),
      industry: optional(form.industry),
      description: optional(form.description),
      contactEmail: optional(form.contactEmail),
      contactPhone: optional(form.contactPhone),
      address: optional(form.address),
    };
  }

  async function createDraft() {
    await submit(() =>
      websitesApi.create({
        ...infoInput(),
        ...(templateKey ? { templateKey } : {}),
        ...(themeId ? { themeId } : {}),
      }),
    );
  }

  async function generateWithAi() {
    const nextErrors = validateAiBrief(aiBrief);
    setAiErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    await submit(() =>
      websitesApi.createWithAi({
        ...infoInput(),
        prompt: aiBrief.prompt.trim(),
        pages: ["Home", ...aiBrief.pages],
        ...(aiBrief.tone ? { tone: aiBrief.tone } : {}),
        ...(aiBrief.themeId ? { themeId: aiBrief.themeId } : {}),
        ...(aiBrief.images.length > 0
          ? { mediaIds: aiBrief.images.map((image) => image.id) }
          : {}),
        ...(aiBrief.logo ? { logoMediaId: aiBrief.logo.id } : {}),
      }),
    );
  }

  function acceptImportFile(file: File | null) {
    setImportFileError(null);
    if (!file) {
      setImportFile(null);
      return;
    }
    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".html") && !lower.endsWith(".htm") && !lower.endsWith(".zip")) {
      setImportFile(null);
      setImportFileError("Upload a .html file or a .zip folder.");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setImportFile(null);
      setImportFileError("File must be under 50 MB.");
      return;
    }
    setImportFile(file);
  }

  async function importFromHtml() {
    if (!importFile) {
      setImportFileError("Choose a .html or .zip file to import.");
      return;
    }
    await submit(async () => {
      const website = await websitesApi.importHtml({
        ...infoInput(),
        ...(themeId ? { themeId } : {}),
        file: importFile,
      });
      if (importMode === "builder") await convertImportToBuilder(website);
      return website;
    });
  }

  /** "Builder sections" mode: every imported block (and the library copies) becomes a native section. */
  async function convertImportToBuilder(website: WebsiteDetail) {
    const { draft } = convertDraftToBuilder(draftFromWebsite(website));
    await websitesApi.saveDraft(website.id, toSaveInput(draft, website.draft.draftUpdatedAt));
    try {
      // Only this import's library entries; blocks from other imports are left alone.
      const saved = await websitesApi.savedSections(website.id);
      for (const entry of saved) {
        if (entry.sourceWebsiteId !== website.id || entry.section.type !== "imported_html") continue;
        const imported = entry.section as SectionOf<"imported_html">;
        const type = suggestSectionTypes(extractImportedContent(imported.data.html || ""))[0] ?? "text";
        // Delete first: the library has a size limit.
        await websitesApi.deleteSavedSection(website.id, entry.id);
        await websitesApi.saveSection(website.id, {
          name: entry.name,
          section: convertImportedSection(imported, type),
          fromWebsite: true,
        });
      }
    } catch {
      // The library is a convenience; the site itself is already converted.
    }
  }

  async function submit(create: () => Promise<{ id: string }>) {
    setCreating(true);
    setSubmitError(null);
    try {
      const website = await create();
      if (questionnaireId) {
        try {
          await adminQuestionnairesApi.update(questionnaireId, {
            websiteId: website.id,
            status: "WEBSITE_CREATED",
          });
        } catch {
          // Non-blocking
        }
      }
      navigate(`/websites/${website.id}/edit`, {
        replace: true,
        state: { created: true } satisfies CreatedState,
      });
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldErrors: InfoErrors =
          err.code === "CLIENT_REQUIRED" || err.code === "CLIENT_NOT_FOUND"
            ? { clientId: err.message }
            : err.fieldErrors();
        if (Object.keys(fieldErrors).some((field) => INFO_FIELDS.has(field))) {
          setErrors(fieldErrors);
          setStep(2);
        }
        const briefErrors = err.fieldErrors();
        if (briefErrors.prompt || briefErrors.pages)
          setAiErrors({ prompt: briefErrors.prompt, pages: briefErrors.pages });
      }
      setSubmitError(errorMessage(err));
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-6 py-3">
        <Link
          to={backTo}
          className="inline-flex items-center gap-1 text-sm text-brand hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden />{" "}
          {isAdmin ? "All websites" : "My websites"}
        </Link>
        <h1 className="text-sm font-semibold text-ink">Create a new website</h1>
        <p className="text-sm text-ink-body">
          Client: <span className="font-medium text-ink">{clientLabel}</span>
        </p>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-8">
        <ol
          className="grid grid-cols-2 gap-2 sm:grid-cols-4"
          aria-label="Steps"
        >
          {STEPS[mode].map(({ step: number, label }) => {
            const done = number < step;
            const current = number === step;
            return (
              <li
                key={number}
                aria-current={current ? "step" : undefined}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                  current
                    ? "border-brand bg-brand-soft font-medium text-brand"
                    : "border-line bg-surface text-ink-body"
                }`}
              >
                <span
                  className={`grid size-5 shrink-0 place-items-center rounded-full text-ed-2xs font-semibold ${
                    done
                      ? "bg-brand text-white"
                      : current
                        ? "bg-brand text-white"
                        : "bg-canvas text-ink-muted"
                  }`}
                >
                  {done ? <Check className="size-3" aria-hidden /> : number}
                </span>
                {label}
              </li>
            );
          })}
        </ol>

        {loadError && (
          <div className="mt-6">
            <FormAlert status="danger">{loadError}</FormAlert>
          </div>
        )}

        {step === 1 && (
          <section className="mt-6 rounded-xl border border-line bg-surface p-6">
            <h2 className="text-lg font-semibold text-ink">
              How do you want to build it?
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <button
                type="button"
                aria-pressed={mode === "MANUAL"}
                onClick={() => setMode("MANUAL")}
                className={`rounded-lg border-2 p-5 text-left transition-colors ${
                  mode === "MANUAL"
                    ? "border-brand bg-brand-soft/40"
                    : "border-line hover:border-line-strong"
                }`}
              >
                <span className="flex items-center justify-between">
                  <MousePointerClick
                    className="size-5 text-brand"
                    aria-hidden
                  />
                  {mode === "MANUAL" && (
                    <span className="rounded-full bg-brand px-2 py-0.5 text-ed-2xs font-medium text-white">
                      Selected
                    </span>
                  )}
                </span>
                <span className="mt-3 block font-medium text-ink">
                  Manual Website Builder
                </span>
                <span className="mt-1 block text-sm text-ink-body">
                  Build your own pages from ready-made sections, or start from a
                  template. Change anything later.
                </span>
              </button>
              <button
                type="button"
                aria-pressed={mode === "AI"}
                onClick={() => setMode("AI")}
                className={`rounded-lg border-2 p-5 text-left transition-colors ${
                  mode === "AI"
                    ? "border-brand bg-brand-soft/40"
                    : "border-line hover:border-line-strong"
                }`}
              >
                <span className="flex items-center justify-between">
                  <AiSparklesIcon
                    className="size-6"
                    variant="glossy"
                    glow
                    aria-hidden
                  />
                  {mode === "AI" && (
                    <span className="rounded-full bg-brand px-2 py-0.5 text-ed-2xs font-medium text-white">
                      Selected
                    </span>
                  )}
                </span>
                <span className="mt-3 block font-medium text-ink">
                  AI Website Builder
                </span>
                <span className="mt-1 block text-sm text-ink-body">
                  Describe your website in a prompt. AI creates an editable
                  draft you can change any time.
                </span>
              </button>
              <button
                type="button"
                aria-pressed={mode === "IMPORT"}
                onClick={() => setMode("IMPORT")}
                className={`rounded-lg border-2 p-5 text-left transition-colors ${
                  mode === "IMPORT"
                    ? "border-brand bg-brand-soft/40"
                    : "border-line hover:border-line-strong"
                }`}
              >
                <span className="flex items-center justify-between">
                  <FileCode2 className="size-5 text-brand" aria-hidden />
                  {mode === "IMPORT" && (
                    <span className="rounded-full bg-brand px-2 py-0.5 text-ed-2xs font-medium text-white">
                      Selected
                    </span>
                  )}
                </span>
                <span className="mt-3 block font-medium text-ink">
                  Import HTML
                </span>
                <span className="mt-1 block text-sm text-ink-body">
                  Upload any HTML site (.html or .zip). Keep its exact look and edit
                  text and images, or turn it into builder sections.
                </span>
              </button>
            </div>
            <div className="mt-6 flex justify-end border-t border-line pt-5">
              <Button onPress={() => setStep(2)} className="font-medium">
                <span>Continue: website info</span>
                <ArrowRight className="size-4" aria-hidden />
              </Button>
            </div>
          </section>
        )}

        {step === 2 && (
          <form
            onSubmit={continueFromInfo}
            noValidate
            className="mt-6 rounded-xl border border-line bg-surface p-6"
          >
            <h2 className="text-lg font-semibold text-ink">
              Website information
            </h2>
            <p className="mt-1 text-sm text-ink-body">
              You can change all of this later in website settings.
            </p>

            {isAdmin && (
              <div className="mt-5 max-w-sm">
                <SelectInput
                  label="Client"
                  value={clientId}
                  onChange={setClientId}
                  options={clientOptions}
                  error={errors.clientId}
                  isRequired
                />
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <TextInput
                label="Website name"
                name="name"
                value={form.name}
                onChange={update("name")}
                error={errors.name}
                placeholder="e.g. Main website"
                autoFocus
                isRequired
              />
              <TextInput
                label="Business name (optional)"
                name="businessName"
                value={form.businessName}
                onChange={update("businessName")}
                error={errors.businessName}
                description="Shown in the header and footer."
              />
              <SelectInput
                label="Website type (optional)"
                value={form.websiteType}
                onChange={update("websiteType")}
                options={WEBSITE_TYPES}
              />
              <TextInput
                label="Industry (optional)"
                name="industry"
                value={form.industry}
                onChange={update("industry")}
                error={errors.industry}
              />
              <TextInput
                label="Contact email (optional)"
                name="contactEmail"
                type="email"
                placeholder="hello@business.com"
                value={form.contactEmail}
                onChange={update("contactEmail")}
                error={errors.contactEmail}
                description="Contact form messages are sent here."
              />
              <TextInput
                label="Contact phone (optional)"
                name="contactPhone"
                type="tel"
                placeholder="+91"
                value={form.contactPhone}
                onChange={update("contactPhone")}
                error={errors.contactPhone}
              />
              <div className="sm:col-span-3">
                <TextInput
                  label="Preferred address (optional)"
                  name="address"
                  value={form.address}
                  onChange={update("address")}
                  placeholder="Street, Area, City, State, PIN"
                  description="Enter the full address in comma-separated form (e.g. 12 MG Road, Indiranagar, Bengaluru, Karnataka, 560038). Shown on your site contact details."
                />
              </div>
              <div className="sm:col-span-3">
                <TextAreaInput
                  label="Business description (optional)"
                  name="description"
                  value={form.description}
                  onChange={update("description")}
                  error={errors.description}
                  description={`${form.description.trim().length}/${MAX_LENGTHS.description} characters`}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-between gap-2 border-t border-line pt-5">
              <Button
                variant="outline"
                onPress={() => setStep(1)}
                className="font-medium text-ink-body hover:text-ink"
              >
                <ArrowLeft className="size-4" aria-hidden />
                <span>Back</span>
              </Button>
              <Button type="submit" className="font-medium">
                <span>
                  {mode === "AI"
                    ? "Continue: describe your website"
                    : mode === "IMPORT"
                      ? "Continue: upload HTML"
                      : "Continue: theme selection"}
                </span>
                <ArrowRight className="size-4" aria-hidden />
              </Button>
            </div>
          </form>
        )}

        {step === 3 && mode === "IMPORT" && (
          <section className="mt-6 rounded-xl border border-line bg-surface p-6">
            <h2 className="text-lg font-semibold text-ink">Upload HTML or ZIP</h2>
            <p className="mt-1 text-sm text-ink-body">
              Any HTML page works. Upload a <strong>.zip</strong> with your HTML, CSS,
              images and fonts so file paths resolve. The optional markers below control how
              blocks are split and which builder section each one converts to.
            </p>

            <div className="relative mt-5 rounded-lg border border-line bg-canvas/60">
              <button
                type="button"
                className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink shadow-sm transition-colors hover:bg-canvas"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(IMPORT_MARKUP_COPY_TEXT);
                    setImportRulesCopied(true);
                    window.setTimeout(() => setImportRulesCopied(false), 2000);
                  } catch {
                    setImportRulesCopied(false);
                  }
                }}
              >
                {importRulesCopied ? (
                  <Check className="size-3.5" aria-hidden />
                ) : (
                  <Copy className="size-3.5" aria-hidden />
                )}
                <span>{importRulesCopied ? "Copied" : "Copy"}</span>
              </button>
              <div className="space-y-3 px-4 py-3 pr-24 text-sm text-ink-body">
                <p className="text-sm font-medium text-ink">How import works</p>
                <ul className="list-disc space-y-1 pl-5">
                  {IMPORT_MARKUP_SUMMARY.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
                <p className="pt-1 text-sm font-medium text-ink">Optional markers</p>
                <ul className="list-disc space-y-1 pl-5">
                  {IMPORT_MARKER_RULES.map((rule) => (
                    <li key={rule}>
                      <code className="text-ed-2xs">{rule.split(" ")[0]}</code> {rule.slice(rule.indexOf(" ") + 1)}
                    </li>
                  ))}
                </ul>
                <p className="pt-1 text-sm font-medium text-ink">Mobile menu</p>
                <ul className="list-disc space-y-1 pl-5">
                  {IMPORT_MENU_RULES.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
                <p className="text-xs text-ink-muted">CSS for the example's header (the HTML is in the example below):</p>
                <pre className="max-h-64 overflow-auto rounded-md bg-surface p-3 text-ed-2xs leading-relaxed text-ink">
                  {IMPORT_MENU_CSS}
                </pre>
                <p className="pt-1 text-sm font-medium text-ink">Forms</p>
                <ul className="list-disc space-y-1 pl-5">
                  {IMPORT_FORM_RULES.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
                <p className="pt-1 text-sm font-medium text-ink">Section types for data-wb-section</p>
                <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
                  {IMPORT_SECTION_TYPES.map(({ type, use }) => (
                    <div key={type} className="flex gap-2">
                      <dt>
                        <code className="rounded bg-surface px-1.5 py-0.5 text-ed-2xs text-ink">{type}</code>
                      </dt>
                      <dd className="text-xs text-ink-body">{use}</dd>
                    </div>
                  ))}
                </dl>
                <p className="pt-1 text-sm font-medium text-ink">Example (index.html)</p>
                <pre className="max-h-64 overflow-auto rounded-md bg-surface p-3 text-ed-2xs leading-relaxed text-ink">
                  {IMPORT_MARKUP_TEMPLATE}
                </pre>
              </div>
            </div>

            {(submitError || importFileError) && (
              <div className="mt-5">
                <FormAlert status="danger">{submitError || importFileError}</FormAlert>
              </div>
            )}

            <label
              className={`mt-6 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
                importFile
                  ? "border-brand bg-brand-soft/30"
                  : "border-line hover:border-brand hover:bg-brand-soft/20"
              }`}
              onDragOver={(event) => {
                event.preventDefault();
                event.stopPropagation();
              }}
              onDrop={(event) => {
                event.preventDefault();
                event.stopPropagation();
                acceptImportFile(event.dataTransfer.files?.[0] ?? null);
              }}
            >
              <Upload className="size-8 text-brand" aria-hidden />
              <span className="text-sm font-medium text-ink">
                {importFile ? importFile.name : "Drop a file here or click to browse"}
              </span>
              <span className="text-xs text-ink-body">
                .html or .zip · up to 50 MB (5 MB per page in a .zip)
                {importFile
                  ? ` · ${(importFile.size / (1024 * 1024)).toFixed(1)} MB`
                  : ""}
              </span>
              <input
                type="file"
                accept=".html,.htm,.zip,text/html,application/zip"
                className="sr-only"
                onChange={(event) =>
                  acceptImportFile(event.target.files?.[0] ?? null)
                }
              />
            </label>

            <fieldset className="mt-6">
              <legend className="text-sm font-medium text-ink">After import</legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {(
                  [
                    ["exact", "Keep the exact look", "Blocks keep the original HTML and CSS. Edit text and images, or swap single blocks for builder sections later."],
                    ["builder", "Convert to builder sections", "Each block becomes a native section (hero, services, FAQ…) using a theme taken from your site's colours and fonts."],
                  ] as const
                ).map(([value, title, description]) => (
                  <label
                    key={value}
                    className={`cursor-pointer rounded-lg border p-4 transition-colors ${importMode === value ? "border-brand bg-brand-soft/40" : "border-line hover:border-brand"}`}
                  >
                    <input
                      type="radio"
                      name="import-mode"
                      value={value}
                      checked={importMode === value}
                      onChange={() => setImportMode(value)}
                      className="sr-only"
                    />
                    <span className="block text-sm font-medium text-ink">{title}</span>
                    <span className="mt-1 block text-sm text-ink-body">{description}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {importFile && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  className="text-sm text-ink-body hover:text-ink underline"
                  onClick={() => acceptImportFile(null)}
                >
                  Clear file
                </button>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <Button
                variant="outline"
                onPress={() => setStep(2)}
                isDisabled={creating}
                className="font-medium text-ink-body hover:text-ink"
              >
                <ArrowLeft className="size-4" aria-hidden />
                <span>Back</span>
              </Button>
              <Button
                onPress={importFromHtml}
                isPending={creating}
                isDisabled={!importFile}
                className="font-medium"
              >
                <FileCode2 className="size-4" aria-hidden />
                <span>Import website</span>
              </Button>
            </div>
          </section>
        )}

        {step === 3 && mode === "AI" && (
          <section className="mt-6 rounded-xl border border-line bg-surface p-6">
            <h2 className="text-lg font-semibold text-ink">
              Describe your website
            </h2>
            <p className="mt-1 text-sm text-ink-body">
              The AI writes every page from this brief and your website info.
              You get a normal draft to edit before anything goes live.
            </p>

            {submitError && (
              <div className="mt-5">
                <FormAlert status="danger">{submitError}</FormAlert>
              </div>
            )}

            <div className="mt-5">
              <AiBriefStep
                brief={aiBrief}
                onChange={(next) => {
                  setAiBrief(next);
                  setAiErrors({});
                }}
                errors={aiErrors}
                themes={themes}
                mediaClientId={isAdmin ? clientId : (user?.client?.id ?? "")}
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <Button
                variant="outline"
                onPress={() => setStep(2)}
                isDisabled={creating}
                className="font-medium text-ink-body hover:text-ink"
              >
                <ArrowLeft className="size-4" aria-hidden />
                <span>Back</span>
              </Button>
              <Button
                onPress={generateWithAi}
                isPending={creating}
                className="font-medium"
              >
                <AiSparklesIcon
                  className="size-4"
                  variant="current"
                  aria-hidden
                />{" "}
                <span>Generate website</span>
              </Button>
            </div>
          </section>
        )}

        {step === 3 && mode === "MANUAL" && (
          <section className="mt-6 rounded-xl border border-line bg-surface p-6 shadow-xs">
            <div className="border-b border-line pb-4">
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                Theme selection
              </h2>
              <p className="mt-1 text-sm text-ink-body">
                Select your preferred theme. Colours and fonts for every section
                can be fine-tuned later in the editor.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <Button
                variant="outline"
                onPress={() => setStep(2)}
                className="font-medium text-ink-body hover:text-ink"
              >
                <ArrowLeft className="size-4" aria-hidden />
                <span>Back</span>
              </Button>
              <div className="flex flex-wrap items-center gap-3">
                {selectedTheme && (
                  <div className="flex items-center gap-2 rounded-lg border border-line bg-canvas/80 px-3 py-1.5 text-xs">
                    <span className="text-ink-muted">Selected theme:</span>
                    <span className="flex items-center gap-1.5 font-semibold text-ink">
                      <span
                        className="size-3 rounded-full border border-black/10 inline-block shadow-xs"
                        style={{ background: selectedTheme.settings.colors.primary }}
                      />
                      {selectedTheme.name}
                    </span>
                  </div>
                )}
                <Button
                  onPress={() => setStep(4)}
                  isDisabled={!themeId && !selectedTemplate?.isCustom}
                  className="font-medium"
                >
                  <span>Continue: template selection</span>
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              </div>
            </div>

            {submitError && (
              <div className="mt-5">
                <FormAlert status="danger">{submitError}</FormAlert>
              </div>
            )}

            {!themes && !loadError && (
              <div className="grid place-items-center py-16">
                <Spinner aria-label="Loading themes" />
              </div>
            )}

            <div className="mt-6">
              <div
                role="radiogroup"
                aria-label="Colour style"
                className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
              >
                {selectedTemplate?.isCustom && (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={themeId === ""}
                    onClick={() => setThemeId("")}
                    className={`rounded-lg border-2 p-3 text-left transition-colors ${
                      themeId === ""
                        ? "border-brand bg-brand-soft/20"
                        : "border-line hover:border-line-strong"
                    }`}
                  >
                    <span className="grid h-14 place-items-center rounded-md border border-dashed border-line-strong text-xs text-ink-body">
                      Saved with the template
                    </span>
                    <span className="mt-2 block text-sm font-medium text-ink">
                      Template’s own colours
                    </span>
                  </button>
                )}
                {(themes ?? []).map((theme) => {
                  const selected = theme.id === themeId;
                  const { colors } = theme.settings;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setThemeId(theme.id)}
                      className={`rounded-lg border-2 p-3 text-left transition-colors ${
                        selected
                          ? "border-brand bg-brand-soft/20 ring-1 ring-brand"
                          : "border-line hover:border-line-strong"
                      }`}
                    >
                      <span
                        className="flex h-14 items-end gap-1.5 rounded-md border border-black/5 p-2"
                        style={{ background: colors.background }}
                        aria-hidden
                      >
                        <span
                          className="h-6 w-10 rounded"
                          style={{ background: colors.primary }}
                        />
                        <span
                          className="h-4 w-6 rounded"
                          style={{ background: colors.secondary }}
                        />
                        <span
                          className="h-3 flex-1 rounded"
                          style={{ background: colors.surface }}
                        />
                      </span>
                      <span className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-medium text-ink">
                          {theme.name}
                        </span>
                        {selected && (
                          <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            Selected
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onPress={() => setStep(2)}
                  className="font-medium text-ink-body hover:text-ink"
                >
                  <ArrowLeft className="size-4" aria-hidden />
                  <span>Back</span>
                </Button>
                <Button
                  variant="outline"
                  onPress={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="font-medium text-ink-body hover:text-ink"
                >
                  <ArrowUp className="size-4" aria-hidden />
                  <span>Back to top</span>
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {selectedTheme && (
                  <div className="flex items-center gap-2 rounded-lg border border-line bg-canvas/80 px-3 py-1.5 text-xs">
                    <span className="text-ink-muted">Selected theme:</span>
                    <span className="flex items-center gap-1.5 font-semibold text-ink">
                      <span
                        className="size-3 rounded-full border border-black/10 inline-block shadow-xs"
                        style={{ background: selectedTheme.settings.colors.primary }}
                      />
                      {selectedTheme.name}
                    </span>
                  </div>
                )}
                <Button
                  onPress={() => setStep(4)}
                  isDisabled={!themeId && !selectedTemplate?.isCustom}
                  className="font-medium"
                >
                  <span>Continue: template selection</span>
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              </div>
            </div>
          </section>
        )}

        {step === 4 && mode === "MANUAL" && (
          <section className="mt-6 rounded-xl border border-line bg-surface p-6 shadow-xs">
            <div className="border-b border-line pb-4">
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                Template selection
              </h2>
              <p className="mt-1 text-sm text-ink-body">
                Build your own design from our ready-made sections, or start from
                a template and change it.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <Button
                variant="outline"
                onPress={() => setStep(3)}
                isDisabled={creating}
                className="font-medium text-ink-body hover:text-ink"
              >
                <ArrowLeft className="size-4" aria-hidden />
                <span>Back</span>
              </Button>
              <div className="flex flex-wrap items-center gap-3">
                {selectedTheme && (
                  <div className="flex items-center gap-2 rounded-lg border border-line bg-canvas/80 px-3 py-1.5 text-xs">
                    <span className="text-ink-muted">Applied theme:</span>
                    <span className="flex items-center gap-1.5 font-semibold text-ink">
                      <span
                        className="size-3 rounded-full border border-black/10 inline-block shadow-xs"
                        style={{ background: selectedTheme.settings.colors.primary }}
                      />
                      {selectedTheme.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="ml-1 font-semibold text-brand hover:underline"
                    >
                      Change
                    </button>
                  </div>
                )}
                <Button
                  onPress={createDraft}
                  isPending={creating}
                  isDisabled={!themes}
                  className="font-medium"
                >
                  <span>Create and open editor</span>
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              </div>
            </div>

            {submitError && (
              <div className="mt-5">
                <FormAlert status="danger">{submitError}</FormAlert>
              </div>
            )}

            <div
              role="button"
              tabIndex={0}
              onClick={() => chooseTemplate(null)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  chooseTemplate(null);
                }
              }}
              className={`mt-5 flex w-full items-center gap-4 rounded-lg border-2 p-5 transition-colors cursor-pointer ${
                templateKey === ""
                  ? "border-brand bg-brand-soft/20"
                  : "border-line bg-surface hover:border-line-strong"
              }`}
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-lg border border-dashed border-line-strong bg-canvas">
                <LayoutTemplate className="size-5 text-brand" aria-hidden />
              </span>
              <div className="flex-1 min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-medium text-ink">
                  Start blank and build my own design
                  <span className="rounded-full bg-canvas px-2 py-0.5 text-ed-2xs font-medium text-ink-body">
                    Recommended
                  </span>
                  {templateKey === "" && (
                    <span className="rounded-full bg-brand px-2 py-0.5 text-ed-2xs font-medium text-white">
                      Selected
                    </span>
                  )}
                </p>
                <p className="mt-1 text-sm text-ink-body">
                  You get an empty home page. Add sections like hero, services,
                  gallery and contact from the component library, then edit the
                  text, images and layout.
                </p>
              </div>
              {templateKey !== "" && (
                <Button
                  size="sm"
                  variant="outline"
                  onPress={() => chooseTemplate(null)}
                >
                  Use blank
                </Button>
              )}
            </div>

            {myTemplates.length > 0 && (
              <div className="mt-8">
                <h3 className="text-sm font-semibold text-ink">My templates</h3>
                <p className="mt-0.5 text-sm text-ink-body">
                  Designs saved from your websites.
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {myTemplates.map((template) => {
                    const selected = template.key === templateKey;
                    return (
                      <div
                        key={template.id}
                        className={`relative flex items-start gap-2 rounded-lg border-2 p-4 transition-colors ${
                          selected
                            ? "border-brand bg-brand-soft/40"
                            : "border-line hover:border-line-strong"
                        }`}
                      >
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() => chooseTemplate(template)}
                          className="min-w-0 flex-1 text-left after:absolute after:inset-0"
                        >
                          <span className="flex items-center gap-2 font-medium text-ink">
                            {template.name}
                            {selected && (
                              <span className="rounded-full bg-brand px-2 py-0.5 text-ed-2xs font-medium text-white">
                                Selected
                              </span>
                            )}
                          </span>
                          {template.description && (
                            <span className="mt-1 block text-sm text-ink-body">
                              {template.description}
                            </span>
                          )}
                          <span className="mt-2 block text-xs text-ink-muted">
                            Pages:{" "}
                            {template.pages.map((page) => page.name).join(", ")}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openTemplateDelete(template)}
                          aria-label={`Delete template ${template.name}`}
                          title="Delete template"
                          className="relative z-10 grid size-8 shrink-0 place-items-center rounded text-ink-muted hover:bg-danger/10 hover:text-danger"
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  Or start from a template (optional)
                </h3>
                <p className="mt-0.5 text-sm text-ink-body">
                  Pre-filled pages you can fully change, reorder or delete.
                </p>
              </div>
              <div
                role="group"
                aria-label="Template category"
                className="flex flex-wrap gap-1"
              >
                {categories.map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={category === name}
                    onClick={() => setCategory(name)}
                    className={`rounded-full px-3 py-1 text-sm transition-colors ${
                      category === name
                        ? "bg-ink text-white"
                        : "bg-canvas text-ink-body hover:text-ink"
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>

            {!templates && !loadError && (
              <div className="grid place-items-center py-16">
                <Spinner aria-label="Loading templates" />
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleTemplates.map((template) => {
                const selected = template.key === templateKey;
                return (
                  <div
                    key={template.key}
                    onClick={() => chooseTemplate(template)}
                    className={`group relative flex flex-col overflow-hidden rounded-lg border-2 text-left transition-colors cursor-pointer ${
                      selected
                        ? "border-brand bg-brand-soft/10"
                        : "border-line hover:border-line-strong"
                    }`}
                  >
                    <TemplateThumbnail
                      template={template}
                      theme={selectedTheme?.settings}
                      className="border-b border-line"
                    />
                    <span className="flex flex-1 flex-col p-4">
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-1.5 font-medium text-ink">
                          <span className="truncate">{template.name}</span>
                          <span className="inline-flex shrink-0 items-center rounded border border-line bg-canvas px-1.5 py-0.5 text-[11px] font-semibold text-ink-muted">
                            #{getTemplateDisplayId(template)}
                          </span>
                        </span>
                        {selected && (
                          <span className="rounded-full bg-brand px-2 py-0.5 text-ed-2xs font-medium text-white">
                            Selected
                          </span>
                        )}
                      </span>
                      {template.description && (
                        <span className="mt-1 text-sm text-ink-body">
                          {template.description}
                        </span>
                      )}
                      <span className="mt-2 text-xs text-ink-muted">
                        Pages:{" "}
                        {template.pages.map((page) => page.name).join(", ")}
                      </span>
                      <div className="mt-3 pt-2 border-t border-line flex items-center justify-between text-xs">
                        <span className="text-ink-body group-hover:text-ink font-medium">
                          Select Template
                        </span>
                        <Link
                          to={`/templates/${template.key}${themeId ? `?themeId=${encodeURIComponent(themeId)}` : ""}`}
                          target="_blank"
                          onClick={(e) => e.stopPropagation()}
                          className="text-brand hover:underline font-medium"
                        >
                          Preview ↗
                        </Link>
                      </div>
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onPress={() => setStep(3)}
                  isDisabled={creating}
                  className="font-medium text-ink-body hover:text-ink"
                >
                  <ArrowLeft className="size-4" aria-hidden />
                  <span>Back</span>
                </Button>
                <Button
                  variant="outline"
                  onPress={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="font-medium text-ink-body hover:text-ink"
                >
                  <ArrowUp className="size-4" aria-hidden />
                  <span>Back to top</span>
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-lg border border-line bg-canvas/80 px-3 py-1.5 text-xs">
                  <span className="font-medium text-ink-body">
                    {selectedTemplate
                      ? `Template: ${selectedTemplate.name}`
                      : "Blank website"}
                  </span>
                  {selectedTheme && (
                    <>
                      <span className="text-ink-muted" aria-hidden>
                        •
                      </span>
                      <span className="flex items-center gap-1.5 font-semibold text-ink">
                        <span
                          className="size-3 rounded-full border border-black/10 inline-block shadow-xs"
                          style={{ background: selectedTheme.settings.colors.primary }}
                        />
                        {selectedTheme.name}
                      </span>
                    </>
                  )}
                </div>
                <Button
                  onPress={createDraft}
                  isPending={creating}
                  isDisabled={!themes}
                  className="font-medium"
                >
                  <span>Create and open editor</span>
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              </div>
            </div>
          </section>
        )}
      </div>

      <CommonModal
        isOpen={Boolean(templateToDelete)}
        onClose={closeTemplateDelete}
        headerDetails={{
          icon: <Trash2 className="size-4.5" />,
          title: "Delete template",
          description: templateToDelete?.name,
        }}
        iconTone="danger"
        size="sm"
        primaryAction={{
          label: "Delete template",
          onPress: handleTemplateDeleteConfirm,
          isPending: isDeletingTemplate,
          tone: "danger",
        }}
        secondaryAction={{
          label: "Cancel",
          onPress: closeTemplateDelete,
          isDisabled: isDeletingTemplate,
        }}
      >
        <div className="space-y-2.5">
          <p>
            Are you sure you want to delete{" "}
            <strong className="font-semibold text-ink">
              “{templateToDelete?.name}”
            </strong>
            ? It will be removed from My templates. Websites already created
            from it are not changed.
          </p>
          {deleteTemplateError && (
            <FormAlert status="danger">{deleteTemplateError}</FormAlert>
          )}
        </div>
      </CommonModal>
    </div>
  );
}
