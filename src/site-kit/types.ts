/**
 * Builder data model shared by the editor preview, the AI builder and the
 * publish renderer. Everything here must stay JSON-serializable.
 */

import type { SupportPortalData, SupportTicketsData, SupportTrackData } from "./support-tickets-types.ts";
import type { BookingData } from "./booking-types.ts";
import type { RoomSearchData, RoomsData } from "./room-booking-types.ts";
import type { FontKey } from "./fonts.ts";
import type { ShowcaseData } from "./showcase-types.ts";
import type { LanguageButtonSettings, LanguageSwitcherData } from "./language-switcher-types.ts";

export type { FontKey };
export * from "./showcase-types.ts";
export * from "./language-switcher-types.ts";

export type ImageRef = {
  url: string;
  alt: string;
};

export type LinkRef = {
  label: string;
  href: string;
  actionType?: "link" | "download" | "video";
  downloadFileName?: string;
  videoUrl?: string;
  videoTitle?: string;
  icon?: string;
  iconImage?: ImageRef;
  iconPosition?: "left" | "right";
  /** Show only the icon; the label stays as the link's name for screen readers. */
  iconOnly?: boolean;
  openInNewTab?: boolean;
};

export type ButtonStyle = "filled" | "outline";
export type CardStyle = "border" | "shadow" | "flat";
export type RadiusSize = "none" | "sm" | "md" | "lg";
export type SpacingSize = "compact" | "normal" | "relaxed";

/** Phone app (installable PWA). Goes live on publish. */
export type SiteAppSettings = {
  enabled: boolean;
  /** Empty uses the business name. */
  name?: string;
  /** Under the home-screen icon, max 12 letters. Empty uses the app name. */
  shortName?: string;
  /** Square PNG 512 × 512. Empty uses the favicon, then the logo. */
  icon?: ImageRef;
  /** Phone top-bar colour. Empty uses the theme primary colour. */
  themeColor?: string;
  /** "Install app" button / iPhone hint on the site. Default on. */
  installButton?: boolean;
};

export type ThemeSettings = {
  language?: string;
  /** Browser-tab icon. Unset falls back to the website logo. */
  favicon?: ImageRef;
  /** Phone app. Unset = the owner hasn't been asked yet. */
  app?: SiteAppSettings;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    muted: string;
  };
  fonts: {
    heading: FontKey;
    body: FontKey;
  };
  buttonStyle: ButtonStyle;
  cardStyle: CardStyle;
  radius: RadiusSize;
  /** Max content width in px. */
  containerWidth: number;
  sectionSpacing: SpacingSize;
  /** Design colour scheme (Temple Connect, see design-palettes.ts); unset = the design's original colours. */
  designPalette?: "light-blue" | "green" | "saffron" | "royal-blue" | "purple" | "teal" | "custom";
  /** The owner's own two colours, used when designPalette is "custom" (#rrggbb). */
  designColors?: { main: string; accent: string };
};

export const HEADER_DESIGNS = [
  "logo-left",
  "centered",
  "classical",
  "minimalist",
  "comprehensive",
  "floating",
  "transparent",
  "glass-dock",
  "split-stacked",
  "mega-menu-grid",
  "side-drawer",
  "headline-ticker",
  "vintage-editorial",
  "boutique",
  "contact-topbar",
  "call-now",
  "contact-stacked",
  "centered-phone",
] as const;

export type HeaderDesign = (typeof HEADER_DESIGNS)[number];

/** Phone icon styles for the phone-first header designs. */
export const HEADER_PHONE_ICONS = ["phone", "phone-solid", "phone-call", "smartphone", "headset", "whatsapp"] as const;

export type HeaderPhoneIcon = (typeof HEADER_PHONE_ICONS)[number];

export type HeaderSubMenuItem = {
  label: string;
  href: string;
  description?: string;
  badge?: string;
  icon?: string;
};

export const BRAND_DISPLAY_MODES = [
  "auto",
  "logo_left",
  "logo_right",
  "logo_top",
  "logo_only",
  "text_only",
] as const;

export type BrandDisplayMode = (typeof BRAND_DISPLAY_MODES)[number];

export type HeaderMenuItem = {
  label: string;
  href: string;
  badge?: string;
  icon?: string;
  description?: string;
  children?: HeaderSubMenuItem[];
};

export type HeaderData = {
  /** Original header/footer markup from an HTML import; when set it replaces the builder design. */
  imported?: ImportedHtmlData;
  /** Imported markup kept while the builder design is shown ("Switch back to the imported …"). */
  importedHidden?: ImportedHtmlData;
  /** Style of the site-wide header, edited through the shared header section. */
  settings?: SectionSettings;
  design: HeaderDesign;
  siteName: string;
  logo?: ImageRef;
  logoDisplay?: BrandDisplayMode;
  /** Custom logo height in pixels. Default is 38px. */
  logoHeight?: number;
  logoSize?: number;
  menu: HeaderMenuItem[];
  /** Desktop position of the main navigation; falls back to settings.align, then the design's own layout. */
  navAlign?: SectionAlign;
  cta?: LinkRef;
  secondaryCta?: LinkRef;
  announcement?: string;
  announcementLink?: LinkRef;
  position?: "static" | "sticky" | "fixed" | "floating";
  sticky: boolean;
  overlay?: boolean;
  showSearch?: boolean;
  showAccount?: boolean;
  showCart?: boolean;
  /** Where a multi-language site shows its language button, and how it looks. */
  languageButton?: LanguageButtonSettings;
  /** Page the boutique header's search icon opens (the page with the product list). Unset is "/shop". */
  shopHref?: string;
  cartCount?: number;
  currency?: string;
  mobileMenuType?: "drawer" | "fullscreen" | "dropdown";
  hidden?: boolean;
  badge?: string;
  searchPlaceholder?: string;
  utilityLinks?: LinkRef[];
  tagline?: string;
  statusText?: string;
  statusColor?: HeaderStatusColor;
  /** Label on the side-drawer menu trigger. */
  menuLabel?: string;
  /** Contact block shown in the full-height curtain menu. */
  contactLabel?: string;
  contactEmail?: string;
  /** Business phone for the phone-first designs (contact-topbar, call-now, contact-stacked, centered-phone). */
  phone?: string;
  /** Small label above the phone number, e.g. "Call us 24/7". Hidden when empty. */
  phoneLabel?: string;
  /** Icon shown with the phone number and on the mobile call button. Default "phone". */
  phoneIcon?: HeaderPhoneIcon;
  contactHours?: string;
  contactAddress?: string;
  /** Round tap-to-call button beside the menu button on phones. Default on when a phone is set. */
  mobileCallButton?: boolean;
  /** Highlight card shown inside mega-menu dropdowns. */
  featured?: HeaderFeatured;
  /** Subhead / issue banner for vintage-editorial header */
  editorialIssue?: string;
  editorialCompany?: string;
  editorialTags?: string;
};

export const HEADER_STATUS_COLORS = ["green", "blue", "orange", "purple", "red"] as const;

export type HeaderStatusColor = (typeof HEADER_STATUS_COLORS)[number];

export type HeaderFeatured = {
  badge?: string;
  title: string;
  description?: string;
  link?: LinkRef;
};

export const FOOTER_DESIGNS = [
  "columns",
  "simple",
  "mega",
  "newsletter",
  "split",
  "inline",
  "centered",
  "cta-banner",
] as const;

export type FooterDesign = (typeof FOOTER_DESIGNS)[number];

export type FooterNewsletter = {
  enabled?: boolean;
  title?: string;
  description?: string;
  placeholder?: string;
  buttonText?: string;
};

export type FooterCtaBanner = {
  enabled?: boolean;
  heading?: string;
  subheading?: string;
  primaryCta?: LinkRef;
  secondaryCta?: LinkRef;
};

/** Call / WhatsApp buttons pinned to the side of every page. */
export type FloatingContact = {
  enabled?: boolean;
  phone?: string;
  whatsapp?: string;
  /** First message typed into WhatsApp for the visitor. */
  message?: string;
  side?: "right" | "left";
};

export type FooterPaymentMethods = {
  enabled?: boolean;
  methods?: string[];
};

export type FooterContact = {
  title?: string;
  email?: string;
  phone?: string;
  address?: string;
  hours?: string;
};

/** How a footer column shows icon-only links: side by side ("row", default) or one per line ("stack"). */
export type FooterIconLayout = "row" | "stack";

