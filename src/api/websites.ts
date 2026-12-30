import type { FooterData, HeaderData, ImportedHtmlData, ImportedHtmlText, Section, ThemeSettings } from "../site-kit/index.ts";
import type { AiSuggestion } from "../features/builder/schema/editor-document.ts";
import { ApiError, request, requestNdjson } from "./http.ts";

/** Words on the button that replaces Add to cart. */
export type PriceRequestLabel = "request" | "enquire" | "quote";

export type AiGenerateInput = {
  prompt: string;
  scope: "section" | "page";
  sectionId?: string;
  currentSection?: Section;
  currentSections?: Section[];
  /** Page open in the editor; lets the AI see and update its SEO. */
  pageId?: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
};

/** A section position in the AI's planned layout; `pending` sections are still being generated. */
export type AiLayoutSlot = { id: string; type: string; status: "existing" | "pending" | "updating" };

type AiStreamEvent =
  | { type: "plan"; layout: AiLayoutSlot[] }
  | { type: "result"; suggestion: AiSuggestion }
  | { type: "error"; error: { code: string; message: string } };

export type BuilderType = "MANUAL" | "AI";
export type WebsiteStatus = "DRAFT" | "PUBLISHED" | "UNPUBLISHED";
export type PageType = "HOME" | "ABOUT" | "SERVICES" | "CONTACT" | "BLOG" | "LANDING" | "CUSTOM";

export type GenerationStatus = "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED";

export type WebsiteGeneration = {
  status: GenerationStatus;
  step: string | null;
  progress: number;
  errorMessage: string | null;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
};

/** Compact hosting state for client dashboard / list alerts. */
export type WebsiteHostingAttention = {
  billingEnabled: boolean;
  /** Days before period end when the renew banner appears (same as email reminders). */
  reminderDays: number;
  status: "AWAITING_PAYMENT" | "ACTIVE" | "GRACE" | "SUSPENDED";
  isComplimentary: boolean;
  currentPeriodEnd: string | null;
  graceEndsAt: string | null;
};

