import { useEffect, useState } from "react";
import DeleteCategoryDialog from "./DeleteCategoryDialog.tsx";
import { Button, Label, Spinner, Switch } from "@heroui/react";
import { ArrowUpDown, ChevronLeft, FileSpreadsheet, ImagePlus, Pencil, Plus, Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { shopApi, type ShopCategory, type ShopProduct } from "../../api/shop.ts";
import { errorMessage } from "../../api/http.ts";
import { formatPaise } from "../../api/wallet.ts";
import { websitesApi, type WebsiteDetail } from "../../api/websites.ts";
import ShopCouponsPanel from "./ShopCouponsPanel.tsx";
import OffersPanel from "../offers/OffersPanel.tsx";
import ShopCustomersPanel from "./ShopCustomersPanel.tsx";
import ShopDeliveryPanel from "./ShopDeliveryPanel.tsx";
import ShopInvoiceTemplatePanel from "./ShopInvoiceTemplatePanel.tsx";
import { ShopInventoryLogPanel, ShopInventoryPanel } from "./ShopInventoryPanel.tsx";
import SlotStockPanel from "./SlotStockPanel.tsx";
import ShopOrderEmailsPanel from "./ShopOrderEmailsPanel.tsx";
import ShopPaymentLogsPanel from "./ShopPaymentLogsPanel.tsx";
import { useAwaitingReturnsCount } from "./use-awaiting-returns.ts";
import ShopReturnsPanel from "./ShopReturnsPanel.tsx";
import ShopOrdersPanel from "./ShopOrdersPanel.tsx";
import PosSettingsCard from "./pos/PosSettingsCard.tsx";
import CategoryRow from "./CategoryRow.tsx";
import CategoryGroupsBar from "./CategoryGroupsBar.tsx";
import DeliverySettingsCard from "./DeliverySettingsCard.tsx";
import StockCountCard from "./StockCountCard.tsx";
import SellingModeCard from "./SellingModeCard.tsx";
import PriceRequestCard from "./PriceRequestCard.tsx";
import StockAlertsPanel from "./StockAlertsPanel.tsx";
import ShopLoyaltyPanel from "./loyalty/ShopLoyaltyPanel.tsx";
import ShopGiftCardsPanel from "./gift-cards/ShopGiftCardsPanel.tsx";
import DeliveryAreasCard from "./DeliveryAreasCard.tsx";
import ShopRazorpayPanel from "./ShopRazorpayPanel.tsx";
import ShopWhatsAppPanel from "./whatsapp/ShopWhatsAppPanel.tsx";
import ProductForm from "./product-form/ProductForm.tsx";
import ProductImportModal from "./ProductImportModal.tsx";
import HomeProductsDialog from "./HomeProductsDialog.tsx";
import { blankProduct, draftFromProduct, type ProductDraft } from "./product-form/product-draft.ts";
import FormAlert from "../ui/FormAlert.tsx";
import TempleSchedulePanel from "../temple/TempleSchedulePanel.tsx";
import TempleFestivalsPanel from "../temple/TempleFestivalsPanel.tsx";
import CoursesPanel from "../institute/CoursesPanel.tsx";
import WorkshopsPanel from "../institute/WorkshopsPanel.tsx";
import CollectionsPanel from "../jewellery/CollectionsPanel.tsx";
import PortfolioPanel from "../jewellery/PortfolioPanel.tsx";
import SchoolSections from "../school/SchoolSections.tsx";
import InstituteSetupCard from "../institute/InstituteSetupCard.tsx";
import ShopTabs from "./ShopTabs.tsx";
import Allowed from "../../auth/Allowed.tsx";
import { useMay } from "../../auth/use-may.ts";
import { parseShopSection, type ShopSection } from "./shop-sections.ts";
import TempleProgrammesPanel from "../temple/TempleProgrammesPanel.tsx";
import { TEMPLE_GROUPS } from "../../api/temple-content.ts";
import { variantOptions, variantPhotos } from "./product-variants.ts";

function coverUrl(product: ShopProduct): string | null {
  return product.images?.[0]?.url ?? product.variants.find((variant) => (variant.images?.length ?? 0) > 0)?.images[0]?.url ?? null;
}

function priceLabel(product: ShopProduct): string {
  const prices = product.variants.map((variant) => variant.pricePaise);
  if (prices.length === 0) return "No price";
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  return low === high ? formatPaise(low) : `${formatPaise(low)} – ${formatPaise(high)}`;
}

function optionSummary(product: ShopProduct): string {
  const names = [...new Set(product.optionSets.flatMap((set) => set.options.map((option) => option.name)))];
  const count = `${product.variants.length} ${product.variants.length === 1 ? "variant" : "variants"}`;
  return names.length > 0 ? `${names.join(", ")} · ${count}` : count;
}

export default function ShopPanel({
  website,
  onChange,
  settingsInSidebar = false,
}: {
  website: WebsiteDetail;
  onChange: (website: WebsiteDetail) => void;
  /** The client's Shop page: Settings is a sidebar link, not a tab. */
  settingsInSidebar?: boolean;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isStaff, may } = useMay();
  const site = isStaff ? { ...website, staffMay: may } : website;
  const section = parseShopSection(searchParams.get("section"), website.shopEnabled, site);

  function setSection(next: ShopSection) {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        params.set("tab", "shop");
        params.set("section", next);
        return params;
      },
      { replace: true },
    );
  }

  const [turning, setTurning] = useState(false);
  const [turnError, setTurnError] = useState<string | null>(null);
  const [savingCancelPolicy, setSavingCancelPolicy] = useState(false);
  const [cancelPolicyError, setCancelPolicyError] = useState<string | null>(null);
  const [cancelPolicyMessage, setCancelPolicyMessage] = useState<string | null>(null);
  const [cancelUntilDraft, setCancelUntilDraft] = useState<"" | "paid" | "processing" | "shipped">(
    website.shopCancelUntilStatus ?? "",
  );
  const [savingReturnPolicy, setSavingReturnPolicy] = useState(false);
  const [returnPolicyError, setReturnPolicyError] = useState<string | null>(null);
  const [returnPolicyMessage, setReturnPolicyMessage] = useState<string | null>(null);
  const [returnsEnabledDraft, setReturnsEnabledDraft] = useState(website.shopReturnDays != null);
  const [returnDaysDraft, setReturnDaysDraft] = useState(String(website.shopReturnDays ?? 7));
  const [returnGuidelinesDraft, setReturnGuidelinesDraft] = useState<string[]>(
    website.shopReturnGuidelines.length > 0 ? website.shopReturnGuidelines : [""],
  );
  const [savingGstPolicy, setSavingGstPolicy] = useState(false);
  const [gstPolicyError, setGstPolicyError] = useState<string | null>(null);
  const [gstPolicyMessage, setGstPolicyMessage] = useState<string | null>(null);
  const [gstPercentDraft, setGstPercentDraft] = useState(String(website.shopGstPercent ?? 0));
  const [priceIncludesGstDraft, setPriceIncludesGstDraft] = useState(website.shopPriceIncludesGst !== false);

  useEffect(() => {
    setCancelUntilDraft(website.shopCancelUntilStatus ?? "");
  }, [website.shopCancelUntilStatus]);

  useEffect(() => {
    setReturnsEnabledDraft(website.shopReturnDays != null);
    setReturnDaysDraft(String(website.shopReturnDays ?? 7));
    setReturnGuidelinesDraft(website.shopReturnGuidelines.length > 0 ? website.shopReturnGuidelines : [""]);
  }, [website.shopReturnDays, website.shopReturnGuidelines]);

  useEffect(() => {
    setGstPercentDraft(String(website.shopGstPercent ?? 0));
    setPriceIncludesGstDraft(website.shopPriceIncludesGst !== false);
  }, [website.shopGstPercent, website.shopPriceIncludesGst]);

  async function setShopEnabled(shopEnabled: boolean) {
    setTurning(true);
    setTurnError(null);
    try {
      onChange(await websitesApi.update(website.id, { shopEnabled }));
    } catch (err) {
      setTurnError(errorMessage(err));
    } finally {
      setTurning(false);
    }
  }

  async function saveCancelPolicy() {
    setSavingCancelPolicy(true);
    setCancelPolicyError(null);
    setCancelPolicyMessage(null);
    try {
      onChange(
        await websitesApi.update(website.id, {
          shopCancelUntilStatus: cancelUntilDraft === "" ? null : cancelUntilDraft,
        }),
      );
      setCancelPolicyMessage("Cancellation policy saved.");
    } catch (err) {
      setCancelPolicyError(errorMessage(err));
    } finally {
      setSavingCancelPolicy(false);
    }
  }

  const cancelPolicyDirty = (website.shopCancelUntilStatus ?? "") !== cancelUntilDraft;

  async function saveReturnPolicy() {
    const days = Number(returnDaysDraft);
    if (returnsEnabledDraft && (!Number.isInteger(days) || days < 1 || days > 365)) {
      setReturnPolicyError("Enter a return window between 1 and 365 days.");
      return;
    }
    setSavingReturnPolicy(true);
    setReturnPolicyError(null);
    setReturnPolicyMessage(null);
    try {
      onChange(
        await websitesApi.update(website.id, {
          shopReturnDays: returnsEnabledDraft ? days : null,
          shopReturnGuidelines: returnGuidelinesDraft.map((line) => line.trim()).filter(Boolean),
        }),
      );
      setReturnPolicyMessage("Return policy saved.");
    } catch (err) {
      setReturnPolicyError(errorMessage(err));
    } finally {
      setSavingReturnPolicy(false);
    }
  }

  const cleanedGuidelines = returnGuidelinesDraft.map((line) => line.trim()).filter(Boolean);
  const savedGuidelines = website.shopReturnGuidelines;
  const returnPolicyDirty =
    returnsEnabledDraft !== (website.shopReturnDays != null) ||
    (returnsEnabledDraft && Number(returnDaysDraft) !== (website.shopReturnDays ?? 7)) ||
    cleanedGuidelines.join("\n") !== savedGuidelines.join("\n");

  async function saveGstPolicy() {
    const percent = Number(gstPercentDraft);
    if (!Number.isInteger(percent) || percent < 0 || percent > 100) {
      setGstPolicyError("GST percent must be a whole number from 0 to 100.");
      return;
    }
    setSavingGstPolicy(true);
    setGstPolicyError(null);
    setGstPolicyMessage(null);
    try {
      onChange(
        await websitesApi.update(website.id, {
          shopGstPercent: percent,
          shopPriceIncludesGst: priceIncludesGstDraft,
        }),
      );
      setGstPolicyMessage("GST settings saved.");
    } catch (err) {
      setGstPolicyError(errorMessage(err));
    } finally {
      setSavingGstPolicy(false);
    }
  }

  const gstPolicyDirty =
    Number(gstPercentDraft) !== (website.shopGstPercent ?? 0) ||
    priceIncludesGstDraft !== (website.shopPriceIncludesGst !== false);

  const awaitingReturns = useAwaitingReturnsCount(website.id, website.shopEnabled, section);

  return (
    <div className="space-y-4">
      {website.canSetUpInstitute && !isStaff && <InstituteSetupCard website={website} onChange={onChange} />}
      <ShopTabs site={site} section={section} onSelect={setSection} awaitingReturns={awaitingReturns} settingsInSidebar={settingsInSidebar} />

      {section === "settings" && (
        <div className="space-y-4">
          <section className="rounded-xl border border-line bg-surface p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <h2 className="text-base font-semibold text-ink">Shop settings</h2>
                <p className="mt-1 text-sm text-ink-body">
                  {website.shopEnabled
                    ? "Products and categories stay saved if you turn the shop off. Turn it back on to keep editing them."
                    : "Turn the shop on for this website, then add categories and products."}
                </p>
              </div>
              <Switch isSelected={website.shopEnabled} onChange={setShopEnabled} isDisabled={turning}>
                <Switch.Content>
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                  <Label className="text-sm text-ink">{website.shopEnabled ? "Shop on" : "Shop off"}</Label>
                </Switch.Content>
              </Switch>
            </div>
            {turnError && (
              <div className="mt-4">
                <FormAlert status="danger">{turnError}</FormAlert>
              </div>
            )}
          </section>

          {website.shopEnabled && (
            <section className="rounded-xl border border-line bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-2xl">
                  <h2 className="text-base font-semibold text-ink">Guest checkout</h2>
                  <p className="mt-1 text-sm text-ink-body">
                    Let shoppers add to cart and pay without creating an account. They get an order email with a
                    tracking link and can download their invoice from that page.
                  </p>
                </div>
                <Switch
                  isSelected={website.shopAllowGuestCheckout}
                  onChange={(shopAllowGuestCheckout) => {
                    void (async () => {
                      try {
                        onChange(await websitesApi.update(website.id, { shopAllowGuestCheckout }));
                      } catch (err) {
                        setTurnError(errorMessage(err));
                      }
                    })();
                  }}
                  isDisabled={turning}
                >
                  <Switch.Content>
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    <Label className="text-sm text-ink">
                      {website.shopAllowGuestCheckout ? "Guest checkout on" : "Guest checkout off"}
                    </Label>
                  </Switch.Content>
                </Switch>
              </div>
            </section>
          )}

          {/* COD, delivery slots and delivery areas belong to templates that ship them (e.g. ARA Shops). */}
          {website.shopEnabled && website.shopDeliveryOptions && (website.shopDeliveryPicker || website.activeModules.includes("shop.cod")) && <DeliverySettingsCard website={website} onChange={onChange} />}

          {website.shopEnabled && website.shopDeliveryOptions && website.shopDeliveryPicker && <DeliveryAreasCard website={website} onChange={onChange} />}

          {website.shopEnabled && <SellingModeCard website={website} onChange={onChange} />}

          {website.shopEnabled && <StockCountCard website={website} onChange={onChange} />}

          {website.shopEnabled && <PriceRequestCard website={website} onChange={onChange} />}

          {website.shopEnabled && website.activeModules.includes("shop.pos") && <PosSettingsCard website={website} onChange={onChange} />}

          {website.shopEnabled && (
            <section className="rounded-xl border border-line bg-surface p-6">
              <div className="max-w-2xl">
                <h2 className="text-base font-semibold text-ink">Order cancellation</h2>
                <p className="mt-1 text-sm text-ink-body">
                  Choose how far along an order can be before shoppers may cancel it themselves. Cancelled paid
                  orders are refunded automatically, and stock is put back.
                </p>
              </div>
              <div className="mt-5 max-w-md space-y-4">
                <label className="grid gap-1 text-sm font-medium text-ink">
                  Customers can cancel up to
                  <select
                    value={cancelUntilDraft}
                    onChange={(event) =>
                      setCancelUntilDraft(event.target.value as "" | "paid" | "processing" | "shipped")
                    }
                    className="h-10 rounded-lg border border-ed-border bg-surface px-3 text-sm font-normal text-ink"
                  >
                    <option value="">Customers cannot cancel</option>
                    <option value="paid">Paid (before processing)</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                  </select>
                </label>
                <p className="text-xs text-ink-muted">
                  {cancelUntilDraft === ""
                    ? "Only you can cancel orders from the Orders tab."
                    : cancelUntilDraft === "paid"
                      ? "Shoppers can cancel while the order is pending payment or paid."
                      : cancelUntilDraft === "processing"
                        ? "Shoppers can cancel until you mark the order as shipped."
                        : "Shoppers can cancel until the order is marked delivered."}
                </p>
                {cancelPolicyError && <FormAlert status="danger">{cancelPolicyError}</FormAlert>}
                {cancelPolicyMessage && <FormAlert status="success">{cancelPolicyMessage}</FormAlert>}
                <Button
                  size="sm"
                  onPress={() => void saveCancelPolicy()}
                  isDisabled={savingCancelPolicy || !cancelPolicyDirty}
                >
                  {savingCancelPolicy ? "Saving…" : "Save policy"}
                </Button>
              </div>
            </section>
          )}

          {website.shopEnabled && (
            <section className="rounded-xl border border-line bg-surface p-6">
              <div className="max-w-2xl">
                <h2 className="text-base font-semibold text-ink">Return policy</h2>
                <p className="mt-1 text-sm text-ink-body">
                  Set the default return window and guideline points for this shop. You can turn returns off or
                  change the days on individual products.
                </p>
              </div>
              <div className="mt-5 max-w-xl space-y-4">
                <Switch isSelected={returnsEnabledDraft} onChange={setReturnsEnabledDraft}>
                  <Switch.Content>
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    <Label className="text-sm text-ink">{returnsEnabledDraft ? "Returns on" : "Returns off"}</Label>
                  </Switch.Content>
                </Switch>
                {returnsEnabledDraft && (
                  <>
                    <label className="grid gap-1 text-sm font-medium text-ink">
                      Default return window (days)
                      <input
                        type="number"
                        min={1}
                        max={365}
                        value={returnDaysDraft}
                        onChange={(event) => setReturnDaysDraft(event.target.value)}
                        className="h-10 rounded-lg border border-ed-border bg-surface px-3 text-sm font-normal text-ink"
                      />
                    </label>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-medium text-ink">Guideline points</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onPress={() => setReturnGuidelinesDraft((current) => [...current, ""])}
                          isDisabled={returnGuidelinesDraft.length >= 12}
                        >
                          Add point
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {returnGuidelinesDraft.map((line, index) => (
                          <div key={index} className="flex gap-2">
                            <input
                              type="text"
                              value={line}
                              maxLength={240}
                              placeholder="e.g. Item must be unused and in original packaging"
                              onChange={(event) =>
                                setReturnGuidelinesDraft((current) =>
                                  current.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)),
                                )
                              }
                              className="h-10 min-w-0 flex-1 rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink"
                            />
                            <Button
                              size="sm"
                              variant="outline"
                              onPress={() =>
                                setReturnGuidelinesDraft((current) =>
                                  current.length <= 1 ? [""] : current.filter((_, itemIndex) => itemIndex !== index),
                                )
                              }
                            >
                              Remove
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                {returnPolicyError && <FormAlert status="danger">{returnPolicyError}</FormAlert>}
                {returnPolicyMessage && <FormAlert status="success">{returnPolicyMessage}</FormAlert>}
                <Button
                  size="sm"
                  onPress={() => void saveReturnPolicy()}
                  isDisabled={savingReturnPolicy || !returnPolicyDirty}
                >
                  {savingReturnPolicy ? "Saving…" : "Save return policy"}
                </Button>
              </div>
            </section>
          )}

          {website.shopEnabled && (
            <section className="rounded-xl border border-line bg-surface p-6">
              <div className="max-w-2xl">
                <h2 className="text-base font-semibold text-ink">GST defaults</h2>
                <p className="mt-1 text-sm text-ink-body">
                  Default tax settings for this shop. Individual products can override them.
                </p>
              </div>
              <div className="mt-5 max-w-xl space-y-4">
                <Switch isSelected={priceIncludesGstDraft} onChange={setPriceIncludesGstDraft}>
                  <Switch.Content>
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    <Label className="text-sm text-ink">
                      {priceIncludesGstDraft ? "Price includes GST" : "Price + GST"}
                    </Label>
                  </Switch.Content>
                </Switch>
                <p className="text-xs text-ink-muted">
                  {priceIncludesGstDraft
                    ? "Entered product prices already include GST. Customers pay the price you set."
                    : "GST is added on top of entered product prices at checkout."}
                </p>
                <label className="grid gap-1 text-sm font-medium text-ink">
                  Default GST percent
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={1}
                    value={gstPercentDraft}
                    onChange={(event) => setGstPercentDraft(event.target.value)}
                    className="h-10 rounded-lg border border-ed-border bg-surface px-3 text-sm font-normal text-ink"
                  />
                </label>
                {gstPolicyError && <FormAlert status="danger">{gstPolicyError}</FormAlert>}
                {gstPolicyMessage && <FormAlert status="success">{gstPolicyMessage}</FormAlert>}
                <Button
                  size="sm"
                  onPress={() => void saveGstPolicy()}
                  isDisabled={savingGstPolicy || !gstPolicyDirty}
                >
                  {savingGstPolicy ? "Saving…" : "Save GST settings"}
                </Button>
              </div>
            </section>
          )}
        </div>
      )}

      {section === "razorpay" && <ShopRazorpayPanel websiteId={website.id} />}
      {section === "temple-schedule" && website.hasTempleSchedule && <TempleSchedulePanel website={website} />}
      {section === "temple-festivals" && website.hasTempleSchedule && <TempleFestivalsPanel website={website} />}
      {section === "temple-programmes" && website.hasTempleSchedule && <TempleProgrammesPanel website={website} />}
      {section === "institute-courses" && website.hasInstitute && <CoursesPanel website={website} />}
      {section === "institute-workshops" && website.hasInstitute && <WorkshopsPanel website={website} />}
      {website.hasSchool && <SchoolSections section={section} website={website} />}
      {section === "jewellery-collections" && website.hasJewellery && <CollectionsPanel website={website} />}
      {section === "jewellery-portfolio" && website.hasJewellery && <PortfolioPanel website={website} />}
      {section === "razorpay-logs" && website.shopEnabled && <ShopPaymentLogsPanel websiteId={website.id} />}

      {(section === "category" ||
        section === "products" ||
        section === "customers" ||
        section === "orders" ||
        section === "returns" ||
        section === "coupons" ||
        section === "offers" ||
        section === "delivery" ||
        section === "invoice-template" ||
        section === "order-emails" ||
        section === "inventory" ||
        section === "inventory-log" ||
        section === "stock-alerts" ||
        section === "loyalty" ||
        section === "gift-cards" ||
        section === "razorpay-logs") &&
        !website.shopEnabled && (
        <section className="rounded-xl border border-line bg-surface px-6 py-12 text-center">
          <p className="text-sm text-ink-body">Turn the shop on in Shop settings before managing categories, products, customers, orders, coupons, or stock.</p>
          <Button size="sm" variant="outline" className="mt-4" onPress={() => setSection("settings")}>
            Open shop settings
          </Button>
        </section>
      )}

      {section === "customers" && website.shopEnabled && <ShopCustomersPanel websiteId={website.id} />}
      {section === "orders" && website.shopEnabled && <ShopOrdersPanel websiteId={website.id} />}
      {section === "returns" && website.shopEnabled && <ShopReturnsPanel websiteId={website.id} />}
      {section === "coupons" && website.shopEnabled && <ShopCouponsPanel websiteId={website.id} />}
      {section === "offers" && website.shopEnabled && <OffersPanel websiteId={website.id} clientId={website.clientId} shopOn />}
      {section === "whatsapp" && website.shopEnabled && <ShopWhatsAppPanel websiteId={website.id} />}
      {section === "delivery" && website.shopEnabled && <ShopDeliveryPanel websiteId={website.id} />}
      {section === "invoice-template" && website.shopEnabled && (
        <ShopInvoiceTemplatePanel
          websiteId={website.id}
          clientId={website.clientId}
          websiteName={website.name}
          businessName={website.info.businessName}
          businessAddress={website.info.address}
        />
      )}
      {section === "order-emails" && website.shopEnabled && (
        <ShopOrderEmailsPanel websiteId={website.id} clientId={website.clientId} />
      )}
      {section === "inventory" && website.shopEnabled && (
        <>
          <SlotStockPanel websiteId={website.id} />
          <ShopInventoryPanel websiteId={website.id} />
        </>
      )}
      {section === "inventory-log" && website.shopEnabled && <ShopInventoryLogPanel websiteId={website.id} />}
      {section === "stock-alerts" && website.shopEnabled && <StockAlertsPanel websiteId={website.id} />}
      {section === "loyalty" && website.shopEnabled && website.loyaltyFeatureEnabled && <ShopLoyaltyPanel websiteId={website.id} />}
      {section === "gift-cards" && website.shopEnabled && website.giftCardFeatureEnabled && (
        <ShopGiftCardsPanel websiteId={website.id} clientId={website.clientId} shopName={website.info.businessName || website.name} />
      )}

      {(section === "category" || section === "products") && website.shopEnabled && (
        <ShopCatalog
          websiteId={website.id}
          clientId={website.clientId}
          section={section}
          shopReturnDays={website.shopReturnDays}
          shopGstPercent={website.shopGstPercent ?? 0}
          shopPriceIncludesGst={website.shopPriceIncludesGst !== false}
          shopPriceRequest={website.shopPriceRequest === true}
          templateExtras={website.shopDeliveryOptions === true}
          templeGroups={website.hasTempleSchedule}
          // Veg / non-veg marks: food shops with a delivery picker (ARA Shops).
          foodMarks={website.shopDeliveryPicker === true}
          jewelleryDetails={website.hasJewellery === true}
          productSpecs={website.hasProductSpecs === true}
        />
      )}
    </div>
  );
}

function ShopCatalog({
  websiteId,
  clientId,
  section,
  shopReturnDays,
  shopGstPercent,
  shopPriceIncludesGst,
  shopPriceRequest,
  templateExtras,
  templeGroups,
  foodMarks,
  jewelleryDetails,
  productSpecs,
}: {
  websiteId: string;
  clientId: string;
  section: "category" | "products";
  shopReturnDays: number | null;
  shopGstPercent: number;
  shopPriceIncludesGst: boolean;
  /** Shop settings hide prices (Request a price) unless a product says otherwise. */
  shopPriceRequest: boolean;
  /** ARA-type shops: category group / note / photo and the Veg / Non-veg field. */
  templateExtras: boolean;
  /** Temple Connect: the three fixed groups (Poojas & Seva / Temple store / Donations) that feed its pages. */
  templeGroups: boolean;
  foodMarks: boolean;
  /** Jewellery Brand: the product form has the jewellery details table. */
  jewelleryDetails: boolean;
  /** Material Depot: the product form has Technical specifications and Applications. */
  productSpecs: boolean;
}) {
  const { may } = useMay();
  const [categories, setCategories] = useState<ShopCategory[] | null>(null);
  const [products, setProducts] = useState<ShopProduct[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [categoryName, setCategoryName] = useState("");
  const [categoryGroup, setCategoryGroup] = useState("");
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [confirmCategory, setConfirmCategory] = useState<ShopCategory | null>(null);
  const [deletingCategory, setDeletingCategory] = useState(false);
  const [savingCategory, setSavingCategory] = useState(false);
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [viewing, setViewing] = useState<ShopProduct | null>(null);
  const [importing, setImporting] = useState(false);
  const [arranging, setArranging] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    shopApi
      .categories(websiteId)
      .then((loaded) => {
        if (!cancelled) setCategories(loaded);
      })
      .catch((err: unknown) => {
        if (!cancelled) setLoadError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [websiteId, reloadKey]);

  useEffect(() => {
    let cancelled = false;
    setProducts(null);
    shopApi
      .products(websiteId, { search: query || undefined, categoryId: categoryId || undefined, page, pageSize })
      .then((loaded) => {
        if (!cancelled) {
          setProducts(loaded.products);
          setTotal(loaded.total);
          if (loaded.page !== page) setPage(loaded.page);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setLoadError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [websiteId, query, categoryId, page, pageSize, reloadKey]);

  async function addCategory() {
    const name = categoryName.trim();
    if (!name) {
      setCategoryError("Enter a category name");
      return;
    }
    setSavingCategory(true);
    setCategoryError(null);
    try {
      let created = await shopApi.createCategory(websiteId, name);
      if (categoryGroup) created = await shopApi.updateCategory(websiteId, created.id, { name: created.name, group: categoryGroup });
      setCategories((current) => [...(current ?? []), created].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name)));
      setCategoryName("");
    } catch (err) {
      setCategoryError(errorMessage(err));
    } finally {
      setSavingCategory(false);
    }
  }

  async function removeCategory(category: ShopCategory) {
    setCategoryError(null);
    setDeletingCategory(true);
    try {
      await shopApi.deleteCategory(websiteId, category.id, category.productCount > 0);
      setConfirmCategory(null);
      // Its products went too: reload the product list.
      if (category.productCount > 0) setReloadKey((key) => key + 1);
      setCategories((current) => (current ?? []).filter((item) => item.id !== category.id));
      if (categoryId === category.id) setCategoryId("");
      if (draft?.categoryId === category.id) setDraft((current) => (current ? { ...current, categoryId: "" } : current));
    } catch (err) {
      setConfirmCategory(null);
      setCategoryError(errorMessage(err));
    } finally {
      setDeletingCategory(false);
    }
  }

  function openProduct(product?: ShopProduct) {
    setDraft(product ? draftFromProduct(product, shopGstPercent, shopPriceIncludesGst) : blankProduct(categoryId || ""));
  }


  if (loadError && !categories) return <FormAlert status="danger">{loadError}</FormAlert>;
  if (!categories) {
    return (
      <div className="grid place-items-center rounded-xl border border-line bg-surface py-16">
        <Spinner aria-label="Loading shop" />
      </div>
    );
  }

  const fixedGroups = templeGroups ? TEMPLE_GROUPS.map((group) => group.name) : null;
  const categoryGroups = fixedGroups ?? [...new Set(categories.map((item) => item.group?.trim()).filter((group): group is string => Boolean(group)))];
  // Shops whose categories already use groups (Temple Connect: Poojas & Seva / Temple store / Donations) edit them too.
  const showGroups = templateExtras || categoryGroups.length > 0;

  return (
    <div>
      {arranging && <HomeProductsDialog websiteId={websiteId} onClose={() => setArranging(false)} />}
      {importing && (
        <ProductImportModal
          websiteId={websiteId}
          onClose={() => setImporting(false)}
          onImported={() => setReloadKey((key) => key + 1)}
        />
      )}
      {section === "category" && (
      <section className="rounded-xl border border-line bg-surface p-5">
        <h3 className="text-sm font-semibold text-ink">Categories</h3>
        <p className="mt-1 text-xs text-ink-muted">
          Optional — products can also be created without a category. Edit a category to set its group, photo and order;
          templates like ARA Shops build their category tiles and menu from these.
        </p>
        <Allowed to="sales.products">
        <div className="mt-4 flex max-w-xl gap-2">
          <input
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void addCategory();
              }
            }}
            placeholder="New category"
            aria-label="New category"
            className="h-9 min-w-0 flex-1 rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink"
          />
          {categoryGroups.length > 0 && (
            <select
              value={categoryGroup}
              onChange={(event) => setCategoryGroup(event.target.value)}
              aria-label="Group of the new category"
              className="h-9 rounded-lg border border-ed-border bg-surface px-2 text-sm text-ink"
            >
              <option value="">No group</option>
              {categoryGroups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          )}
          <Button size="sm" variant="outline" onPress={addCategory} isPending={savingCategory} aria-label="Add category">
            <Plus className="size-4" aria-hidden />
          </Button>
        </div>
        </Allowed>
        {categoryError && <p className="mt-2 text-xs text-ed-danger">{categoryError}</p>}
        {fixedGroups && (
          <div className="mt-4 rounded-lg border border-line bg-canvas p-3 text-xs text-ink">
            <p className="font-medium">Where a category shows on the temple site depends on its group:</p>
            <ul className="mt-1.5 space-y-0.5">
              {TEMPLE_GROUPS.map((group) => (
                <li key={group.name}>
                  <b>{group.name}</b> → {group.page}
                </li>
              ))}
            </ul>
            <p className="mt-1.5 text-ink-muted">
              Rename or add categories freely; each one becomes a filter chip on its page. The three groups are fixed
              because the pages read them (renaming a page or menu in Edit site does not affect this).
            </p>
          </div>
        )}
        {showGroups && may("sales.products") && <CategoryGroupsBar websiteId={websiteId} categories={categories} onChange={setCategories} />}
        <ul className="mt-4 space-y-1">
          {categories.length === 0 && <li className="text-sm text-ink-muted">No categories yet.</li>}
          {categories.map((category) => (
            <CategoryRow
              key={category.id}
              websiteId={websiteId}
              clientId={clientId}
              category={category}
              groups={categoryGroups}
              displayOptions={templateExtras}
              showGroup={showGroups}
              fixedGroups={fixedGroups}
              onSaved={(saved) =>
                setCategories((current) => (current ?? []).map((item) => (item.id === saved.id ? saved : item)).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name)))
              }
              onDelete={(item) => setConfirmCategory(item)}
            />
          ))}
        </ul>
        <DeleteCategoryDialog websiteId={websiteId} category={confirmCategory} pending={deletingCategory} onConfirm={removeCategory} onCancel={() => setConfirmCategory(null)} />
      </section>
      )}

      {section === "products" && (
      <section className="rounded-xl border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-ink">Products</h3>
            <p className="mt-0.5 text-xs text-ink-muted">Search by name, description, or variant.</p>
          </div>
          <Allowed to="sales.products">
          <div className="flex gap-2">
            {templeGroups && categories.some((item) => item.productCount > 0) && (
              <Button size="sm" variant="outline" onPress={() => setArranging(true)}>
                <ArrowUpDown className="size-4" aria-hidden /> Arrange order
              </Button>
            )}
            <Button size="sm" variant="outline" onPress={() => setImporting(true)}>
              <FileSpreadsheet className="size-4" aria-hidden /> Import
            </Button>
            <Button size="sm" onPress={() => openProduct()}>
              <Plus className="size-4" aria-hidden /> Add product
            </Button>
          </div>
          </Allowed>
        </div>

        {viewing ? (
          <ProductVariants
            product={viewing}
            shopReturnDays={shopReturnDays}
            onBack={() => setViewing(null)}
            onEdit={() => openProduct(viewing)}
          />
        ) : (
        <>
        <div className="flex flex-wrap gap-2 border-b border-line px-5 py-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products"
              aria-label="Search products"
              className="h-9 w-full rounded-lg border border-ed-border bg-surface pl-9 pr-3 text-sm text-ink"
            />
          </div>
          <select
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="h-9 rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {loadError && (
          <div className="px-5 pt-4">
            <FormAlert status="danger">{loadError}</FormAlert>
          </div>
        )}

        <div className="divide-y divide-line">
          {products === null && (
            <div className="grid place-items-center py-12">
              <Spinner aria-label="Loading products" />
            </div>
          )}
          {products?.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-ink-muted">
              {query || categoryId ? "No products match this search." : "No products yet."}
            </p>
          )}
          {products?.map((product) => {
            const cover = coverUrl(product);
            return (
            <div key={product.id} className="flex w-full items-center gap-2 px-3 py-1 hover:bg-canvas">
              <button
                type="button"
                onClick={() => setViewing(product)}
                className="flex min-w-0 flex-1 items-center justify-between gap-4 px-2 py-2 text-left"
              >
                {cover ? (
                  <img src={cover} alt="" className="size-12 shrink-0 rounded-md object-cover" />
                ) : (
                  <span className="grid size-12 shrink-0 place-items-center rounded-md bg-canvas text-ink-muted">
                    <ImagePlus className="size-4" aria-hidden />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{product.name}</span>
                  <span className="mt-0.5 block truncate text-xs text-ink-muted">
                    {[product.categoryName, optionSummary(product)].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span className="shrink-0 text-sm text-ink">{priceLabel(product)}</span>
              </button>
              <Allowed to="sales.products">
              <button
                type="button"
                onClick={() => openProduct(product)}
                aria-label={`Edit ${product.name}`}
                className="grid size-8 shrink-0 place-items-center rounded-lg text-ink-muted hover:bg-surface hover:text-ink"
              >
                <Pencil className="size-3.5" aria-hidden />
              </button>
              </Allowed>
            </div>
            );
          })}
        </div>
        {products && (
          <div className="flex items-center justify-end gap-3 border-t border-line px-5 py-3">
            {total > 0 && (
              <p className="mr-auto text-xs text-ink-muted">
                Showing {(page - 1) * pageSize + 1}–{Math.min(total, (page - 1) * pageSize + products.length)} of {total}
              </p>
            )}
            <select
              value={String(pageSize)}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              aria-label="Products per page"
              className="h-9 rounded-lg border border-ed-border bg-surface px-3 text-sm text-ink"
            >
              {[10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size} per page
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onPress={() => setPage((current) => Math.max(1, current - 1))} isDisabled={page <= 1 || total === 0}>
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                onPress={() => setPage((current) => current + 1)}
                isDisabled={total === 0 || page >= Math.max(1, Math.ceil(total / pageSize))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
        </>
        )}

        {draft && (
          <ProductForm
            websiteId={websiteId}
            clientId={clientId}
            categories={categories}
            shopReturnDays={shopReturnDays}
            shopGstPercent={shopGstPercent}
            shopPriceIncludesGst={shopPriceIncludesGst}
            shopPriceRequest={shopPriceRequest}
            showDiet={foodMarks && !templeGroups}
            showBirthStar={templeGroups}
            showDetails={jewelleryDetails}
            showSpecs={productSpecs}
            draft={draft}
            onChange={setDraft}
            onClose={() => setDraft(null)}
            onSaved={(product, previousCategoryId) => {
              setDraft(null);
              setViewing((current) => (current?.id === product.id ? product : current));
              setCategories((current) =>
                (current ?? []).map((category) => {
                  if (category.id === product.categoryId && category.id !== previousCategoryId) {
                    return { ...category, productCount: category.productCount + 1 };
                  }
                  if (previousCategoryId && category.id === previousCategoryId && category.id !== product.categoryId) {
                    return { ...category, productCount: Math.max(0, category.productCount - 1) };
                  }
                  if (!previousCategoryId && category.id === product.categoryId) {
                    return { ...category, productCount: category.productCount + 1 };
                  }
                  return category;
                }),
              );
              setProducts((current) => {
                const list = current ?? [];
                const next = list.some((item) => item.id === product.id)
                  ? list.map((item) => (item.id === product.id ? product : item))
                  : [...list, product];
                return next
                  .filter((item) => !categoryId || item.categoryId === categoryId)
                  .filter((item) => !query || matchesQuery(item, query))
                  .sort((a, b) => a.name.localeCompare(b.name));
              });
            }}
            onDeleted={(productId, previousCategoryId) => {
              setDraft(null);
              setViewing((current) => (current?.id === productId ? null : current));
              setProducts((current) => (current ?? []).filter((item) => item.id !== productId));
              setCategories((current) =>
                (current ?? []).map((category) =>
                  category.id === previousCategoryId
                    ? { ...category, productCount: Math.max(0, category.productCount - 1) }
                    : category,
                ),
              );
            }}
          />
        )}
      </section>
      )}
    </div>
  );
}

function ProductVariants({
  product,
  shopReturnDays,
  onBack,
  onEdit,
}: {
  product: ShopProduct;
  shopReturnDays: number | null;
  onBack: () => void;
  onEdit: () => void;
}) {
  const returnsOff = !shopReturnDays || product.returnsEnabled === false;
  const effectiveDays = returnsOff ? null : product.returnDays ?? shopReturnDays;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink">
          <ChevronLeft className="size-4" aria-hidden /> Products
        </button>
        <Allowed to="sales.products">
        <Button size="sm" variant="outline" onPress={onEdit}>
          <Pencil className="size-3.5" aria-hidden /> Edit
        </Button>
        </Allowed>
      </div>
      <div className="px-5 py-4">
        <h3 className="text-base font-semibold text-ink">{product.name}</h3>
        <p className="mt-0.5 text-xs text-ink-muted">
          {[product.categoryName, priceLabel(product)].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          {returnsOff
            ? "Returns off"
            : `Returns within ${effectiveDays} day${effectiveDays === 1 ? "" : "s"}${product.returnDays == null ? " (shop default)" : ""}`}
        </p>
        {product.description && <p className="mt-2 max-w-2xl text-sm text-ink-body">{product.description}</p>}
      </div>
      <ul className="divide-y divide-line border-t border-line">
        {product.variants.map((variant) => {
          const options = variantOptions(product, variant.name);
          const photos = variantPhotos(product, variant);
          return (
            <li key={variant.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start">
              {photos.length > 0 && (
                <div className="flex gap-2 overflow-x-auto">
                  {photos.map((image) => (
                    <img
                      key={image.mediaId}
                      src={image.url}
                      alt={image.alt || variant.name}
                      className="size-24 shrink-0 rounded-lg object-cover"
                    />
                  ))}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink">
                  {options.length > 0 ? options.map((option) => option.value).join(" / ") : variant.name}
                </p>
                {options.length > 0 && (
                  <p className="mt-0.5 text-xs text-ink-muted">{options.map((option) => `${option.name}: ${option.value}`).join(" · ")}</p>
                )}
                <p className="mt-1 text-sm text-ink">
                  {formatPaise(variant.pricePaise)}
                  <span className="text-ink-muted"> · {variant.quantity} on hand</span>
                  {variant.sku ? <span className="text-ink-muted"> · SKU {variant.sku}</span> : null}
                  {variant.barcode ? <span className="text-ink-muted"> · Barcode {variant.barcode}</span> : null}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function matchesQuery(product: ShopProduct, query: string): boolean {
  const needle = query.toLowerCase();
  const haystack = [product.name, product.description ?? "", product.categoryName, ...product.variants.flatMap((variant) => [variant.name, variant.sku ?? "", variant.barcode ?? ""])]
    .join(" ")
    .toLowerCase();
  return haystack.includes(needle);
}