export type FooterData = {
  /** Original header/footer markup from an HTML import; when set it replaces the builder design. */
  imported?: ImportedHtmlData;
  /** Imported markup kept while the builder design is shown ("Switch back to the imported …"). */
  importedHidden?: ImportedHtmlData;
  /** Style of the site-wide footer, edited through the shared footer section. */
  settings?: SectionSettings;
  design: FooterDesign;
  siteName: string;
  logo?: ImageRef;
  logoDisplay?: BrandDisplayMode;
  /** Custom logo height in pixels. Default is 38px. */
  logoHeight?: number;
  logoSize?: number;
  tagline?: string;
  description?: string;
  /** iconLayout: icon-only links side by side ("row", default) or one per line ("stack"). */
  columns: { title: string; links: LinkRef[]; iconLayout?: FooterIconLayout }[];
  menu?: LinkRef[];
  contact?: FooterContact;
  social: LinkRef[];
  newsletter?: FooterNewsletter;
  ctaBanner?: FooterCtaBanner;
  paymentMethods?: FooterPaymentMethods;
  floatingContact?: FloatingContact;
  legalLinks?: LinkRef[];
  copyright: string;
  themeMode?: "dark" | "light" | "auto";
  hidden?: boolean;
};

export type SectionBackground = "default" | "surface" | "primary" | "dark";
export type SectionSpacing = "none" | "compact" | "default" | "relaxed";
export type SectionAlign = "center" | "left" | "right";

export type SectionCustomColors = {
  background?: string;
  text?: string;
  primary?: string;
  muted?: string;
  border?: string;
  /** Start and end colors of gradient text (e.g. the hero's highlighted words). */
  gradientFrom?: string;
  gradientTo?: string;
  /** Background and text of cards inside the section, for layouts that have cards. */
  card?: string;
  cardText?: string;
};

export const SECTION_FONT_SIZES = [
  "small",
  "default",
  "normal",
  "medium",
  "large",
  "huge",
] as const;
export type SectionFontSize = string;

export const SECTION_HEADING_SIZES = [
  "small",
  "default",
  "normal",
  "medium",
  "large",
  "huge",
] as const;
export type SectionHeadingSize = string;

export const SECTION_BODY_SIZES = [
  "small",
  "default",
  "normal",
  "medium",
  "large",
  "huge",
] as const;
export type SectionBodySize = string;
export type SectionContainerWidth = string;
export type SectionFontWeight = string;

export type SectionSettings = {
  background: SectionBackground;
  hideOnMobile: boolean;
  hideOnDesktop?: boolean;
  /** Vertical padding; "default" (or unset) follows the theme's section spacing. */
  spacing?: SectionSpacing;
  align?: SectionAlign;
  /** Section container / content width override (e.g. default, narrow, medium, wide, full, or custom px/%) */
  containerWidth?: SectionContainerWidth;
  /** In-page anchor id, so links like `#pricing` can jump to the section. */
  anchor?: string;
  customColors?: SectionCustomColors;
  /** Overrides the theme font for this section only; unset follows the theme. */
  font?: FontKey;
  /** Section-level font size scale override */
  fontSize?: SectionFontSize;
  /** Section heading font size override */
  headingSize?: SectionHeadingSize;
  /** Section body / paragraph text font size override */
  bodySize?: SectionBodySize;
  /** Section heading font weight override (e.g. 300, 400, 500, 600, 700, 800, 900) */
  headingWeight?: SectionFontWeight;
  /** Section heading italic font style */
  headingItalic?: boolean;
  /** Section body / content font weight override (e.g. 300, 400, 500, 600, 700) */
  bodyWeight?: SectionFontWeight;
  /** Section body / content italic font style */
  bodyItalic?: boolean;
};

export type IconName =
  | "check"
  | "star"
  | "bolt"
  | "shield"
  | "heart"
  | "chat"
  | "gear"
  | "user"
  | "mail"
  | "phone"
  | "chart"
  | "clock"
  | "tools"
  | "bell"
  | "wallet"
  | "pointer"
  | "help"
  | "sparkles"
  | "rocket"
  | "layers"
  | "box"
  | "lock"
  | "cloud"
  | "code";

export const HERO_VARIANTS = [
  "centered",
  "split",
  "split-left",
  "background-image",
  "video-bg",
  "gradient",
  "curved-bottom",
  "soft-card",
  "minimal-typography",
  "floating-cards",
  "asymmetric",
  "curved-carousel",
  "campaign-banner",
  "vintage-editorial",
  "vintage-sunburst",
  "arch-collage",
  "registration-form",
] as const;

export type HeroVariant = (typeof HERO_VARIANTS)[number];

export type HeroFloatingCard = {
  title: string;
  subtitle?: string;
  badge?: string;
  icon?: string;
  iconImage?: ImageRef;
  hidden?: boolean;
  slot?: number;
};

export type HeroRating = {
  stars?: number;
  text?: string;
  avatarCount?: number;
};

export type HeroTrustedBy = {
  label?: string;
  logos?: { label: string; url?: string }[];
};

export type HeroCampaignStat = {
  id?: string;
  label: string;
  value: string;
  icon?: string;
};

export type HeroCampaignProgress = {
  raisedAmount?: number | string;
  targetAmount?: number | string;
  currency?: string;
  raisedLabel?: string;
  targetLabel?: string;
  percentage?: number;
  donateButton?: LinkRef;
  registerButton?: LinkRef;
};

export type HeroCampaignTickerItem = {
  id?: string;
  name: string;
  action: string;
  amount?: string;
  avatarIcon?: string;
};

/** Small labelled value tile of the registration-form hero, e.g. Fee: Free. */
export type HeroFact = {
  label: string;
  value: string;
  /** Shows the value in the accent colour. */
  highlight?: boolean;
};

/** Sign-up card of the registration-form hero; it posts to the site's contact endpoint like a contact form. */
export type HeroRegistrationForm = {
  heading?: string;
  subheading?: string;
  submitLabel?: string;
  /** Small print under the submit button. */
  note?: string;
  /** Unset uses DEFAULT_HERO_REGISTRATION_FIELDS. */
  fields?: ContactFormField[];
};

export const HERO_ALIGNS = ["left", "center", "right"] as const;
export type HeroAlign = (typeof HERO_ALIGNS)[number];

export const HERO_ALIGN_ELEMENTS = [
  "badge",
  "heading",
  "subheading",
  "description",
  "actions",
  "trustedBy",
] as const;
export type HeroAlignElement = (typeof HERO_ALIGN_ELEMENTS)[number];

/** `all` aligns every hero element; per-element keys override it. Unset keys keep the layout default. */
export type HeroAlignment = { all?: HeroAlign } & Partial<Record<HeroAlignElement, HeroAlign>>;

export const BUTTON_SHAPES = ["square", "soft", "rounded", "pill", "oval", "custom"] as const;
export type ButtonShape = (typeof BUTTON_SHAPES)[number];

export const BUTTON_RADIUS_MAX = 48;

export const HERO_BUTTON_SHAPES = BUTTON_SHAPES;
export type HeroButtonShape = ButtonShape;

export const HERO_BUTTON_RADIUS_MAX = BUTTON_RADIUS_MAX;

export const HERO_BUTTON_SIZES = ["sm", "md", "lg", "xl"] as const;
export type HeroButtonSize = (typeof HERO_BUTTON_SIZES)[number];

/** Exact sizes for the hero; anything unset keeps the layout's own size. */
export type HeroSizing = {
  /** Minimum height in % of the screen height (vh). */
  height?: number;
  /** Heading size in px on desktop; it scales down on small screens. */
  headingSize?: number;
  /** Subheading / description size in px. */
  textSize?: number;
  /** Space between the badge, heading and text, in px. */
  gap?: number;
  /** Extra space above the buttons, in px. */
  buttonsGap?: number;
  buttonSize?: HeroButtonSize;
  /** Widest the text block may get, in px. */
  textWidth?: number;
};