export type WebsiteSummary = {
  id: string;
  clientId: string;
  clientName: string;
  name: string;
  builderType: BuilderType;
  status: WebsiteStatus;
  subdomain: string;
  pageCount: number;
  /** Set when the draft was (or is being) built by AI. */
  generationStatus: GenerationStatus | null;
  hasUnpublishedChanges: boolean;
  /** Shows SEO fields and the pre-publish SEO audit in the editor. */
  seoToolsEnabled: boolean;
  /** Designs a platform template in the internal Template Studio; it can't be published. */
  isTemplateStudio: boolean;
  /** Super Admin has allowed this company to use a shop. */
  shopFeatureEnabled: boolean;
  /** Client has turned the shop on for this website. */
  shopEnabled: boolean;
  /** Super Admin has allowed this company to take appointments. */
  appointmentsFeatureEnabled: boolean;
  /** Client has turned appointments on for this website (never together with the shop). */
  appointmentsEnabled: boolean;
  /** Super Admin has allowed this company to use the AI chatbot. */
  chatbotFeatureEnabled: boolean;
  /** Super Admin has allowed this company to show websites in extra languages. */
  languagesFeatureEnabled: boolean;
  /** Super Admin has allowed this company to collect subscribers and send newsletters. */
  newsletterFeatureEnabled: boolean;
  /** The company may run loyalty points on its shops (Apps page). */
  loyaltyFeatureEnabled: boolean;
  /** The company may sell gift cards on its shops (Apps page). */
  giftCardFeatureEnabled: boolean;
  /** The company has the Accounts module: invoices, stock and purchases (Apps page). */
  accountsFeatureEnabled: boolean;
  /** Keys of every module and submodule the company has on, e.g. "shop.cod" (Apps page). */
  activeModules: string[];
  /** Made from a temple template: shows the Temple schedule tab. */
  hasTempleSchedule: boolean;
  /** Institute templates: Shop shows Courses and Workshops. */
  hasInstitute: boolean;
  /** School template: Shop shows Admissions, Campus visits and the other school views. */
  hasSchool?: boolean;
  /** Fashion Institute site made before Courses / Workshops: Shop offers to set them up. */
  canSetUpInstitute?: boolean;
  /** Jewellery Brand template: Shop shows Collections and Portfolio. */
  hasJewellery?: boolean;
  /** Material Depot template: the product form has Technical specifications and Applications. */
  hasProductSpecs?: boolean;
  /** Guests can cart and checkout without creating an account. */
  shopAllowGuestCheckout: boolean;
  /** In-store POS till turned on for this shop. */
  shopPosEnabled: boolean;
  /** Inclusive status ceiling for shopper cancels. Null = customers cannot cancel. */
  shopCancelUntilStatus: "paid" | "processing" | "shipped" | null;
  /** Default return window in days. Null = returns off for the shop. */
  shopReturnDays: number | null;
  /** Guideline bullets shown with the return policy. */
  shopReturnGuidelines: string[];
  /** Online shoppers may choose Cash on Delivery. */
  shopCodEnabled: boolean;
  /** The live site shows stock numbers ("8 left"); off = just "Available" / "In stock". */
  shopShowStockCount: boolean;
  /** Hide prices shop-wide and show a Request a price button instead of Add to cart (products can override). */
  shopPriceRequest?: boolean;
  /** "request" = Request a price, "enquire" = Enquire now, "quote" = Request a quote. */
  shopPriceRequestLabel?: PriceRequestLabel;
  /** Shoppers can add to cart and pay; off = no cart on the site, products are asked about instead. */
  shopCartEnabled?: boolean;
  /** Quote products (every product while the cart is off) go into a quote basket sent as one enquiry. */
  shopQuoteBasket?: boolean;
  /** Areas in the site's "Deliver to" picker. */
  shopDeliveryAreas?: ShopDeliveryArea[];
  /** Delivery slot setup; null when never set. */
  shopDeliverySlots: ShopDeliverySlotsSetup | null;
  /** Default GST percent (0–100) for products without their own override. */
  shopGstPercent: number;
  /** Default: prices include GST unless a product overrides it. */
  shopPriceIncludesGst: boolean;
  /** Null when the website has no hosting subscription. */
  hostingAttention: WebsiteHostingAttention | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type WebsiteInfo = {
  businessName: string | null;
  websiteType: string | null;
  industry: string | null;
  description: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  address: string | null;
  /** Optional GST identification number for invoices. */
  gstin: string | null;
};

export type WebsitePage = {
  id: string;
  name: string;
  slug: string;
  pageType: PageType;
  visible: boolean;
  showInNav: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string[];
  templateKey?: string | null;
  sections: Section[];
};

export type WebsiteDetail = WebsiteSummary & {
  /** Primary active custom domain; the live site canonicalises to it when set. */
  customDomain: string | null;
  info: WebsiteInfo;
  /** Shop settings show Cash on Delivery, Delivery slots and Delivery areas (templates that ship them, e.g. ARA Shops). */
  shopDeliveryOptions?: boolean;
  /** Delivery slots and areas apply (ARA Shops-style "Deliver to" picker, or already in use). */
  shopDeliveryPicker?: boolean;
  /** Offer "Install as phone app": made from a template the Super Admin marked app-ready, or already set up. */
  appReady?: boolean;
  draft: {
    theme: ThemeSettings;
    header: HeaderData;
    footer: FooterData;
    pages: WebsitePage[];
    draftUpdatedAt: string;
  };
  generation: WebsiteGeneration | null;
};

export type DomainStatus = "PENDING_DNS" | "ACTIVE" | "FAILED";

/** A record the client adds at their DNS provider. `name` is the full record name. */
export type DnsRecord = {
  type: "TXT" | "A" | "AAAA" | "CNAME";
  name: string;
  value: string;
  purpose: "ownership" | "routing";
};

export type WebsiteDomain = {
  id: string;
  hostname: string;
  isPrimary: boolean;
  status: DomainStatus;
  verifiedAt: string | null;
  lastCheckedAt: string | null;
  lastError: string | null;
  createdAt: string;
  records: DnsRecord[];
  /** Whether https:// works right now; null until connected (or when the check couldn't run). */
  https: DomainHttps | null;
};

export type DomainHttps = {
  /** ready: works; pending: certificate being set up; failed: no valid certificate. */
  status: "ready" | "pending" | "failed";
  detail: string | null;
  checkedAt: string;
};

export type DomainList = {
  domains: WebsiteDomain[];
  /** The free address, e.g. "shop.bytezora.site". */
  defaultHostname: string;
};

export type WebsiteTemplate = {
  id: string;
  key: string;
  /** Gallery sequence number (#3001, …) for platform templates; null for built-in or custom client templates. */
  number?: number | null;
  /** The client's own saved template (vs a platform template). */
  isCustom: boolean;
  name: string;
  category: string;
  description: string | null;
  thumbnailUrl: string | null;
  themeId: string | null;
  pages: { name: string; slug: string }[];
};

/** A platform template rendered as site data, for read-only previews. */
export type TemplatePreview = {
  template: WebsiteTemplate;
  site: {
    theme: ThemeSettings;
    header: HeaderData;
    footer: FooterData;
    pages: { id: string; name: string; slug: string; sections: Section[] }[];
  };
};

export type WebsiteListParams = {
  search?: string;
  clientId?: string;
  status?: WebsiteStatus;
  builderType?: BuilderType;
  page?: number;
  pageSize?: number;
};

export type WebsiteList = {
  items: WebsiteSummary[];
  total: number;
  page: number;
  pageSize: number;
};

export type SectionSeoSuggestion = {
  sectionId: string;
  sectionType: string;
  sectionLabel: string;
  seoScore: number;
  currentHeading?: string;
  currentSubheading?: string;
  suggestedHeading: string;
  suggestedSubheading?: string;
  suggestedDescription?: string;
  suggestedCtaLabel?: string;
  suggestedItems?: Array<{ title: string; description?: string }>;
  seoRationale: string;
  targetKeywordsUsed: string[];
};

export type PageSeoContentReviewResult = {
  overallScore: number;
  grade: "Excellent" | "Good" | "Needs Attention";
  primaryKeyword: string;
  secondaryKeywords: string[];
  searchIntent: "Commercial" | "Informational" | "Transactional" | "Navigational";
  pageOverview: string;
  contentReadability: "Easy" | "Moderate" | "Complex";
  totalWordCount: number;
  topRankingTips: string[];
  sectionSuggestions: SectionSeoSuggestion[];
};

export type ThemeOption = {
  id: string;
  name: string;
  settings: ThemeSettings;
};

export type CreateWebsiteInput = {
  /** Required when a Super Admin creates a website; ignored for clients. */
  clientId?: string;
  name: string;
  /** Omitted = start blank with one empty home page. */
  templateKey?: string;
  themeId?: string;
  subdomain?: string;
  businessName?: string;
  websiteType?: string;
  industry?: string;
  description?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
};

export type UpdateWebsiteInput = {
  name?: string;
  /** New address; links to the old one stop working. */
  subdomain?: string;
  seoToolsEnabled?: boolean;
  shopEnabled?: boolean;
  /** Never on together with the shop. */
  appointmentsEnabled?: boolean;
  shopAllowGuestCheckout?: boolean;
  shopPosEnabled?: boolean;
  shopCancelUntilStatus?: "paid" | "processing" | "shipped" | null;
  shopReturnDays?: number | null;
  shopReturnGuidelines?: string[];
  shopGstPercent?: number;
  shopPriceIncludesGst?: boolean;
  shopCodEnabled?: boolean;
  shopShowStockCount?: boolean;
  shopPriceRequest?: boolean;
  shopPriceRequestLabel?: PriceRequestLabel;
  shopCartEnabled?: boolean;
  shopQuoteBasket?: boolean;
  shopDeliverySlots?: ShopDeliverySlotsSetup | null;
  shopDeliveryAreas?: ShopDeliveryArea[];
} & { [K in keyof WebsiteInfo]?: string | null };

/** One area in the site's "Deliver to" picker. */
export type ShopDeliveryArea = { name: string; pincode?: string };

/** Daily delivery times a shop offers; shoppers pick one at checkout. */
export type ShopDeliverySlotsSetup = {
  enabled: boolean;
  /** Days shoppers can book, starting today (1–7). */
  daysAhead: number;
  /** A slot closes this many minutes before it starts. */
  cutoffMinutes: number;
  /** Products with daily stock per slot (Inventory) sell from that stock; it refills every day. */
  dailyStock?: boolean;
  slots: { time: string; label?: string; enabled?: boolean }[];
};

export const GENERATION_TONES = ["professional", "friendly", "luxury", "playful", "bold", "minimal"] as const;
export type GenerationTone = (typeof GENERATION_TONES)[number];
export const MAX_GENERATED_PAGES = 8;
export const MAX_BRIEF_IMAGES = 12;

export type CreateAiWebsiteInput = Omit<CreateWebsiteInput, "templateKey"> & {
  prompt: string;
  /** Page names in nav order; the first becomes the home page. */
  pages: string[];
  tone?: GenerationTone;
  /** Media library image ids the AI may place in sections. */
  mediaIds?: string[];
  logoMediaId?: string;
};

/** Pages without an id, or with an id the website doesn't own, are created as new pages. */
export type PageInput = Omit<WebsitePage, "id"> & { id?: string };

export type SaveDraftInput = {
  expectedDraftUpdatedAt: string;
  theme: ThemeSettings;
  header: HeaderData;
  footer: FooterData;
  pages: PageInput[];
};

export type SavedSection = {
  id: string;
  name: string;
  sectionType: Section["type"];
  section: Section;
  /** Shared by the platform; clients can use but not delete it. */
  isPlatform: boolean;
  /** Set when an HTML import added this entry; it is deleted with that website. */
  sourceWebsiteId?: string | null;
  createdAt: string;
};

export type SaveTemplateInput = { name: string; description?: string };

export type SavePageContentInput = {
  expectedDraftUpdatedAt: string;
  schemaVersion: number;
  sections: Section[];
};

export type WebsiteVersion = {
  id: string;
  version: number;
  status: "PENDING" | "SUCCEEDED" | "FAILED";
  source: "MANUAL" | "BACKUP";
  isLive: boolean;
  publishedByName: string | null;
  createdAt: string;
  completedAt: string | null;
};

type WebsiteResponse = { website: WebsiteDetail };

const BASE = "/websites";

function toQuery(params: WebsiteListParams): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}

