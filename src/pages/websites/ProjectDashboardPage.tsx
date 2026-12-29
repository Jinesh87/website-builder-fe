import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Button, Spinner } from "@heroui/react";
import { buttonVariants } from "@heroui/styles";
import {
  ArrowLeft,
  ArrowUpRight,
  CloudOff,
  Code2,
  Eye,
  FileText,
  Globe,
  Pencil,
  Rocket,
  Trash2,
} from "lucide-react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { hostingApi, type WebsiteHosting } from "../../api/hosting.ts";
import { ApiError, errorMessage } from "../../api/http.ts";
import {
  websitesApi,
  type WebsiteDetail,
  type WebsiteVersion,
} from "../../api/websites.ts";
import { useAuth } from "../../auth/auth-context.ts";
import DeploymentList from "../../components/dashboard/DeploymentList.tsx";
import DomainsPanel from "../../components/dashboard/DomainsPanel.tsx";
import ProjectSettingsPanel from "../../components/dashboard/ProjectSettingsPanel.tsx";
import ProjectTabs, {
  parseProjectTab,
  type ProjectTab,
} from "../../components/dashboard/ProjectTabs.tsx";
import AccountsPanel from "../../components/accounts/AccountsPanel.tsx";
import ShopPanel from "../../components/shop/ShopPanel.tsx";
import SearchConsolePanel from "../../components/search-console/SearchConsolePanel.tsx";
import AppointmentsPanel from "../../components/appointments/AppointmentsPanel.tsx";
import ChatbotPanel from "../../components/chatbot/ChatbotPanel.tsx";
import LanguagesPanel from "../../components/languages/LanguagesPanel.tsx";
import NewsletterPanel from "../../components/newsletter/NewsletterPanel.tsx";
import QrCodesPanel from "../../components/qr-codes/QrCodesPanel.tsx";
import ProductionPanel from "../../components/production/ProductionPanel.tsx";
import RoomsPanel from "../../components/rooms/RoomsPanel.tsx";
import SitePreviewCard from "../../components/dashboard/SitePreviewCard.tsx";
import HostingAlert, { hostingAlertFromWebsite } from "../../components/hosting/HostingAlert.tsx";
import HostingCheckoutModal from "../../components/hosting/HostingCheckoutModal.tsx";
import {
  formatBillingDate,
  HostingStatusChip,
  planLabel,
} from "../../components/hosting/hosting-labels.tsx";
import LiveSiteLink from "../../components/websites/LiveSiteLink.tsx";
import { useBackLink, useBackLinkState } from "../../hooks/use-back-link.ts";
import PublishSuccessModal from "../../components/websites/PublishSuccessModal.tsx";
import WebsiteHostingPanel from "../../components/hosting/WebsiteHostingPanel.tsx";
import CommonModal from "../../components/ui/CommonModal.tsx";
import FormAlert from "../../components/ui/FormAlert.tsx";
import { lazyWithRetry } from "../../utils/lazy-with-retry.ts";

const DownloadCodeDialog = lazyWithRetry(
  () => import("../../components/websites/DownloadCodeDialog.tsx"),
  { reloadKey: "dashboard_download_code" },
);
import {
  BUILDER_LABELS,
  WebsiteStatusChip,
  formatDateTime,
} from "../../components/websites/website-labels.tsx";
import PublishSeoAudit from "../../components/websites/PublishSeoAudit.tsx";
import type { SiteData } from "../../site-kit/index.ts";
import { getLiveSiteDomain, getLiveSiteUrl } from "../../utils/live-url.ts";

const RECENT_DEPLOYMENTS = 3;

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 text-sm">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="min-w-0 truncate text-right font-medium text-ink">
        {children}
      </dd>
    </div>
  );
}