export type HeroData = {
  variant: HeroVariant;
  sizing?: HeroSizing;
  eyebrow?: string;
  badgeIcon?: string;
  heading: string;
  highlightText?: string;
  subheading?: string;
  description?: string;
  primaryCta?: LinkRef;
  secondaryCta?: LinkRef;
  tertiaryCta?: LinkRef;
  buttons?: LinkRef[];
  mediaType?: "image" | "video" | "both";
  videoUrl?: string;
  videoAutoplay?: boolean;
  videoControls?: boolean;
  videoLoop?: boolean;
  image?: ImageRef;
  secondaryImage?: ImageRef;
  /** Third photo; the arch collage shows image, secondaryImage and this one. */
  tertiaryImage?: ImageRef;
  /** How many arch collage photos to show: 1 (arch only), 2 (arch + tile) or 3 (arch + two tiles). Unset is 3. */
  collagePhotos?: 1 | 2 | 3;
  backgroundImage?: ImageRef;
  /** Two or more photos crossfade behind the text (background-image layout), with arrows and dots. */
  backgroundSlides?: ImageRef[];
  /** Seconds per background slide; 0 turns autoplay off. Defaults to 5. */
  slideInterval?: number;
  bgImagePosition?: "bottom" | "center" | "top" | "cover";
  bgOverlayType?: "dark" | "light" | "gradient" | "none";
  backgroundVideoUrl?: string;
  imagePosition?: "right" | "left" | "bottom" | "background" | "card";
  imageStyle?: "mockup" | "rounded" | "glow" | "shadow" | "plain";
  overlayOpacity?: number;
  overlayBlur?: boolean;
  minHeight?: "auto" | "compact" | "screen" | "tall";
  /** Legacy video-banner text alignment; only read by "campaign-banner", and `alignment.all` takes precedence. */
  contentAlign?: HeroAlign;
  alignment?: HeroAlignment;
  /** Unset follows the theme's corner radius. */
  buttonShape?: HeroButtonShape;
  /** Corner radius in px, used only when `buttonShape` is "custom". */
  buttonRadius?: number;
  bottomShape?: "none" | "wave" | "curve" | "curved" | "slant" | "tilt" | "arch" | "normal";
  rating?: HeroRating;
  floatingCards?: HeroFloatingCard[];
  showFloatingCards?: boolean;
  trustedBy?: HeroTrustedBy;
  carouselSpeed?: number;
  carouselDirection?: "left-to-right" | "right-to-left";
  showDoodles?: boolean;
  curveIntensity?: "none" | "subtle" | "medium" | "dramatic";
  carouselSlides?: CarouselSlide[];
  // Campaign video banner fields
  campaignStats?: HeroCampaignStat[];
  campaignProgress?: HeroCampaignProgress;
  campaignTicker?: HeroCampaignTickerItem[];
  showCampaignTicker?: boolean;
  showCampaignCards?: boolean;
  bannerBottomShape?: "curved" | "wave" | "normal" | "slant" | "tilt" | "arch" | "none";
  bannerCurveDepth?: number;
  bottomDividerColor?: string;
  bannerTopBar?: {
    enabled?: boolean;
    logoText?: string;
    logoImage?: ImageRef;
    primaryButton?: LinkRef;
    secondaryButton?: LinkRef;
  };
  // Vintage layout fields
  vintagePolaroids?: {
    image: ImageRef;
    caption?: string;
    rotation?: number;
  }[];
  topStrip?: {
    left?: string;
    center?: string;
    right?: string;
  };
  sunburstTitleWhite?: string;
  circularPortrait?: ImageRef;
  // Registration form layout fields
  /** Small uppercase line above the badge, e.g. "Acme presents". */
  kicker?: string;
  heroFacts?: HeroFact[];
  checklist?: string[];
  registrationForm?: HeroRegistrationForm;
};

export type GridColumns = 1 | 2 | 3 | 4;

export type FeatureColor =
  | "primary"
  | "secondary"
  | "orange"
  | "green"
  | "blue"
  | "yellow"
  | "purple"
  | "pink"
  | "cyan"
  | "indigo"
  | "red"
  | "gray"
  | "none"
  | "default";

export type FeatureItem = {
  icon?: IconName | string;
  iconImage?: ImageRef;
  iconColor?: FeatureColor | string;
  iconBackgroundColor?: string;
  backgroundColor?: string;
  badge?: string;
  title: string;
  description: string;
  link?: LinkRef;
  image?: ImageRef;
};

export type FeaturesData = {
  heading?: string;
  eyebrow?: string;
  intro?: string;
  variant?:
    | "grid"
    | "split"
    | "minimal"
    | "cards"
    | "pastel-icons"
    | "editorial-process"
    | "colored-pillars"
    | "polaroid-grid"
    | "numbered-cards";
  iconStyle?:
    | "pastel-circle"
    | "square-badge"
    | "minimal-accent"
    | "colored-circle"
    | "none";
  iconBackgroundColor?: string;
  cardStyle?: "transparent" | "surface" | "bordered" | "glass";
  align?: SectionAlign;
  columns: GridColumns;
  mobileColumns: GridColumns;
  items: FeatureItem[];
  // Split showcase options
  splitPosition?: "left" | "right";
  splitImage?: ImageRef;
  splitCta?: LinkRef;
  secondaryCta?: LinkRef;
  bottomCta?: LinkRef;
  showDividers?: boolean;
  dividerStyle?: "inset" | "full";
  dividerColor?: string;
};

export const SERVICES_VARIANTS = [
  "cards-grid",
  "bento-grid",
  "split-showcase",
  "interactive-list",
  "horizontal-cards",
  "minimal-numbered",
  "editorial-specs",
  "collection-cards",
] as const;

export type ServicesVariant = (typeof SERVICES_VARIANTS)[number];

export type ServiceItem = {
  title: string;
  description: string;
  badge?: string;
  badgeColor?: FeatureColor | string;
  icon?: IconName | string;
  iconImage?: ImageRef;
  iconColor?: FeatureColor | string;
  image?: ImageRef;
  price?: string;
  duration?: string;
  features?: string[];
  link?: LinkRef;
  secondaryLink?: LinkRef;
  backgroundColor?: string;
  featured?: boolean;
  stampHighlight?: boolean;
};

export type ServicesData = {
  heading: string;
  eyebrow?: string;
  intro?: string;
  variant?: ServicesVariant;
  cardStyle?:
    | "surface"
    | "bordered"
    | "flat"
    | "glass"
    | "glow"
    | "elevated"
    | "gradient";
  iconStyle?:
    | "pastel-circle"
    | "square-badge"
    | "minimal-accent"
    | "colored-circle"
    | "glow-icon"
    | "none";
  imageAspect?: "16:9" | "4:3" | "1:1" | "21:9" | "auto";
  align?: SectionAlign;
  columns: GridColumns;
  mobileColumns: GridColumns;
  items: ServiceItem[];
  // Split showcase options
  splitPosition?: "left" | "right";
  splitImage?: ImageRef;
  splitTagline?: string;
  splitCta?: LinkRef;
  secondaryCta?: LinkRef;
  // Section bottom CTAs & toggles
  bottomCta?: LinkRef;
  bottomSecondaryCta?: LinkRef;
  showBadges?: boolean;
  showIcons?: boolean;
  showImages?: boolean;
  showPrices?: boolean;
  showBullets?: boolean;
  showNumbers?: boolean;
};

export const TESTIMONIALS_VARIANTS = [
  "cards-grid",
  "carousel-slider",
  "marquee-wall",
  "spotlight-featured",
  "minimal-editorial",
] as const;
export type TestimonialsVariant = (typeof TESTIMONIALS_VARIANTS)[number];

export const TESTIMONIALS_CARD_STYLES = [
  "default",
  "bordered",
  "flat",
  "glass",
  "elevated",
] as const;
export type TestimonialsCardStyle = (typeof TESTIMONIALS_CARD_STYLES)[number];

export type TestimonialItem = {
  quote: string;
  name: string;
  role?: string;
  company?: string;
  avatar?: ImageRef;
  rating?: number;
  verified?: boolean;
  badge?: string;
  highlight?: string;
};

export type TestimonialsData = {
  variant?: TestimonialsVariant;
  eyebrow?: string;
  heading: string;
  intro?: string;
  cardStyle?: TestimonialsCardStyle;
  align?: SectionAlign;
  columns?: GridColumns;
  showRatings?: boolean;
  showAvatars?: boolean;
  showBadges?: boolean;
  ratingMetric?: {
    score?: string;
    label?: string;
    count?: string;
  };
  items: TestimonialItem[];
};

export const FAQ_VARIANTS = [
  "accordion-classic",
  "two-column-grid",
  "split-sidebar",
  "minimal-numbered",
  "categorized-cards",
] as const;
export type FaqVariant = (typeof FAQ_VARIANTS)[number];

export const FAQ_CARD_STYLES = [
  "default",
  "bordered",
  "flat",
  "glass",
  "elevated",
] as const;
export type FaqCardStyle = (typeof FAQ_CARD_STYLES)[number];

export type FaqItem = {
  question: string;
  answer: string;
  category?: string;
  badge?: string;
  isOpenDefault?: boolean;
};

export type FaqSupportCta = {
  title?: string;
  description?: string;
  link?: LinkRef;
};

export type FaqData = {
  variant?: FaqVariant;
  eyebrow?: string;
  heading: string;
  intro?: string;
  cardStyle?: FaqCardStyle;
  align?: SectionAlign;
  supportCta?: FaqSupportCta;
  items: FaqItem[];
};

export const CTA_VARIANTS = [
  "centered-card",
  "split-visual",
  "floating-card",
  "minimal-editorial",
  "vintage-story",
  "vintage-banner",
  "split-banner",
  "inline-bar",
  "newsletter",
] as const;
export type CtaVariant = (typeof CTA_VARIANTS)[number];

export const CTA_CARD_STYLES = [
  "default",
  "bordered",
  "flat",
  "glass",
  "elevated",
  "contrast",
] as const;
export type CtaCardStyle = (typeof CTA_CARD_STYLES)[number];

export type CtaMetric = {
  value: string;
  label: string;
  subtext?: string;
};