export const websitesApi = {
  list: (params: WebsiteListParams = {}) => request<WebsiteList>(`${BASE}${toQuery(params)}`),

  /** Super Admin passes `clientId` to include that client's own templates. */
  templates: (clientId?: string) =>
    request<{ templates: WebsiteTemplate[] }>(`${BASE}/templates${toQuery({ clientId })}`).then((data) => data.templates),

  saveAsTemplate: (websiteId: string, input: SaveTemplateInput) =>
    request<{ template: WebsiteTemplate }>(`${BASE}/${websiteId}/templates`, { method: "POST", body: input }).then(
      (data) => data.template,
    ),

  deleteTemplate: (templateId: string) => request<void>(`${BASE}/templates/${templateId}`, { method: "DELETE" }),
  savedSections: (websiteId: string) =>
    request<{ sections: SavedSection[] }>(`${BASE}/${websiteId}/saved-sections`).then((data) => data.sections),

  saveSection: (websiteId: string, input: { name: string; section: Section; fromWebsite?: boolean }) =>
    request<{ section: SavedSection }>(`${BASE}/${websiteId}/saved-sections`, { method: "POST", body: input }).then(
      (data) => data.section,
    ),

  /** Sanitizes, scopes and re-tags hand-edited code of one imported block. Nothing is stored. */
  rebuildImportedHtml: (
    websiteId: string,
    input: { html: string; css: string; scope?: string; texts?: ImportedHtmlText[] },
  ) =>
    request<{ block: Pick<ImportedHtmlData, "html" | "css" | "scope" | "texts" | "mediaSlots"> }>(
      `${BASE}/${websiteId}/imported-html/rebuild`,
      { method: "POST", body: input },
    ).then((data) => data.block),

  deleteSavedSection: (websiteId: string, savedSectionId: string) =>
    request<void>(`${BASE}/${websiteId}/saved-sections/${savedSectionId}`, { method: "DELETE" }),

  themes: () => request<{ themes: ThemeOption[] }>(`${BASE}/themes`).then((data) => data.themes),

  get: (id: string) => request<WebsiteResponse>(`${BASE}/${id}`).then((data) => data.website),

  create: (input: CreateWebsiteInput) =>
    request<WebsiteResponse>(BASE, { method: "POST", body: input }).then((data) => data.website),

  update: (id: string, input: UpdateWebsiteInput) =>
    request<WebsiteResponse>(`${BASE}/${id}`, { method: "PATCH", body: input }).then((data) => data.website),

  /** Creates the website and queues the AI build; poll `generation` until it finishes. */
  createWithAi: (input: CreateAiWebsiteInput) =>
    request<WebsiteResponse>(`${BASE}/ai`, { method: "POST", body: input }).then((data) => data.website),

  /** Creates a website from an uploaded .html file or .zip (HTML + local assets). */
  importHtml: (input: CreateWebsiteInput & { file: File }) => {
    const form = new FormData();
    const { file, ...fields } = input;
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined && value !== null && value !== "") form.set(key, String(value));
    }
    form.set("file", file);
    return request<WebsiteResponse>(`${BASE}/import-html`, { method: "POST", body: form }).then(
      (data) => data.website,
    );
  },

  /** The full address behind a Google Maps "Share" link. */
  openMapLink: (url: string) =>
    request<{ url: string }>(`${BASE}/map-link`, { method: "POST", body: JSON.stringify({ url }) }).then((data) => data.url),

  generation: (id: string) =>
    request<{ generation: WebsiteGeneration }>(`${BASE}/${id}/generation`).then((data) => data.generation),

  retryGeneration: (id: string) =>
    request<{ generation: WebsiteGeneration }>(`${BASE}/${id}/generation/retry`, { method: "POST" }).then(
      (data) => data.generation,
    ),

  /** Forget a failed build and keep the blank draft. */
  dismissGeneration: (id: string) => request<void>(`${BASE}/${id}/generation`, { method: "DELETE" }),

  delete: (id: string) => request<void>(`${BASE}/${id}`, { method: "DELETE" }),

  saveDraft: (id: string, input: SaveDraftInput) =>
    request<WebsiteResponse>(`${BASE}/${id}/draft`, { method: "PUT", body: input }).then((data) => data.website),

  savePageContent: (id: string, pageId: string, input: SavePageContentInput) =>
    request<{ draftUpdatedAt: string }>(`${BASE}/${id}/pages/${pageId}/content`, { method: "PUT", body: input }),

  publish: (id: string, expectedDraftUpdatedAt: string) =>
    request<WebsiteResponse>(`${BASE}/${id}/publish`, { method: "POST", body: { expectedDraftUpdatedAt } }).then(
      (data) => data.website,
    ),

  /** Takes the site offline; publishing again restores it. */
  unpublish: (id: string) =>
    request<WebsiteResponse>(`${BASE}/${id}/unpublish`, { method: "POST" }).then((data) => data.website),

  versions: (id: string) =>
    request<{ versions: WebsiteVersion[] }>(`${BASE}/${id}/versions`).then((data) => data.versions),

  restoreVersion: (id: string, versionId: string) =>
    request<WebsiteResponse>(`${BASE}/${id}/versions/${encodeURIComponent(versionId)}/restore`, { method: "POST" }).then(
      (data) => data.website,
    ),

  domains: (id: string) => request<DomainList>(`${BASE}/${id}/domains`),

  addDomain: (id: string, hostname: string) =>
    request<{ domain: WebsiteDomain }>(`${BASE}/${id}/domains`, { method: "POST", body: { hostname } }).then(
      (data) => data.domain,
    ),

  /** Checks the DNS records now; the domain goes live once both are found. */
  verifyDomain: (id: string, domainId: string) =>
    request<{ domain: WebsiteDomain }>(`${BASE}/${id}/domains/${domainId}/verify`, { method: "POST" }).then(
      (data) => data.domain,
    ),

  makePrimaryDomain: (id: string, domainId: string) =>
    request<{ domain: WebsiteDomain }>(`${BASE}/${id}/domains/${domainId}/primary`, { method: "POST" }).then(
      (data) => data.domain,
    ),

  removeDomain: (id: string, domainId: string) =>
    request<void>(`${BASE}/${id}/domains/${domainId}`, { method: "DELETE" }),

  /** Reports the planned layout via `onPlan` before content is generated, then resolves with the suggestion. */
  generateAiSuggestionStream: async (
    id: string,
    input: AiGenerateInput,
    onPlan: (layout: AiLayoutSlot[]) => void,
    signal?: AbortSignal,
  ): Promise<AiSuggestion> => {
    let suggestion: AiSuggestion | null = null;
    await requestNdjson<AiStreamEvent>(`${BASE}/${id}/ai/generate`, { method: "POST", body: input, signal }, (event) => {
      if (event.type === "plan") onPlan(event.layout);
      else if (event.type === "result") suggestion = event.suggestion;
      else throw new ApiError(502, { error: event.error });
    });
    if (!suggestion) throw new ApiError(502, { error: { message: "AI response ended unexpectedly. Please try again." } });
    return suggestion;
  },

  listAiSessions: (id: string) =>
    request<{ sessions: Array<{ id: string; title: string; timestamp: number; messages: unknown[] }> }>(
      `${BASE}/${id}/ai/sessions`,
    ).then((data) => data.sessions),

  saveAiSession: (id: string, session: { id?: string; title: string; messages: unknown[] }) =>
    request<{ session: unknown }>(`${BASE}/${id}/ai/sessions`, { method: "POST", body: session }),

  deleteAiSession: (id: string, sessionId: string) =>
    request<void>(`${BASE}/${id}/ai/sessions/${sessionId}`, { method: "DELETE" }),

  clearAiSessions: (id: string) => request<void>(`${BASE}/${id}/ai/sessions`, { method: "DELETE" }),

  generatePageSeo: (
    id: string,
    pageId: string,
    input: {
      pageName?: string;
      pageSlug?: string;
      currentTitle?: string | null;
      currentDescription?: string | null;
      contentSummary?: string | null;
    },
  ) =>
    request<{ seoTitle: string; seoDescription: string; keywords: string[] }>(
      `${BASE}/${id}/pages/${pageId}/seo/generate`,
      { method: "POST", body: input },
    ),

  reviewPageSeoContent: (
    id: string,
    pageId: string,
    input?: {
      targetKeyword?: string;
      language?: string;
      sections?: Array<Record<string, unknown>>;
    },
  ) =>
    request<PageSeoContentReviewResult>(
      `${BASE}/${id}/pages/${pageId}/seo/content-review`,
      { method: "POST", body: input ?? {} },
    ),

  sitemapUrl: (id: string) => `${BASE}/${id}/seo/sitemap.xml`,
  robotsUrl: (id: string) => `${BASE}/${id}/seo/robots.txt`,
};


const previewCache = new Map<string, Promise<TemplatePreview>>();

/** Public platform templates; no sign-in needed. */
export const templatesApi = {
  list: () => request<{ templates: WebsiteTemplate[] }>("/templates").then((data) => data.templates),

  /** Cached per key so many thumbnails of the same template share one request. */
  preview: (key: string): Promise<TemplatePreview> => {
    const cached = previewCache.get(key);
    if (cached) return cached;
    const pending = request<TemplatePreview>(`/templates/${encodeURIComponent(key)}/preview`).catch((error: unknown) => {
      previewCache.delete(key);
      throw error;
    });
    previewCache.set(key, pending);
    return pending;
  },
};
