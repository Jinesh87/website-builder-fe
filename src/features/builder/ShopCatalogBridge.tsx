import { useEffect, useMemo, useState, type ReactNode } from "react";
import { pricesHidden, shopApi, type ShopCoupon, type ShopProduct } from "../../api/shop.ts";
import { useMay } from "../../auth/use-may.ts";
import { shopDeliveryApi } from "../../api/shop-delivery.ts";
import { ShopCatalogProvider } from "../../site-kit/shop-catalog.tsx";
import { RoomsPreviewProvider } from "../../site-kit/room-preview.tsx";
import { env } from "../../config/env.ts";
import type { ShopCancelUntilStatus, ShopCatalogCoupon, ShopCatalogDelivery, ShopCatalogProduct } from "../../site-kit/index.ts";
import { payablePaise, sharedValuePhotos, variantOptions } from "../../components/shop/product-variants.ts";
import { useEditor } from "./editor-context.ts";

function toCatalogCoupon(coupon: ShopCoupon): ShopCatalogCoupon {
  return {
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    scope: coupon.scope,
    variantId: coupon.variantId,
    variantName: coupon.variantName,
    expiresAt: coupon.expiresAt,
  };
}

function isPublicCoupon(coupon: ShopCoupon): boolean {
  if (!coupon.active) return false;
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() <= Date.now()) return false;
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) return false;
  return true;
}

function toCatalogProduct(
  product: ShopProduct,
  shop: {
    shopReturnDays?: number | null;
    shopGstPercent?: number;
    shopPriceIncludesGst?: boolean;
    shopPriceRequest?: boolean;
    shopPriceRequestLabel?: string;
  },
): ShopCatalogProduct {
  const shopReturnDays = shop.shopReturnDays;
  const returnDays =
    !shopReturnDays || shopReturnDays < 1 || product.returnsEnabled === false
      ? null
      : product.returnDays ?? shopReturnDays;
  const gstPercent = product.gstPercent ?? shop.shopGstPercent ?? 0;
  const priceIncludesGst = (product.priceIncludesGst ?? shop.shopPriceIncludesGst) !== false;
  const onRequest = pricesHidden(product.priceMode, shop.shopPriceRequest);
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    categoryName: product.categoryName,
    gstPercent,
    priceIncludesGst,
    returnDays,
    images: (product.images ?? []).map(({ url, alt }) => ({ url, alt })),
    variants: product.variants.map((variant) => {
      const own = (variant.images ?? []).map(({ url, alt }) => ({ url, alt }));
      return {
        id: variant.id,
        name: variant.name,
        pricePaise: onRequest ? 0 : payablePaise(variant.pricePaise, gstPercent, priceIncludesGst),
        quantity: variant.quantity,
        images: own.length > 0 ? own : sharedValuePhotos(product, variant.name).map(({ url, alt }) => ({ url, alt })),
        options: variantOptions(product, variant.name),
      };
    }),
    ...(onRequest ? { priceRequest: { label: askLabel(shop.shopPriceRequestLabel) } } : {}),
  };
}

type ShopWebsite = {
  id: string;
  /** Apps on for the website's owner; "rooms" makes the Room booking section show the real rooms. */
  activeModules?: string[];
  shopEnabled: boolean;
  shopFeatureEnabled: boolean;
  shopCancelUntilStatus?: ShopCancelUntilStatus | null;
  shopReturnDays?: number | null;
  shopReturnGuidelines?: string[];
  shopGstPercent?: number;
  shopPriceIncludesGst?: boolean;
  shopPriceRequest?: boolean;
  shopPriceRequestLabel?: string;
  shopCartEnabled?: boolean;
  shopQuoteBasket?: boolean;
};

/** Words on ask buttons for the shop's label setting. */
const askLabel = (label: string | undefined) =>
  label === "enquire" ? "Enquire now" : label === "quote" ? "Request a quote" : "Request a price";