export type CtaData = {
  variant?: CtaVariant;
  eyebrow?: string;
  heading: string;
  italicText?: string;
  text?: string;
  button: LinkRef;
  secondaryButton?: LinkRef;
  trustBadges?: string[];
  highlightMetric?: CtaMetric;
  cardStyle?: CtaCardStyle;
  align?: SectionAlign;
  /** "split-banner": photo beside the text panel; an empty slot shows a tinted panel. */
  image?: ImageRef;
  /** "split-banner": text panel colour. Unset uses the theme's secondary colour. */
  panelColor?: string;
  /** "inline-bar": icon in the round badge, e.g. "brand:whatsapp" or "chat". Brand icons also tint the badge and button. */
  icon?: string;
  /** "newsletter": email field placeholder. The button label is the submit text. */
  placeholder?: string;
  /** "newsletter": message shown after someone subscribes. */
  successText?: string;
};

export const CONTACT_VARIANTS = [
  "split-form",
  "cards-hub",
  "minimal-editorial",
  "floating-glass",
  "custom",
  "clapper-slate",
] as const;
export type ContactVariant = (typeof CONTACT_VARIANTS)[number];

export const CONTACT_CARD_STYLES = [
  "default",
  "bordered",
  "flat",
  "glass",
  "elevated",
  "contrast",
] as const;
export type ContactCardStyle = (typeof CONTACT_CARD_STYLES)[number];

export type ContactChannel = {
  label: string;
  value: string;
  description?: string;
  icon?: "mail" | "phone" | "chat" | "user";
};

export type ContactData = {
  variant?: ContactVariant;
  eyebrow?: string;
  heading: string;
  text?: string;
  email?: string;
  phone?: string;
  address?: string;
  officeHours?: string;
  responseTime?: string;
  showForm: boolean;
  submitLabel: string;
  formHeading?: string;
  serviceOptions?: string[];
  channels?: ContactChannel[];
  cardStyle?: ContactCardStyle;
  align?: SectionAlign;
  /** Replaces the default name, email and message fields. */
  formFields?: ContactFormField[];
  /** Columns and blocks of the "custom" variant. */
  layout?: ContactLayout;
  /** "custom" variant: shows eyebrow, heading and text above the columns. Defaults to true. */
  showHeader?: boolean;
  /** Film production clapper slate options */
  solidHeading?: string;
  outlineHeading?: string;
  recText?: string;
  timecode?: string;
  timecodeMode?: "live" | "static";
  budgetOptions?: string[];
  sceneTakeLabel?: string;
  socialLinksText?: string;
};

/** Mirrors the backend content schema; stored in site data, so values are only ever appended. */
export const CONTACT_FIELD_TYPES = [
  "text",
  "email",
  "tel",
  "textarea",
  "select",
  "radio",
  "checkboxes",
  "date",
  "number",
] as const;
export type ContactFieldType = (typeof CONTACT_FIELD_TYPES)[number];
export type ContactFieldWidth = "full" | "half";

export type ContactFormField = {
  /** Input name and submission key: lowercase letters, digits, - and _. */
  id: string;
  type: ContactFieldType;
  label: string;
  placeholder?: string;
  required?: boolean;
  width?: ContactFieldWidth;
  /** Choices of select, radio and checkboxes fields. */
  options?: string[];
};

export const CONTACT_BLOCK_TYPES = [
  "heading",
  "text",
  "badge",
  "info",
  "form",
  "map",
  "button",
  "image",
  "divider",
] as const;
export type ContactBlockType = (typeof CONTACT_BLOCK_TYPES)[number];

export const CONTACT_INFO_KINDS = [
  "email",
  "phone",
  "whatsapp",
  "address",
  "hours",
  "link",
  "text",
] as const;
export type ContactInfoKind = (typeof CONTACT_INFO_KINDS)[number];

export type ContactMapHeight = "sm" | "md" | "lg";

type ContactBlockBase = { id: string; boxed?: boolean };

export type ContactBlock = ContactBlockBase &
  (
    | { type: "heading"; text: string; level?: 2 | 3 }
    | { type: "text"; text: string }
    | { type: "badge"; text: string }
    | { type: "info"; kind: ContactInfoKind; label?: string; value: string; icon?: IconName }
    | { type: "form" }
    | { type: "map"; query: string; height?: ContactMapHeight }
    | { type: "button"; label: string; href: string; tone?: "primary" | "secondary" }
    | { type: "image"; image: ImageRef }
    | { type: "divider" }
  );

export type ContactColumn = {
  id: string;
  /** Share of the row out of 12. */
  width: number;
  boxed?: boolean;
  blocks: ContactBlock[];
};

export type ContactLayoutGap = "sm" | "md" | "lg";
export type ContactLayoutAlign = "start" | "center" | "stretch";

export type ContactLayout = {
  columns: ContactColumn[];
  gap?: ContactLayoutGap;
  align?: ContactLayoutAlign;
  /** Stacks the columns last-to-first on small screens. */
  mobileReverse?: boolean;
};

export type TextData = {
  variant?: "default" | "standard" | "pull-quote" | "columns-2" | "lead";
  eyebrow?: string;
  heading?: string;
  /** Blank lines separate paragraphs. Allowlisted inline formatting only (rich-text-core.ts), never raw HTML. */
  body: string;
  align?: SectionAlign;
  quoteAuthor?: string;
  cta?: LinkRef;
  maxWidth?: "narrow" | "standard" | "wide" | "full";
};

export type GalleryAspect = "4:3" | "1:1" | "16:9" | "3:4" | "auto";
/** "reveal" darkens the photo and shows its title only on hover (zooming the photo slowly). */
export type GalleryCardStyle = "default" | "surface" | "overlay" | "reveal";

export type GalleryItem = ImageRef & {
  name?: string;
  title?: string;
  badge?: string;
  description?: string;
  link?: string;
  /** Groups the photo under a filter tab (e.g. "Kitchen") when the gallery shows filters. */
  category?: string;
};

export type GalleryData = {
  eyebrow?: string;
  heading?: string;
  intro?: string;
  description?: string;
  columns: GridColumns;
  mobileColumns: GridColumns;
  images: GalleryItem[];
  align?: SectionAlign;
  imageAspect?: GalleryAspect;
  cardStyle?: GalleryCardStyle;
  imageRadius?: "default" | "soft" | "pill" | "sharp";
  cta?: LinkRef;
  /** Shows "All" plus one tab per photo category above the grid. */
  filters?: boolean;
  /** Label of the tab that shows every photo; "All" when blank. */
  allLabel?: string;
};

export type LogosData = {
  heading?: string;
  grayscale: boolean;
  logos: ImageRef[];
  align?: SectionAlign;
};

export type SplitData = {
  eyebrow?: string;
  heading: string;
  /** Blank lines separate paragraphs. Allowlisted inline formatting only (rich-text-core.ts). */
  body: string;
  bullets: string[];
  image?: ImageRef;
  imagePosition: "left" | "right";
  /** "arch" rounds the photo into a tall arch for founder and brand-story layouts. */
  imageStyle?: "plain" | "polaroid" | "arch";
  imageTapeLabel?: string;
  /** Italic sign-off under the text, e.g. "— Mini, Founder". */
  signature?: string;
  cta?: LinkRef;
};

export type StatsData = {
  heading?: string;
  intro?: string;
  items: { value: string; label: string }[];
  align?: SectionAlign;
};

export const PRICING_VARIANTS = [
  "cards-grid",
  "minimal-monochrome",
  "spotlight-tier",
  "horizontal-rows",
] as const;
export type PricingVariant = (typeof PRICING_VARIANTS)[number];

export const PRICING_CARD_STYLES = [
  "default",
  "bordered",
  "flat",
  "glass",
  "elevated",
  "contrast",
] as const;
export type PricingCardStyle = (typeof PRICING_CARD_STYLES)[number];

export type PricingPlan = {
  name: string;
  price: string;
  period?: string;
  originalPrice?: string;
  badge?: string;
  description?: string;
  features: string[];
  excludedFeatures?: string[];
  cta?: LinkRef;
  featured: boolean;
  highlightNote?: string;
};

export type PricingData = {
  variant?: PricingVariant;
  eyebrow?: string;
  heading: string;
  intro?: string;
  billingCycleLabel?: string;
  discountBadge?: string;
  footerNote?: string;
  cardStyle?: PricingCardStyle;
  columns?: GridColumns;
  mobileColumns?: GridColumns;
  align?: SectionAlign;
  plans: PricingPlan[];
};

export type MediaAspect = "16:9" | "4:3" | "1:1";

export type MediaData = {
  heading?: string;
  caption?: string;
  kind: "image" | "video";
  image?: ImageRef;
  /** YouTube or Vimeo page URL, rendered only as a privacy-enhanced embed. */
  videoUrl?: string;
  aspect: MediaAspect;
  width: "contained" | "wide";
  align?: SectionAlign;
};

export const TEAM_VARIANTS = [
  "grid-cards",
  "spotlight-featured",
  "minimal-editorial",
  "glass-overlay",
] as const;
export type TeamVariant = (typeof TEAM_VARIANTS)[number];