function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-line bg-surface shadow-xs">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function ProjectDashboardPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "SUPER_ADMIN";
  const backTo = isAdmin ? "/admin/websites" : "/websites";
  const back = useBackLink({ to: backTo, label: isAdmin ? "All websites" : "My websites" });

  const { state: locationState } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  // Keep the router state (the back link) when a tab change replaces this history entry.
  const setTab = useCallback(
    (next: ProjectTab) =>
      setSearchParams(next === "overview" ? {} : { tab: next }, { replace: true, state: locationState }),
    [setSearchParams, locationState],
  );
  const [website, setWebsite] = useState<WebsiteDetail | null>(null);
  const editorState = useBackLinkState(website?.name ?? "Website");
  const showShop = Boolean(website?.shopFeatureEnabled);
  // Like the chatbot: clients use their sidebar Appointments page, admins and partners this tab.
  const showAppointments = user?.role !== "CLIENT" && Boolean(website?.appointmentsFeatureEnabled);
  // Clients open the chatbot from their sidebar (AI Chatbot page); admins and partners keep the tab.
  const showChatbot = user?.role !== "CLIENT" && Boolean(website?.chatbotFeatureEnabled);
  const showLanguages = Boolean(website?.languagesFeatureEnabled);
  // Like the chatbot: clients use their sidebar Newsletter page, admins and partners this tab.
  const showNewsletter = user?.role !== "CLIENT" && Boolean(website?.newsletterFeatureEnabled);
  // Like Newsletter: clients use their sidebar Accounts page, admins and partners this tab.
  const showAccounts = user?.role !== "CLIENT" && Boolean(website?.accountsFeatureEnabled);
  // Clients use their sidebar QR codes page, admins and partners this tab.
  const showQr = user?.role !== "CLIENT";
  // Production QR (a Super Admin only app): clients use their sidebar page, admins and partners this tab.
  const showProduction = user?.role !== "CLIENT" && Boolean(website?.activeModules.includes("production"));
  // Room booking: clients use their sidebar Rooms page, admins and partners this tab.
  const showRooms = user?.role !== "CLIENT" && Boolean(website?.activeModules.includes("rooms"));
  const tab = parseProjectTab(searchParams.get("tab"), showShop, showAppointments, showChatbot, showLanguages, showNewsletter, showQr, showAccounts, showProduction, showRooms);
  const [hosting, setHosting] = useState<WebsiteHosting | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [success, setSuccess] = useState<{ title?: string } | null>(null);
  const [versions, setVersions] = useState<WebsiteVersion[]>([]);
  const [loadError, setLoadError] = useState<{
    notFound: boolean;
    message: string;
  } | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [confirmUnpublish, setConfirmUnpublish] = useState(false);
  const [unpublishing, setUnpublishing] = useState(false);
  const [unpublishError, setUnpublishError] = useState<string | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<WebsiteVersion | null>(null);
  const [restoringVersionId, setRestoringVersionId] = useState<string | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);

  const loadVersions = useCallback(
    () => websitesApi.versions(id).then(setVersions),
    [id],
  );

  const loadHosting = useCallback(
    () =>
      hostingApi
        .get(id)
        .then(setHosting)
        .catch(() => setHosting(null)),
    [id],
  );

  useEffect(() => {
    void loadHosting();
  }, [loadHosting]);

  useEffect(() => {
    let cancelled = false;
    setWebsite(null);
    setLoadError(null);
    Promise.all([websitesApi.get(id), websitesApi.versions(id)])
      .then(([loadedWebsite, loadedVersions]) => {
        if (cancelled) return;
        setWebsite(loadedWebsite);
        setVersions(loadedVersions);
      })
      .catch(
        (err: unknown) =>
          !cancelled &&
          setLoadError({
            notFound: err instanceof ApiError && err.status === 404,
            message: errorMessage(err),
          }),
      );
    return () => {
      cancelled = true;
    };
  }, [id]);

  const site = useMemo<SiteData | null>(
    () =>
      website && {
        theme: website.draft.theme,
        header: website.draft.header,
        footer: website.draft.footer,
        pages: website.draft.pages.filter((page) => page.visible),
      },
    [website],
  );

  async function handlePublish() {
    if (!website) return;
    setPublishing(true);
    setPublishError(null);
    try {
      setWebsite(
        await websitesApi.publish(website.id, website.draft.draftUpdatedAt),
      );
      await loadVersions();
      setConfirmPublish(false);
      setSuccess({});
    } catch (err) {
      setPublishError(errorMessage(err));
    } finally {
      setPublishing(false);
    }
  }

  function startPublish() {
    setPublishError(null);
    setConfirmPublish(true);
  }

  function handlePaid(updated: WebsiteHosting) {
    // Paying reconnects the custom domain; free subdomain was never unpublished for billing.
    const wasSuspended = hosting?.subscription?.status === "SUSPENDED" || hosting?.website.offlineReason === "BILLING";
    const restored =
      wasSuspended &&
      (updated.subscription?.status === "ACTIVE" || updated.subscription?.status === "GRACE");
    setHosting(updated);
    setCheckoutOpen(false);
    refreshWebsite();
    if (restored) {
      setSuccess({ title: "Custom domain reconnected!" });
    }
  }

  async function handleUnpublish() {
    if (!website) return;
    setUnpublishing(true);
    setUnpublishError(null);
    try {
      setWebsite(await websitesApi.unpublish(website.id));
      setConfirmUnpublish(false);
    } catch (err) {
      setUnpublishError(errorMessage(err));
    } finally {
      setUnpublishing(false);
    }
  }

  async function handleRestoreVersion() {
    if (!website || !restoreTarget) return;
    setRestoringVersionId(restoreTarget.id);
    setRestoreError(null);
    try {
      setWebsite(await websitesApi.restoreVersion(website.id, restoreTarget.id));
      await Promise.all([loadVersions(), loadHosting()]);
      setRestoreTarget(null);
      setSuccess({ title: "Version restored" });
    } catch (err) {
      setRestoreError(errorMessage(err));
    } finally {
      setRestoringVersionId(null);
    }
  }

  const refreshWebsite = useCallback(() => {
    websitesApi.get(id).then(setWebsite).catch(() => {});
  }, [id]);

  async function handleDelete() {
    if (!website) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await websitesApi.delete(website.id);
      navigate(backTo, { replace: true });
    } catch (err) {
      setDeleteError(errorMessage(err));
      setDeleting(false);
    }
  }

  function closeDelete() {
    if (deleting) return;
    setConfirmDelete(false);
    setDeleteError(null);
  }

  if (loadError) {
    return (
      <div className="grid min-h-[70vh] place-items-center px-6 text-center">
        <div className="max-w-sm">
          <h1 className="text-xl font-semibold text-ink">
            {loadError.notFound ? "Website not found" : "Couldn't load website"}
          </h1>
          <p className="mt-2 text-sm text-ink-body">
            {loadError.notFound
              ? "It may have been deleted, or you don't have access to it."
              : loadError.message}
          </p>
          <Link
            to={backTo}
            className={`${buttonVariants({ variant: "outline" })} mt-6`}
          >
            <ArrowLeft className="size-4" aria-hidden /> Back to websites
          </Link>
        </div>
      </div>
    );
  }

  if (!website || !site) {
    return (
      <div className="grid min-h-[70vh] place-items-center">
        <Spinner size="lg" aria-label="Loading website" />
      </div>
    );
  }

  const previewUrl = `/websites/${website.id}/preview`;
  const editUrl = `/websites/${website.id}/edit`;
  const liveSiteUrl = getLiveSiteUrl(website.subdomain, website.customDomain);
  const needsPublish =
    website.status !== "PUBLISHED" || website.hasUnpublishedChanges;
  const backupVersions = versions.filter((version) => version.source === "BACKUP");
  const visiblePages = website.draft.pages.filter((page) => page.visible);

  return (
    <div className="px-6 py-8 sm:px-8">
      <div className="space-y-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-sm"
        >
          <Link
            to={back.to}
            state={back.state}
            className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-4" aria-hidden />
            {back.label}
          </Link>
          <span className="text-line-strong" aria-hidden>
            /
          </span>
          <span className="truncate font-medium text-ink">{website.name}</span>
        </nav>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="truncate text-2xl font-semibold tracking-tight text-ink">
                {website.name}
              </h1>
              <WebsiteStatusChip website={website} />
            </div>
            <p className="mt-1 font-mono text-sm text-ink-muted">
              {website.subdomain}
              {isAdmin && (
                <span className="font-sans"> · {website.clientName}</span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {website.status === "PUBLISHED" && (
              <a
                href={liveSiteUrl}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ size: "sm", variant: "secondary" })}
                title="Visit live published site"
              >
                <Globe className="size-4 text-emerald-500" aria-hidden /> Visit
                live site
              </a>
            )}
            {/* Code download is for platform super admins only. */}
            {isAdmin && (
              <Button
                size="sm"
                variant="outline"
                onPress={() => setDownloadOpen(true)}
                onMouseEnter={() => void DownloadCodeDialog.preload()}
                onFocus={() => void DownloadCodeDialog.preload()}
              >
                <Code2 className="size-4" aria-hidden /> Download code
              </Button>
            )}
            <Link
              to={previewUrl}
              className={buttonVariants({ size: "sm", variant: "outline" })}
            >
              <Eye className="size-4" aria-hidden /> Preview
            </Link>
            <Link
              to={editUrl}
              state={editorState}
              className={buttonVariants({
                size: "sm",
                variant: needsPublish ? "outline" : "primary",
              })}
            >
              <Pencil className="size-4" aria-hidden /> Edit site
            </Link>
            {needsPublish && (
              <Button size="sm" onPress={startPublish} isPending={publishing}>
                <Rocket className="size-4" aria-hidden /> Publish
              </Button>
            )}
          </div>
        </div>

        {publishError && <FormAlert status="danger">{publishError}</FormAlert>}

        {hosting && tab !== "hosting" && tab !== "domains" && (
          <HostingAlert source={hostingAlertFromWebsite(hosting)} onOpen={() => setTab("hosting")} />
        )}

        <ProjectTabs
          value={tab}
          onChange={setTab}
          showShop={showShop}
          showAppointments={showAppointments}
          showChatbot={showChatbot}
          showLanguages={showLanguages}
          showNewsletter={showNewsletter}
          showQr={showQr}
          showAccounts={showAccounts}
          showProduction={showProduction}
          showRooms={showRooms}
        />

        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <SitePreviewCard
                site={site}
                address={website.subdomain}
                previewUrl={previewUrl}
              />

              <Panel title="Details">
                <dl className="divide-y divide-line px-5">
                  <DetailRow label="Status">
                    <WebsiteStatusChip website={website} />
                  </DetailRow>
                  <DetailRow label="Live site">
                    {website.status === "PUBLISHED" ? (
                      <LiveSiteLink
                        subdomain={website.subdomain}
                        customDomain={website.customDomain}
                      />
                    ) : (
                      <span className="font-normal text-ink-muted">
                        Not live yet
                      </span>
                    )}
                  </DetailRow>
                  {hosting && (hosting.enabled || hosting.subscription) && (
                    <DetailRow label="Hosting">
                      <button
                        type="button"
                        onClick={() => setTab("hosting")}
                        className="inline-flex items-center gap-2 hover:text-brand"
                      >
                        <HostingStatusChip subscription={hosting.subscription} />
                        {hosting.subscription?.currentPeriodEnd && (
                          <span className="text-ed-sm font-normal text-ink-body">
                            {planLabel(hosting.subscription)} · till{" "}
                            {formatBillingDate(hosting.subscription.currentPeriodEnd)}
                          </span>
                        )}
                      </button>
                    </DetailRow>
                  )}
                  <DetailRow label="Builder">
                    {BUILDER_LABELS[website.builderType]}
                  </DetailRow>
                  <DetailRow label="Last published">
                    {website.publishedAt
                      ? formatDateTime(website.publishedAt)
                      : "Never"}
                  </DetailRow>
                  <DetailRow label="Last edited">
                    {formatDateTime(website.draft.draftUpdatedAt)}
                  </DetailRow>
                  <DetailRow label="Created">
                    {formatDateTime(website.createdAt)}
                  </DetailRow>
                </dl>
              </Panel>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Panel
                title={`Pages · ${visiblePages.length}`}
                action={
                  <Link
                    to={editUrl}
              state={editorState}
                    className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"
                  >
                    Manage <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                }
              >
                <ul className="divide-y divide-line">
                  {website.draft.pages.map((page) => (
                    <li
                      key={page.id}
                      className="flex items-center gap-3 px-5 py-3 text-sm"
                    >
                      <FileText
                        className="size-4 shrink-0 text-ink-muted"
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 truncate font-medium text-ink">
                        {page.name}
                      </span>
                      {!page.visible && (
                        <span className="text-xs text-ink-muted">Hidden</span>
                      )}
                      <span className="font-mono text-xs text-ink-muted">
                        {page.slug}
                      </span>
                    </li>
                  ))}
                </ul>
              </Panel>

              <Panel
                title="Recent backups"
                action={
                  backupVersions.length > RECENT_DEPLOYMENTS && (
                    <button
                      type="button"
                      onClick={() => setTab("deployments")}
                      className="text-sm text-ink-muted hover:text-ink"
                    >
                      View all
                    </button>
                  )
                }
              >
                <DeploymentList
                  versions={backupVersions.slice(0, RECENT_DEPLOYMENTS)}
                  embedded
                  onRestore={(version) => {
                    setRestoreError(null);
                    setRestoreTarget(version);
                  }}
                  restoringVersionId={restoringVersionId}
                  emptyTitle="No backups yet"
                  emptyText="System backups will appear here after the first backup run."
                />
              </Panel>
            </div>
          </div>
        )}

        {tab === "deployments" && (
          <DeploymentList
            versions={backupVersions}
            onRestore={(version) => {
              setRestoreError(null);
              setRestoreTarget(version);
            }}
            restoringVersionId={restoringVersionId}
            emptyTitle="No backups yet"
            emptyText="System backups will appear here after the first backup run."
          />
        )}

        {tab === "domains" && (
          <DomainsPanel
            website={website}
            isAdmin={isAdmin}
            hosting={hosting}
            onHostingChange={setHosting}
            onChanged={refreshWebsite}
          />
        )}

        {tab === "hosting" &&
          (hosting ? (
            <WebsiteHostingPanel
              hosting={hosting}
              isAdmin={isAdmin}
              onChange={setHosting}
              onPay={() => setCheckoutOpen(true)}
            />
          ) : (
            <div className="grid place-items-center py-16">
              <Spinner aria-label="Loading hosting" />
            </div>
          ))}

        {tab === "search" && <SearchConsolePanel websiteId={website.id} />}

        {tab === "shop" && <ShopPanel website={website} onChange={setWebsite} />}
        {tab === "accounts" && <AccountsPanel website={website} onChange={setWebsite} />}
        {tab === "appointments" && <AppointmentsPanel website={website} onChange={setWebsite} />}
        {tab === "chatbot" && <ChatbotPanel website={website} />}
        {tab === "languages" && <LanguagesPanel website={website} />}
        {tab === "newsletter" && <NewsletterPanel website={website} />}
        {tab === "qr" && <QrCodesPanel website={website} />}
        {tab === "production" && <ProductionPanel website={website} />}
        {tab === "rooms" && <RoomsPanel website={website} />}

        {tab === "settings" && (
          <ProjectSettingsPanel
            website={website}
            onSaved={setWebsite}
            onDelete={() => setConfirmDelete(true)}
            onUnpublish={() => {
              setUnpublishError(null);
              setConfirmUnpublish(true);
            }}
          />
        )}
      </div>

      <CommonModal
        isOpen={confirmDelete}
        onClose={closeDelete}
        headerDetails={{
          icon: <Trash2 className="size-4.5" />,
          title: "Delete website",
          description: `${website.name} · ${website.subdomain}`,
        }}
        iconTone="danger"
        size="sm"
        primaryAction={{
          label: "Delete website",
          onPress: handleDelete,
          isPending: deleting,
          tone: "danger",
        }}
        secondaryAction={{
          label: "Cancel",
          onPress: closeDelete,
          isDisabled: deleting,
        }}
      >
        <div className="space-y-2.5">
          <p>
            Are you sure you want to delete{" "}
            <strong className="font-semibold text-ink">“{website.name}”</strong>
            ? All pages and deployments will be permanently removed. This can't
            be undone.
          </p>
          {deleteError && <FormAlert status="danger">{deleteError}</FormAlert>}
        </div>
      </CommonModal>

      <CommonModal
        isOpen={confirmPublish}
        onClose={() => !publishing && setConfirmPublish(false)}
        headerDetails={{
          icon: <Rocket className="size-4.5" />,
          title: "Publish website",
          description: `${website.name} · ${website.subdomain}`,
        }}
        size="lg"
        primaryAction={{
          label: "Confirm & Publish",
          onPress: handlePublish,
          isPending: publishing,
        }}
        secondaryAction={{
          label: "Cancel",
          onPress: () => setConfirmPublish(false),
          isDisabled: publishing,
        }}
      >
        <div className="space-y-3.5">
          <p className="text-xs text-ink-body">
            A new production snapshot will be generated from your draft and
            published live at{" "}
            <strong className="font-mono text-ink">
              {getLiveSiteDomain(website.subdomain, website.customDomain)}
            </strong>
            .
          </p>
          {website.seoToolsEnabled && <PublishSeoAudit website={website} />}
          {publishError && (
            <FormAlert status="danger">{publishError}</FormAlert>
          )}
        </div>
      </CommonModal>

      <CommonModal
        isOpen={confirmUnpublish}
        onClose={() => !unpublishing && setConfirmUnpublish(false)}
        headerDetails={{
          icon: <CloudOff className="size-4.5" />,
          title: "Unpublish website",
          description: `${website.name} · ${website.subdomain}`,
        }}
        iconTone="danger"
        size="sm"
        primaryAction={{
          label: "Unpublish",
          onPress: handleUnpublish,
          isPending: unpublishing,
          tone: "danger",
        }}
        secondaryAction={{
          label: "Cancel",
          onPress: () => setConfirmUnpublish(false),
          isDisabled: unpublishing,
        }}
      >
        <div className="space-y-2.5">
          <p>
            Visitors will see a "not found" page on every address of this
            website, including connected domains. Publish again at any time to
            bring it back.
          </p>
          {unpublishError && (
            <FormAlert status="danger">{unpublishError}</FormAlert>
          )}
        </div>
      </CommonModal>

      <CommonModal
        isOpen={restoreTarget !== null}
        onClose={() => restoringVersionId === null && setRestoreTarget(null)}
        headerDetails={{
          icon: <Rocket className="size-4.5" />,
          title: "Restore deployment",
          description: restoreTarget ? `Version v${restoreTarget.version}` : website.name,
        }}
        size="sm"
        primaryAction={{
          label: "Restore",
          onPress: handleRestoreVersion,
          isPending: restoringVersionId !== null,
        }}
        secondaryAction={{
          label: "Cancel",
          onPress: () => setRestoreTarget(null),
          isDisabled: restoringVersionId !== null,
        }}
      >
        <div className="space-y-2.5">
          <p>
            The live website will switch to this snapshot. Your current draft stays unchanged.
          </p>
          {restoreError && <FormAlert status="danger">{restoreError}</FormAlert>}
        </div>
      </CommonModal>

      {hosting && (
        <HostingCheckoutModal
          isOpen={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          hosting={hosting}
          isAdmin={isAdmin}
          onPaid={handlePaid}
          onHostingChange={setHosting}
        />
      )}

      <PublishSuccessModal
        isOpen={success !== null}
        onClose={() => setSuccess(null)}
        website={website}
        hosting={hosting}
        title={success?.title}
      />

      {isAdmin && downloadOpen && (
        <Suspense fallback={null}>
          <DownloadCodeDialog
            websiteId={website.id}
            isOpen={downloadOpen}
            onClose={() => setDownloadOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