/** Loads a website’s shop catalogue for editor canvas and draft preview. */
export function WebsiteShopCatalogProvider({
  website,
  productSlug,
  selection,
  children,
}: {
  website: ShopWebsite | null | undefined;
  productSlug?: string;
  selection?: Record<string, string>;
  children: ReactNode;
}) {
  const seesCoupons = useMay().may("sales.offers");
  const [products, setProducts] = useState<ShopCatalogProduct[] | null>(null);
  const [coupons, setCoupons] = useState<ShopCoupon[]>([]);
  const [delivery, setDelivery] = useState<ShopCatalogDelivery | null>(null);

  useEffect(() => {
    if (!website?.shopFeatureEnabled || !website.shopEnabled) {
      setProducts(null);
      setCoupons([]);
      setDelivery(null);
      return;
    }
    let cancel = false;
    // The canvas only ever shows a strip or one page of cards, so the first 100 products are enough;
    // big shops would otherwise download their whole catalogue every time the editor opens.
    const pageSize = 50;
    shopApi
      .products(website.id, { page: 1, pageSize })
      .then(async (first) => {
        const loaded = [...first.products];
        if (first.total > pageSize) loaded.push(...(await shopApi.products(website.id, { page: 2, pageSize })).products);
        if (!cancel) setProducts(loaded.map((product) => toCatalogProduct(product, website)));
      })
      .catch(() => {
        if (!cancel) setProducts([]);
      });
    if (seesCoupons) shopApi
      .coupons(website.id)
      .then((rows) => {
        if (!cancel) setCoupons(rows.filter(isPublicCoupon));
      })
      .catch(() => {
        if (!cancel) setCoupons([]);
      });
    shopDeliveryApi
      .get(website.id)
      .then((settings) => {
        if (!cancel) {
          setDelivery({
            enabled: settings.enabled,
            mode: settings.mode,
            label: settings.label,
            flatFeePaise: settings.flatFeePaise,
            freeAbovePaise: settings.freeAbovePaise,
            freeAfterCoupon: settings.freeAfterCoupon,
            zones: settings.zones.filter((zone) => zone.active),
            deliverOutsideZones: settings.deliverOutsideZones,
            origin:
              settings.originLat != null && settings.originLng != null ? { lat: settings.originLat, lng: settings.originLng } : null,
            locationMethod: settings.locationMethod,
            roadFactor: settings.roadFactor,
            maxDistanceKm: settings.maxDistanceKm,
            distancePricing: settings.distancePricing,
          });
        }
      })
      .catch(() => {
        if (!cancel) setDelivery(null);
      });
    return () => {
      cancel = true;
    };
  }, [website?.id, website?.shopEnabled, website?.shopFeatureEnabled, website?.shopReturnDays, seesCoupons]);

  // Match ProductDetailSection: with no slug, the canvas previews products[0].
  const previewProduct =
    (productSlug ? products?.find((product) => product.slug === productSlug) : undefined) ??
    products?.[0];
  const detailCoupons: ShopCatalogCoupon[] = previewProduct
    ? coupons
        .filter((coupon) => coupon.scope === "cart" || coupon.productId === previewProduct.id)
        .map(toCatalogCoupon)
    : coupons.filter((coupon) => coupon.scope === "cart").map(toCatalogCoupon);

  const catalog =
    website?.shopFeatureEnabled && website.shopEnabled && products
      ? {
          websiteId: website.id,
          authHref: "/login",
          accountHref: "/account",
          cancelUntilStatus: website.shopCancelUntilStatus,
          returnGuidelines: website.shopReturnGuidelines ?? [],
          ...(website.shopCartEnabled === false ? { cartOff: { label: askLabel(website.shopPriceRequestLabel) } } : {}),
          ...(website.shopQuoteBasket ? { quoteBasket: true } : {}),
          coupons: detailCoupons,
          delivery,
          products,
          productSlug,
          selection,
          live: true as const,
        }
      : null;

  const rooms = website?.activeModules?.includes("rooms") ? { websiteId: website.id, apiUrl: env.apiUrl } : null;
  const roomsKey = rooms ? `${rooms.websiteId}` : "";
  return (
    <RoomsPreviewProvider source={useStableRooms(rooms, roomsKey)}>
      <ShopCatalogProvider value={catalog}>{children}</ShopCatalogProvider>
    </RoomsPreviewProvider>
  );
}

/** Same object while the website stays the same, so the rooms aren't fetched again on every render. */
function useStableRooms<T>(value: T, key: string): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => value, [key]);
}

/** Loads this website’s shop so product sections on the canvas show the real catalogue. */
export default function ShopCatalogBridge({
  productSlug,
  selection,
  children,
}: {
  productSlug?: string;
  selection?: Record<string, string>;
  children: ReactNode;
}) {
  const { website } = useEditor();
  return (
    <WebsiteShopCatalogProvider website={website} productSlug={productSlug} selection={selection}>
      {children}
    </WebsiteShopCatalogProvider>
  );
}