export const TEAM_CARD_STYLES = [
  "default",
  "bordered",
  "flat",
  "glass",
  "elevated",
  "contrast",
] as const;
export type TeamCardStyle = (typeof TEAM_CARD_STYLES)[number];

export type TeamSocialPlatform = "linkedin" | "twitter" | "github" | "email" | "link";

export type TeamSocialLink = {
  platform: TeamSocialPlatform;
  url: string;
};

export type TeamMember = {
  name: string;
  role?: string;
  department?: string;
  bio?: string;
  location?: string;
  photo?: ImageRef;
  tags?: string[];
  link?: LinkRef;
  socialLinks?: TeamSocialLink[];
};

export type TeamData = {
  variant?: TeamVariant;
  eyebrow?: string;
  badge?: string;
  heading: string;
  intro?: string;
  cardStyle?: TeamCardStyle;
  align?: SectionAlign;
  columns: GridColumns;
  mobileColumns: GridColumns;
  members: TeamMember[];
};

export const CAROUSEL_VARIANTS = [
  "cards",
  "hero-slider",
  "showcase",
  "minimal-editorial",
  "image-gallery",
  "image-strip",
  "image-coverflow",
  "curved-banner",
] as const;
export type CarouselVariant = (typeof CAROUSEL_VARIANTS)[number];

export const CAROUSEL_CARD_STYLES = [
  "default",
  "bordered",
  "flat",
  "glass",
  "elevated",
  "contrast",
] as const;
export type CarouselCardStyle = (typeof CAROUSEL_CARD_STYLES)[number];

export type CarouselSlide = {
  title: string;
  subtitle?: string;
  description?: string;
  caption?: string;
  badge?: string;
  image?: ImageRef;
  button?: LinkRef;
  secondaryButton?: LinkRef;
};

export type CarouselData = {
  variant?: CarouselVariant;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  badge?: string;
  slides: CarouselSlide[];
  autoPlay?: boolean;
  interval?: number;
  showArrows?: boolean;
  showDots?: boolean;
  showThumbnails?: boolean;
  imageAspect?: "16:9" | "4:3" | "1:1" | "21:9" | "3:4";
  columns?: GridColumns;
  pauseOnHover?: boolean;
  cardStyle?: CarouselCardStyle;
  align?: SectionAlign;
};

export const MARQUEE_VARIANTS = [
  "ticker-text",
  "cards-stream",
  "pill-badges",
  "dual-directional",
] as const;
export type MarqueeVariant = (typeof MARQUEE_VARIANTS)[number];

export type MarqueeItem = {
  text: string;
  badge?: string;
  icon?: IconName | string;
  iconImage?: ImageRef;
  link?: string;
  subtext?: string;
};

export type MarqueeData = {
  variant?: MarqueeVariant;
  eyebrow?: string;
  heading?: string;
  intro?: string;
  items: MarqueeItem[];
  secondaryItems?: MarqueeItem[];
  speed?: "slow" | "normal" | "fast";
  direction?: "left" | "right";
  pauseOnHover?: boolean;
  gradientFades?: boolean;
  fontSize?: "small" | "medium" | "large" | "huge";
};

export const AUTH_VARIANTS = [
  "diagonal-split",
  "gradient-spotlight",
  "illustration-frame",
  "glass-aurora",
  "dark-wave",
  "product-showcase",
  "minimal-editorial",
  "bento-grid",
  "fullbleed-sheet",
  "tabbed-compact",
] as const;
export type AuthVariant = (typeof AUTH_VARIANTS)[number];

export const AUTH_VIEWS = ["login", "register", "forgot", "otp", "reset"] as const;
export type AuthView = (typeof AUTH_VIEWS)[number];

export const AUTH_FIELD_TYPES = [
  "text",
  "email",
  "password",
  "confirm-password",
  "tel",
  "number",
  "date",
  "select",
  "checkbox",
] as const;
export type AuthFieldType = (typeof AUTH_FIELD_TYPES)[number];

export type AuthField = {
  /** Form field name; letters, numbers, `-` and `_`. */
  name: string;
  label: string;
  type: AuthFieldType;
  placeholder?: string;
  required?: boolean;
  width?: "full" | "half";
  /** Choices for `select` fields. */
  options?: string[];
};

export const AUTH_SOCIAL_PROVIDERS = [
  "google",
  "apple",
  "github",
  "facebook",
  "x",
  "linkedin",
  "microsoft",
] as const;
export type AuthSocialProvider = (typeof AUTH_SOCIAL_PROVIDERS)[number];

export type AuthSocialLink = {
  provider: AuthSocialProvider;
  /** OAuth start URL; `#` renders a non-navigating button. */
  href: string;
};

export type AuthSocial = {
  enabled: boolean;
  label?: string;
  style?: "icons" | "full";
  position?: "top" | "bottom";
  showOnRegister?: boolean;
  providers: AuthSocialLink[];
};

export type AuthLoginView = {
  heading: string;
  subheading?: string;
  fields: AuthField[];
  submitLabel: string;
  showRemember?: boolean;
  rememberLabel?: string;
  forgotLabel?: string;
  switchPrompt?: string;
  switchLabel?: string;
};

export type AuthRegisterView = {
  enabled: boolean;
  heading: string;
  subheading?: string;
  fields: AuthField[];
  submitLabel: string;
  showTerms?: boolean;
  termsText?: string;
  termsLink?: LinkRef;
  switchPrompt?: string;
  switchLabel?: string;
};

export type AuthForgotView = {
  enabled: boolean;
  heading: string;
  subheading?: string;
  fields: AuthField[];
  submitLabel: string;
  backLabel?: string;
  successHeading?: string;
  successText?: string;
};

export type AuthOtpView = {
  enabled: boolean;
  heading: string;
  subheading?: string;
  length: 4 | 5 | 6;
  submitLabel: string;
  resendLabel?: string;
  resendSeconds?: number;
  requireOnLogin?: boolean;
  requireOnRegister?: boolean;
  requireOnForgot?: boolean;
};

export type AuthPanel = {
  eyebrow?: string;
  heading?: string;
  text?: string;
  /** Shown instead of heading/text while the register view is open. */
  registerHeading?: string;
  registerText?: string;
  image?: ImageRef;
  highlights?: string[];
  testimonial?: { quote: string; name: string; role?: string; avatar?: ImageRef };
  stats?: { value: string; label: string }[];
};

export type AuthColors = {
  accent?: string;
  panel?: string;
  panelText?: string;
  card?: string;
};

export type AuthAnimation = "none" | "fade" | "slide-up" | "slide-side" | "scale" | "blur";

export type AuthData = {
  variant: AuthVariant;
  defaultView?: AuthView;
  brandName?: string;
  logo?: ImageRef;
  /** Same options as the site header brand. */
  logoDisplay?: BrandDisplayMode;
  /** Custom logo height in pixels. Default is 36px on auth screens. */
  logoHeight?: number;
  logoSize?: number;
  formPosition?: "left" | "right";
  minHeight?: "auto" | "screen";
  inputStyle?: "outline" | "filled" | "underline" | "pill";
  buttonShape?: "rounded" | "pill" | "square";
  headingSize?: "sm" | "md" | "lg";
  showLabels?: boolean;
  showFieldIcons?: boolean;
  showPasswordToggle?: boolean;
  animation?: AuthAnimation;
  backgroundMotion?: boolean;
  colors?: AuthColors;
  panel?: AuthPanel;
  social: AuthSocial;
  login: AuthLoginView;
  register: AuthRegisterView;
  forgot: AuthForgotView;
  otp: AuthOtpView;
  successHeading?: string;
  successText?: string;
  /** Shown as a continue button once the flow completes. */
  successLink?: LinkRef;
  footerNote?: string;
};

export type CustomGap = "sm" | "md" | "lg";
export type CustomAlign = "start" | "center" | "end";
export type CustomCardTone = "default" | "muted" | "primary" | "glass";
export type CustomImageAspect = "auto" | "square" | "video" | "portrait";

/** One node of an AI-composed layout; the server enforces depth and size limits. */
export type CustomBlock =
  | { type: "stack"; direction?: "column" | "row"; gap?: CustomGap; align?: CustomAlign; children: CustomBlock[] }
  | { type: "grid"; columns: GridColumns; gap?: CustomGap; align?: "start" | "center"; children: CustomBlock[] }
  | { type: "card"; tone?: CustomCardTone; children: CustomBlock[] }
  | { type: "heading"; text: string; level?: 1 | 2 | 3 }
  | { type: "text"; text: string; size?: "sm" | "md" | "lg"; muted?: boolean }
  | { type: "badge"; text: string }
  | { type: "button"; label: string; href: string; tone?: "primary" | "secondary" }
  | { type: "image"; url: string; alt: string; aspect?: CustomImageAspect }
  | { type: "icon"; name: IconName }
  | { type: "list"; items: string[] };

export type CustomData = {
  width?: "contained" | "wide";
  align?: "start" | "center";
  blocks: CustomBlock[];
};

export const BLOG_DETAIL_DESIGNS = [
  "minimalist-editorial",
  "split-hero",
  "immersive-dark",
  "magazine-classic",
  "newsletter-tech",
  "floating-card",
  "sticky-sidebar",
  "swiss-brutalist",
  "visual-story",
  "glassmorphism-deck",
] as const;

export type BlogDetailDesign = (typeof BLOG_DETAIL_DESIGNS)[number];

export type BlogPostItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: ImageRef;
  category: string;
  authorName: string;
  authorAvatar?: ImageRef;
  date: string;
  readTime: string;
  featured?: boolean;
  readMoreLabel?: string;
};

export type BlogData = {
  variant?: "default" | "vintage-journal" | "inset-cards";
  eyebrow?: string;
  title: string;
  italicTitle?: string;
  subtitle?: string;
  categories: string[];
  layout?: "grid-3" | "grid-2" | "magazine";
  showNewsletterCard?: boolean;
  newsletterTitle?: string;
  newsletterDescription?: string;
  newsletterPlaceholder?: string;
  newsletterButtonText?: string;
  posts: BlogPostItem[];
  align?: SectionAlign;
};

export type BlogContentSection = {
  heading?: string;
  subheading?: string;
  paragraphs: string[];
  quote?: string;
  quoteAuthor?: string;
  callout?: string;
  image?: ImageRef;
};

export const BLOG_SOCIAL_PLATFORMS = [
  "facebook",
  "instagram",
  "twitter",
  "linkedin",
  "youtube",
  "tiktok",
  "threads",
  "pinterest",
  "whatsapp",
  "telegram",
  "github",
  "website",
  "email",
] as const;
export type BlogSocialPlatform = (typeof BLOG_SOCIAL_PLATFORMS)[number];

export type BlogSocialLink = {
  platform: BlogSocialPlatform;
  /** Full URL, bare domain ("linkedin.com/in/jane"), @handle, phone (WhatsApp) or email address. */
  url: string;
};

/** Buttons that share the current article; "copy" copies its link. */
export const BLOG_SHARE_PLATFORMS = [
  "twitter",
  "linkedin",
  "facebook",
  "whatsapp",
  "telegram",
  "pinterest",
  "email",
  "copy",
] as const;
export type BlogSharePlatform = (typeof BLOG_SHARE_PLATFORMS)[number];
export const DEFAULT_BLOG_SHARE_PLATFORMS: readonly BlogSharePlatform[] = ["twitter", "linkedin", "copy"];

export type BlogDetailData = {
  design: BlogDetailDesign;
  title: string;
  subtitle?: string;
  category: string;
  date: string;
  authorName: string;
  authorRole?: string;
  authorAvatar?: ImageRef;
  authorBio?: string;
  authorSocialLinks?: BlogSocialLink[];
  readTime: string;
  coverImage?: ImageRef;
  coverImageCaption?: string;
  content: BlogContentSection[];
  tags: string[];
  showShareButtons?: boolean;
  /** Unset means DEFAULT_BLOG_SHARE_PLATFORMS. */
  sharePlatforms?: BlogSharePlatform[];
  /** Profile links shown next to the share buttons, e.g. the publication's own accounts. */
  socialLinks?: BlogSocialLink[];
  socialLinksTitle?: string;
  showAuthorBio?: boolean;
  showNewsletter?: boolean;
  newsletterTitle?: string;
  newsletterDescription?: string;
};

export const CARDS_VARIANTS = [
  "product-classic",
  "image-overlay",
  "horizontal-split",
  "minimal-accent",
  "floating-panel",
  "floating-icon",
  "dos-donts",
  "film-vault",
  "polaroid-grid",
] as const;
export type CardsVariant = (typeof CARDS_VARIANTS)[number];

export const CARDS_CARD_STYLES = ["bordered", "shadow", "flat", "glass", "elevated"] as const;
export type CardsCardStyle = (typeof CARDS_CARD_STYLES)[number];

export const CARDS_CORNERS = ["square", "soft", "rounded", "large", "custom"] as const;
export type CardsCorner = (typeof CARDS_CORNERS)[number];

export const CARDS_BUTTON_VARIANTS = ["filled", "outline", "soft", "ghost", "link"] as const;
export type CardsButtonVariant = (typeof CARDS_BUTTON_VARIANTS)[number];

export const CARDS_BUTTON_SIZES = ["sm", "md", "lg"] as const;
export type CardsButtonSize = (typeof CARDS_BUTTON_SIZES)[number];

export const CARDS_IMAGE_ASPECTS = ["16:9", "4:3", "1:1", "3:4", "auto"] as const;
export type CardsImageAspect = (typeof CARDS_IMAGE_ASPECTS)[number];

export const CARDS_HOVER_EFFECTS = ["none", "lift", "zoom", "glow"] as const;
export type CardsHoverEffect = (typeof CARDS_HOVER_EFFECTS)[number];

export const CARDS_HEADER_LAYOUTS = ["center", "left", "right", "split"] as const;
export type CardsHeaderLayout = (typeof CARDS_HEADER_LAYOUTS)[number];

export const CARDS_DESCRIPTION_LINES_MAX = 8;
export const CARDS_RADIUS_MAX = 48;

export const CARDS_ICON_PLACEMENTS = ["inline", "float-seam", "float-top"] as const;
export type CardsIconPlacement = (typeof CARDS_ICON_PLACEMENTS)[number];

export const CARDS_ICON_ALIGNS = ["left", "center", "right"] as const;
export type CardsIconAlign = (typeof CARDS_ICON_ALIGNS)[number];

export const CARDS_ICON_VARIANTS = ["filled", "soft", "outline", "surface"] as const;
export type CardsIconVariant = (typeof CARDS_ICON_VARIANTS)[number];

export const CARDS_ICON_SHAPES = ["rounded", "square", "circle", "custom"] as const;
export type CardsIconShape = (typeof CARDS_ICON_SHAPES)[number];

export const CARDS_ICON_SIZES = ["sm", "md", "lg", "xl"] as const;
export type CardsIconSize = (typeof CARDS_ICON_SIZES)[number];

export type CardsButtonSettings = {
  /** Unset uses the design's own default. */
  variant?: CardsButtonVariant;
  secondaryVariant?: CardsButtonVariant;
  /** Unset follows the theme's corner radius. */
  shape?: ButtonShape;
  /** Corner radius in px, used only when `shape` is "custom". */
  radius?: number;
  size?: CardsButtonSize;
  fullWidth?: boolean;
  showArrow?: boolean;
};

export type CardChecklistItem = {
  text: string;
  icon?: "check" | "cross" | "x" | string;
};

export type CardItem = {
  title: string;
  subtitle?: string;
  description?: string;
  image?: ImageRef;
  icon?: IconName | string;
  iconImage?: ImageRef;
  badge?: string;
  tags?: string[];
  price?: string;
  link?: LinkRef;
  secondaryLink?: LinkRef;
  /** #rrggbb; the card's text switches to a readable colour automatically. */
  backgroundColor?: string;
  /** #rrggbb used for the accent bar, icon tint and badge. */
  accentColor?: string;
  /** Custom badge background color override (#rrggbb). */
  iconBgColor?: string;
  /** Custom icon glyph color override (#rrggbb). */
  iconColor?: string;
  featured?: boolean;
  checklist?: Array<CardChecklistItem | string>;
  /** Optional. A YouTube link or an uploaded video. Empty means this frame has no video. */
  videoUrl?: string;
  category?: string;
};

export type CardsData = {
  variant?: CardsVariant;
  eyebrow?: string;
  heading: string;
  intro?: string;
  headerLayout?: CardsHeaderLayout;
  /** Header link such as "View all products", shown beside or under the heading. */
  headerLink?: LinkRef;
  bottomCta?: LinkRef;
  columns: GridColumns;
  /** Unset shows at most 2 columns on tablets. */
  tabletColumns?: GridColumns;
  mobileColumns: GridColumns;
  /** "scroll" turns the grid into a swipeable row on phones. */
  mobileLayout?: "stack" | "scroll";
  gap?: "sm" | "md" | "lg";
  cardStyle?: CardsCardStyle;
  /** Unset follows the theme's corner radius. */
  cardCorners?: CardsCorner;
  /** Corner radius in px, used only when `cardCorners` is "custom". */
  cardRadius?: number;
  imageAspect?: CardsImageAspect;
  imageFit?: "cover" | "contain";
  imagePosition?: "left" | "right";
  contentAlign?: "left" | "center";
  hoverEffect?: CardsHoverEffect;
  /** Clamp descriptions to this many lines; 0 shows the full text. */
  descriptionLines?: number;
  /** Makes the whole card open the primary link. */
  clickableCards?: boolean;
  showImages?: boolean;
  showIcons?: boolean;
  showBadges?: boolean;
  showTags?: boolean;
  showDescription?: boolean;
  showPrices?: boolean;
  showNumbers?: boolean;
  /** Default icon for cards in this section when not specified on the card item. */
  defaultIcon?: string;
  /** Position of the icon marker: inline (inside content), float-seam (overlapping image and body), float-top (on image). */
  iconPlacement?: CardsIconPlacement;
  /** Horizontal alignment of the icon: left, center, right. */
  iconAlign?: CardsIconAlign;
  /** Visual variant of the icon badge: filled (solid color), soft (light tint), outline, surface (white card bg). */
  iconVariant?: CardsIconVariant;
  /** Shape of the icon badge: rounded (rounded-square), square, circle, custom. */
  iconShape?: CardsIconShape;
  /** Corner radius in px when shape is custom. */
  iconRadius?: number;
  /** Size of the icon badge: sm, md, lg, xl. */
  iconSize?: CardsIconSize;
  /** Custom background color for the icon badge (#rrggbb). */
  iconBgColor?: string;
  /** Custom icon glyph color (#rrggbb). */
  iconColor?: string;
  /** Fine-tune vertical float offset in px (-50 to 50). */
  iconOffsetY?: number;
  button?: CardsButtonSettings;
  /** Film Vault customization options */
  solidHeading?: string;
  outlineHeading?: string;
  showRecBadge?: boolean;
  recText?: string;
  recColor?: string;
  timecode?: string;
  timecodeMode?: "live" | "static";
  timecodeColor?: string;
  categories?: string[];
  showCategories?: boolean;
  showSprockets?: boolean;
  filmCounterText?: string;
  showFilmArrows?: boolean;
  filmCardWidth?: number;
  filmCardHeight?: number;
  items: CardItem[];
};

export type SectionDataMap = {
  header: HeaderData;
  footer: FooterData;
  hero: HeroData;
  features: FeaturesData;
  services: ServicesData;
  cards: CardsData;
  testimonials: TestimonialsData;
  faq: FaqData;
  cta: CtaData;
  contact: ContactData;
  text: TextData;
  gallery: GalleryData;
  logos: LogosData;
  split: SplitData;
  stats: StatsData;
  pricing: PricingData;
  media: MediaData;
  team: TeamData;
  carousel: CarouselData;
  marquee: MarqueeData;
  auth: AuthData;
  custom: CustomData;
  blog: BlogData;
  blog_detail: BlogDetailData;
  products: ProductsData;
  product_detail: ProductDetailData;
  account: AccountData;
  support_tickets: SupportTicketsData;
  support_track: SupportTrackData;
  support_portal: SupportPortalData;
  booking: BookingData;
  imported_html: ImportedHtmlData;
  showcase: ShowcaseData;
  language_switcher: LanguageSwitcherData;
  rooms: RoomsData;
  room_search: RoomSearchData;
};

export type ImportedHtmlText = {
  id: string;
  label: string;
  value: string;
};

export type ImportedHtmlMediaSlot = {
  key: string;
  kind: "image" | "video";
  url: string;
  alt?: string;
};

/** Full-fidelity HTML import: sanitized markup + scoped CSS + editable fields. */
export type ImportedHtmlData = {
  title?: string;
  /** Sanitized markup; editable nodes carry data-wb-text-id / data-wb-media-key. */
  html: string;
  /** Stylesheet already scoped under `.wb-site .{scope}` and reduced to this block's rules. */
  css?: string;
  /** Scope class shared by every block from the same import (`wbi-…`). */
  scope?: string;
  /** Set on the imported site header/footer blocks. */
  chrome?: "header" | "footer";
  texts?: ImportedHtmlText[];
  mediaSlots?: ImportedHtmlMediaSlot[];
};

export type SectionType = keyof SectionDataMap;

/** Distributes over unions, so `SectionOf<"hero" | "faq">` is a discriminated union. */
export type SectionOf<T extends SectionType> = T extends SectionType
  ? {
      id: string;
      type: T;
      hidden: boolean;
      settings: SectionSettings;
      data: SectionDataMap[T];
    }
  : never;

export type Section = SectionOf<SectionType>;

export type PageData = {
  id: string;
  name: string;
  /** "/" for home, otherwise "/about" style. */
  slug: string;
  sections: Section[];
};

export type ShopCatalogImage = { url: string; alt: string };

export type ShopCatalogVariant = {
  id: string;
  name: string;
  pricePaise: number;
  /** The price before an offer discount; only while the product is on sale (shown struck through). */
  listPricePaise?: number;
  quantity: number;
  images: ShopCatalogImage[];
  options: { name: string; value: string; list?: boolean }[];
};

export type ShopCatalogProduct = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  categoryName: string;
  /** The category's shelf group (Shop → Category), e.g. "Fresh meat". */
  categoryGroup?: string;
  /** Veg / non-veg food mark. */
  diet?: "veg" | "nonveg";
  /** Details table rows, e.g. Metal → 18k gold (Jewellery Brand). */
  details?: { label: string; value: string }[];
  gstPercent?: number;
  priceIncludesGst?: boolean;
  /** Effective return window in days. Null = returns not offered for this product. */
  returnDays?: number | null;
  images: ShopCatalogImage[];
  variants: ShopCatalogVariant[];
  /** The shop hides stock numbers: say "In stock" instead of "12 in stock". */
  hideStockCount?: boolean;
  /** Price on request: prices are hidden (0) and this button replaces Add to cart. */
  priceRequest?: { label: string };
  /** Daily slot stock refills every day: no "Notify me when it's back". */
  noStockAlerts?: boolean;
  /** A live offer discounting this product (Offers page), e.g. 20% off until Sunday. */
  sale?: { label: string; percent: number; endsAt: string };
};

/** Real shop catalogue. `live` means empty is "no products", not "show samples". */
export type ShopCancelUntilStatus = "paid" | "processing" | "shipped";

/** Coupon codes shown on a product detail page (cart-wide and product-scoped). */
export type ShopCatalogCoupon = {
  code: string;
  discountType: "PERCENT" | "FIXED_PAISE";
  discountValue: number;
  scope: "cart" | "product";
  variantId: string | null;
  variantName: string | null;
  expiresAt: string | null;
};

/** One delivery zone in the shop's public delivery rule. */
export type ShopCatalogDeliveryZone = {
  name: string;
  pincodes: string[];
  pincodePrefixes: string[];
  states: string[];
  feePaise: number;
  freeAbovePaise: number | null;
};

/** The shop's public delivery rule. Mirrors the backend ShopDeliveryPublicRule. */
export type ShopCatalogDelivery = {
  enabled: boolean;
  /** flat: one charge everywhere (the default). zones: by PIN code or state. distance: by km from the shop. */
  mode?: "flat" | "zones" | "distance";
  /** Distance mode: where orders leave from. */
  origin?: { lat: number; lng: number } | null;
  /** Distance mode: pincode = the PIN code's centre; pin = the shopper's map pin. */
  locationMethod?: "pincode" | "pin";
  roadFactor?: number;
  maxDistanceKm?: number | null;
  distancePricing?:
    | { kind: "bands"; bands: { uptoKm: number; feePaise: number }[] }
    | { kind: "perKm"; baseKm: number; basePaise: number; perKmPaise: number }
    | null;
  label: string;
  /** Flat: the charge. Zones: the charge outside every zone. */
  flatFeePaise: number;
  freeAbovePaise: number | null;
  freeAfterCoupon: boolean;
  /** Zones mode: switched-on zones, in order. */
  zones?: ShopCatalogDeliveryZone[];
  /** Zones mode: false = no delivery outside the zones. */
  deliverOutsideZones?: boolean;
};

export type ShopCatalog = {
  /** Present when the live shop (or editor bridge) can call shopper auth APIs. */
  websiteId?: string;
  /** The website takes appointments (no shop): the account shows booking and My appointments. */
  appointments?: boolean;
  /** Support tickets are on: the account shows My Tickets and Support sections take tickets. */
  supportTickets?: boolean;
  /** Room booking is installed: the Room booking section takes bookings. */
  rooms?: boolean;
  /** Visitor accounts without a shop (appointments or tickets only): no orders, cart, wishlist or addresses. */
  noShop?: boolean;
  /** Page that holds the auth section, such as "/login". */
  authHref?: string;
  /** Page that holds the account section, such as "/account". */
  accountHref?: string;
  /** Guests can cart and checkout without signing in. */
  allowGuestCheckout?: boolean;
  /** The shop's cart is off (Shop → Settings): no Cart / Buy, no cart icon or tab; every product gets this ask button. */
  cartOff?: { label: string };
  /** Quote basket on: ask buttons collect products into a basket sent as one enquiry (quote-basket-runtime.js). */
  quoteBasket?: boolean;
  /** Inclusive status ceiling for shopper cancels. Null/omitted = cancels disabled. */
  cancelUntilStatus?: ShopCancelUntilStatus | null;
  /** Shop-wide return guideline bullets. */
  returnGuidelines?: string[];
  /** Applicable coupons when rendering a product detail page. */
  coupons?: ShopCatalogCoupon[];
  /** The shop's delivery charge (Shop → Delivery), for the product page delivery note. */
  delivery?: ShopCatalogDelivery | null;
  products: ShopCatalogProduct[];
  /** Products hand-picked by featured strips on this page; a paged list may not include them. */
  picked?: ShopCatalogProduct[];
  productSlug?: string;
  /** Option values to preselect, from the shop-card link. */
  selection?: Record<string, string>;
  /** Present on a published product list. The products array is already this page. */
  list?: {
    search: string;
    category: string;
    sort: "featured" | "price-low" | "price-high" | "name";
    page: number;
    pageSize: number;
    total: number;
    categories: string[];
    /** Selected category shelf group ("" = none). */
    group?: string;
    /** Categories with products, in site order, with their shelf group and tile note. */
    categoryInfo?: { name: string; group: string | null; note: string | null }[];
    /** Selected food mark ("" = both). */
    diet?: "veg" | "nonveg" | "";
    /** Whether this list has products with a food mark. */
    hasDiet?: boolean;
  };
  live: boolean;
};

export const PRODUCTS_FEATURED_LIMITS = [4, 8, 12] as const;

/** One hand-picked card of the featured product strip. */
export type ProductsFeaturedPick = {
  productId: string;
  /** Small label on this card, e.g. "NEW" or "BESTSELLER". */
  badge?: string;
};

/** Words and fields of the "booking" design's form. */
export type ProductsBookingForm = {
  title?: string;
  productLabel?: string;
  nameLabel?: string;
  /** The chosen product's first option, e.g. Birth star (its choices come from the product's variants). */
  optionLabel?: string;
  optionPlaceholder?: string;
  showOption?: boolean;
  dateLabel?: string;
  showDate?: boolean;
  /** A required mobile number box, asked once per booking and kept with every booked line. */
  showPhone?: boolean;
  phoneLabel?: string;
  countLabel?: string;
  totalLabel?: string;
  submitLabel?: string;
  /** Button on each row. */
  bookLabel?: string;
};

export type ProductsData = {
  /** "featured-grid" is a homepage strip: no search, filters or pager, just the first `limit` products and a view-all link. */
  /** "aisle": side menu of category groups, then one block per category (heading, note badge, product cards). */
  /** "rows": one product per row, photo left, price and buttons right. "menu": a price list with dotted leaders. */
  /** "booking": rows with a Book button beside a booking form (pooja page); the published page's shop script fills both. */
  design?: "classic-grid" | "editorial" | "compact" | "showcase" | "featured-grid" | "aisle" | "rows" | "menu" | "booking";
  /** "booking": the booking form's words and fields (unset = BOOKING_FORM_DEFAULTS). */
  booking?: ProductsBookingForm;
  /** "aisle": text after each category's note on its badge, e.g. " delivery" → "8:00 AM delivery". */
  noteSuffix?: string;
  /** Product card look. "fresh" = grocery cards: photo on a soft panel, tag, name, description, price with an Add button. */
  cardStyle?: "standard" | "fresh";
  /** "featured-grid" without picks: only products in these categories (by name). Empty = all categories. */
  categories?: string[];
  /** "featured-grid" without picks: only products whose category is in this shelf group (Shop → Category).
   * Falls back to `categories` when the shop has not grouped its categories. */
  categoryGroup?: string;
  /** Style of the guest login popup shown when Cart/Buy is clicked while signed out. */
  cartLoginPromptVariant?: "soft-card" | "minimal" | "glass" | "split";
  eyebrow?: string;
  title: string;
  subtitle?: string;
  layout?: "grid-3" | "grid-2" | "grid-4";
  /** "featured-grid": how many products to show (4, 8 or 12). Unset is 8. */
  limit?: number;
  /** "featured-grid": link beside the heading, usually to the full shop page. */
  viewAllLink?: LinkRef;
  /** "featured-grid" card buttons: "single" = one ADD TO CART (CHOOSE OPTIONS when the product has choices); "cart-buy" = Cart and Buy. Unset is "cart-buy". */
  cardButton?: "single" | "cart-buy";
  /** "featured-grid": the product shown on each card, in order. Empty or unset lists the first `limit` products instead. */
  picks?: ProductsFeaturedPick[];
  /** "featured-grid" without picks: small label on the first `badgeCount` cards, e.g. "NEW". */
  badgeLabel?: string;
  badgeCount?: number;
  showSearch?: boolean;
  showCategoryFilter?: boolean;
  showSort?: boolean;
  /** Cart shortcut beside the heading. Unset shows it. */
  showCartIcon?: boolean;
  /** Address of the page that holds the product detail section, such as "/product". */
  detailBase?: string;
  emptyMessage?: string;
  /**
   * Template previews only (added by the server, never saved): the template's own sample cards, shown in place
   * of the generic ones before the shop has products. `imageUrl` is "" until Super Admin adds a picture.
   */
  previewSamples?: ProductsPreviewSample[];
};

export type ProductsPreviewSample = {
  name: string;
  categoryName: string;
  description?: string;
  pricePaise: number;
  imageUrl: string;
};

export type ProductDetailData = {
  /** Template previews only (added by the server, never saved): the cards the product list shows; the clicked one is shown. */
  previewSamples?: ProductsPreviewSample[];
  design?: "split" | "gallery-focus" | "editorial" | "compact" | "accordion" | "showroom" | "boutique";
  backLabel?: string;
  backHref?: string;
  showDescription?: boolean;
  showStock?: boolean;
  /** Shows the shop's order cancellation policy under the description. */
  showCancellationPolicy?: boolean;
  /** Shows the product return policy under the description. */
  showReturnPolicy?: boolean;
  /** Shows active cart-wide and product coupons on the detail page. */
  showCoupons?: boolean;
  /** Shows the delivery charge from Shop → Delivery near the price. Unset shows it. */
  showDeliveryNote?: boolean;
  /** Extra delivery line the shop adds, such as "Ships in 2–3 days". */
  deliveryNote?: string;
};

/** Mirrors backend ACCOUNT_VARIANTS. Stored in site data, so values are only ever appended. */
export const ACCOUNT_VARIANTS = ["sidebar-tabs", "top-tabs", "overview-cards", "minimal-list", "dark-panel"] as const;
export type AccountVariant = (typeof ACCOUNT_VARIANTS)[number];

export const ACCOUNT_SUCCESS_POPUP_VARIANTS = ["simple", "celebration", "receipt"] as const;
export type AccountSuccessPopupVariant = (typeof ACCOUNT_SUCCESS_POPUP_VARIANTS)[number];

export const ACCOUNT_ORDER_DETAIL_VARIANTS = ["timeline", "steps", "compact"] as const;
export type AccountOrderDetailVariant = (typeof ACCOUNT_ORDER_DETAIL_VARIANTS)[number];

/** The signed-in customer's page: orders, cart and profile. Visitors who aren't signed in get a prompt. */
export type AccountData = {
  variant: AccountVariant;
  /** Which state the editor canvas shows; visitors always get the real one. */
  preview?: "member" | "guest" | "success" | "order-detail";
  heading?: string;
  subheading?: string;
  showOrders?: boolean;
  showCart?: boolean;
  showWishlist?: boolean;
  showProfile?: boolean;
  showAddresses?: boolean;
  showPassword?: boolean;
  ordersLabel?: string;
  cartLabel?: string;
  wishlistLabel?: string;
  profileLabel?: string;
  addressesLabel?: string;
  passwordLabel?: string;
  logoutLabel?: string;
  saveLabel?: string;
  emptyOrdersText?: string;
  emptyCartText?: string;
  /** Page that holds the login section, such as "/login". */
  loginHref?: string;
  /** Where the customer lands after logging out; defaults to loginHref when left empty. */
  logoutRedirectHref?: string;
  /** Page that lists the products, linked from empty states. */
  shopHref?: string;
  /** Text of that link; "Browse the shop" when empty. */
  shopLinkLabel?: string;
  /** Sends logged-out visitors straight to the login page instead of showing the prompt. */
  redirectWhenLoggedOut?: boolean;
  guestHeading?: string;
  guestText?: string;
  guestButtonLabel?: string;
  /** Layout of the post-payment success popup. */
  successPopupVariant?: AccountSuccessPopupVariant;
  /** "fresh": the cart opens full width, items beside a sticky "Bill details" checkout card (grocery shops). */
  cartStyle?: "standard" | "fresh";
  successHeading?: string;
  successText?: string;
  successButtonLabel?: string;
  /** Layout of the order detail / tracking view. */
  orderDetailVariant?: AccountOrderDetailVariant;
};

export type SiteData = {
  theme: ThemeSettings;
  header: HeaderData;
  footer: FooterData;
  pages: PageData[];
  shop?: ShopCatalog;
};

export * from "./support-tickets-types.ts";
