import { BOOKING_FORM_DEFAULTS } from "./sections/ProductBookingList.tsx";
import { AUTH_PRESETS, createAuthData } from "./auth-defaults.ts";
import type { BookingData } from "./booking-types.ts";
import { ROOM_SEARCH_DEFAULTS, ROOMS_DEFAULTS } from "./room-booking-types.ts";
import { insetBlogData } from "./blog-inset-defaults.ts";
import { CARDS_PRESETS, createCardsData } from "./cards-defaults.ts";
import { createShowcaseData, SHOWCASE_PRESETS } from "./showcase-defaults.ts";
import { GALLERY_PRESETS } from "./gallery-defaults.ts";
import { CONTACT_HEADER_PRESETS } from "./header-contact-defaults.ts";
import { HERO_SLIDER_PRESETS } from "./hero-slider-defaults.ts";
import type {
  AccountData,
  SupportTicketsData,
  SupportTicketsVariant,
  SupportTrackData,
  LanguageSwitcherData,
  SupportPortalData,
  SupportPortalVariant,
  GalleryItem,
  Section,
  SectionDataMap,
  SectionOf,
  SectionSettings,
  SectionType,
} from "./types.ts";

export type SectionCategory =
  | "Header"
  | "Footer"
  | "Hero"
  | "Features"
  | "Services"
  | "Cards"
  | "Social proof"
  | "FAQ"
  | "CTA"
  | "Contact"
  | "Portfolio"
  | "Content"
  | "Media"
  | "Pricing"
  | "Team"
  | "Carousel"
  | "Marquee"
  | "Auth"
  | "Account"
  | "Appointments"
  | "Rooms"
  | "Support"
  | "Blog"
  | "Showcase"
  | "Languages"
  | "Shop";

export type SectionDefinition<T extends SectionType> = {
  type: T;
  label: string;
  category: SectionCategory;
  description: string;
  /** Starter content used when a section is added in the editor. */
  createData: () => SectionDataMap[T];
};

export const DEFAULT_GALLERY_IMAGES: GalleryItem[] = [
  {
    url: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80",
    alt: "Print Factory brand poster",
    name: "Print Factory brand poster",
    badge: "BRANDING",
    description: "Embossed art print on heavy textured cotton paper.",
  },
  {
    url: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80",
    alt: "Visiting cards",
    name: "Visiting cards",
    badge: "STATIONERY",
    description: "Minimalist corporate business cards with silver edge gilding.",
  },
  {
    url: "https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=1200&q=80",
    alt: "Shop opening flex banner",
    name: "Shop opening flex banner",
    badge: "LARGE FORMAT",
    description: "UV-resistant outdoor flex display for retail storefronts.",
  },
  {
    url: "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=1200&q=80",
    alt: "Corporate brochure suite",
    name: "Corporate brochure suite",
    badge: "EDITORIAL",
    description: "Multi-fold annual company showcase on silk coated stock.",
  },
  {
    url: "https://images.unsplash.com/photo-1634942537034-2531766767d1?auto=format&fit=crop&w=1200&q=80",
    alt: "Packaging & merchandise",
    name: "Packaging & merchandise",
    badge: "PACKAGING",
    description: "Custom corrugated mailer box with interior spot varnish.",
  },
  {
    url: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80",
    alt: "Exhibition signage board",
    name: "Exhibition signage board",
    badge: "SIGNAGE",
    description: "Rigid foam-board installation with vivid architectural graphics.",
  },
];

const SUPPORT_TICKETS_DEFAULTS: SupportTicketsData = {
  variant: "card",
  heading: "Need help?",
  text: "Raise a ticket and our team will get back to you. You can attach photos, videos or documents.",
  submitLabel: "Submit ticket",
  showMyTicketsLink: true,
};

/** One preset per "Raise a ticket" design; the editor's Design picker switches between them. */
const SUPPORT_TICKETS_PRESETS: { key: string; variant: SupportTicketsVariant; label: string; description: string; data?: Partial<SupportTicketsData> }[] = [
  { key: "support-tickets-form", variant: "card", label: "Raise a ticket: classic card", description: "Heading and the ticket form in a centred card." },
  {
    key: "support-tickets-split",
    variant: "split",
    label: "Raise a ticket: split",
    description: "\"How it works\" steps and contact details beside the form. Good for a Support page.",
    data: { heading: "Support", text: "Something not right? Raise a ticket and we'll sort it out.", stepsHeading: "How it works" },
  },
  {
    key: "support-tickets-help-centre",
    variant: "help-centre",
    label: "Raise a ticket: help centre",
    description: "Category tiles first; picking one opens the form with that category chosen.",
    data: { heading: "How can we help?", text: "Pick a topic and tell us what's going on.", tilesHeading: "What do you need help with?", otherTileLabel: "Something else" },
  },
  {
    key: "support-tickets-compact",
    variant: "compact",
    label: "Raise a ticket: compact",
    description: "A slim form without a card. Fits under a contact section or in a narrow column.",
    data: { heading: "Raise a ticket", text: "We usually reply within one working day." },
  },
  {
    key: "support-tickets-banner",
    variant: "banner",
    label: "Raise a ticket: bold banner",
    description: "A brand-coloured band with the form card overlapping it.",
    data: { heading: "We're here to help", text: "Raise a ticket and our team will get back to you by email." },
  },
];

const SUPPORT_PORTAL_DEFAULTS: SupportPortalData = {
  variant: "classic",
  preview: "list",
  heading: "My tickets",
  text: "Follow your support requests and reply to our team.",
};

/** One preset per portal design; the editor's Design picker switches between them. */
const SUPPORT_PORTAL_PRESETS: { key: string; variant: SupportPortalVariant; label: string; description: string }[] = [
  { key: "support-portal", variant: "classic", label: "My tickets: classic", description: "Email-code sign-in, then the tickets in one centred card." },
  { key: "support-portal-dashboard", variant: "dashboard", label: "My tickets: dashboard", description: "Counts of open, waiting and resolved tickets with filter tabs." },
  { key: "support-portal-sidebar", variant: "sidebar", label: "My tickets: sidebar", description: "Tickets on the left, the open conversation on the right, like an inbox." },
  { key: "support-portal-timeline", variant: "timeline", label: "My tickets: timeline", description: "Each ticket with its progress (raised, in progress, resolved) and latest reply." },
  { key: "support-portal-minimal", variant: "minimal", label: "My tickets: minimal", description: "A plain list without cards, for simple websites." },
];

const BOOKING_DEFAULTS: BookingData = {
  variant: "split",
  heading: "Book an appointment",
  text: "Choose a date, then a time. You only sign in when you book.",
  myLinkLabel: "My appointments",
};

const LANGUAGE_SWITCHER_DEFAULTS: LanguageSwitcherData = { variant: "dropdown", align: "center", label: "name", icon: true };

const SUPPORT_TRACK_DEFAULTS: SupportTrackData = {
  variant: "light",
  heading: "Already raised a ticket?",
  text: "Sign in to see replies and the status of your tickets.",
  buttonLabel: "Track my tickets",
};

export const SECTION_DEFINITIONS: { [T in SectionType]: SectionDefinition<T> } =
  {
    header: {
      type: "header",
      label: "Header",
      category: "Header",
      description:
        "Site header with brand logo, navigation menu, and optional action button.",
      createData: () => ({
        design: "logo-left",
        siteName: "My Website",
        menu: [
          { label: "Home", href: "/" },
          { label: "About", href: "/about" },
          { label: "Contact", href: "/contact" },
        ],
        sticky: false,
      }),
    },
    footer: {
      type: "footer",
      label: "Footer",
      category: "Footer",
      description:
        "Site footer with brand info, link columns, contact info, and copyright.",
      createData: () => ({
        design: "columns",
        siteName: "My Website",
        copyright: "© My Website. All rights reserved.",
        columns: [
          {
            title: "Navigation",
            links: [
              { label: "Home", href: "/" },
              { label: "About", href: "/about" },
              { label: "Services", href: "/services" },
              { label: "Contact", href: "/contact" },
            ],
          },
        ],
        menu: [
          { label: "Home", href: "/" },
          { label: "About", href: "/about" },
          { label: "Services", href: "/services" },
          { label: "Contact", href: "/contact" },
        ],
        legalLinks: [
          { label: "Privacy Policy", href: "/contact" },
          { label: "Terms of Service", href: "/contact" },
        ],
        social: [],
      }),
    },
    hero: {
      type: "hero",
      label: "Hero",
      category: "Hero",
      description:
        "Large heading, supporting text and call-to-action buttons. Centered or two-column.",
      createData: () => ({
        variant: "centered",
        heading: "Your headline goes here",
        subheading:
          "Explain in one or two sentences what you offer and who it is for.",
        primaryCta: { label: "Get started", href: "/contact" },
      }),
    },
    features: {
      type: "features",
      label: "Features",
      category: "Features",
      description:
        "Customizable feature grid or split showcase with modern icon badges and clean typography.",
      createData: () => ({
        variant: "pastel-icons",
        heading: "Our Features",
        intro:
          "Unleash your creativity with a visual collaboration platform that enables effective ideation.",
        columns: 4,
        mobileColumns: 2,
        bottomCta: { label: "Learn more", href: "/features" },
        items: [
          {
            icon: "gear",
            title: "Choosing a Service",
            description: "Choosing an accountant that matches your needs.",
          },
          {
            icon: "user",
            title: "Our Clients Say",
            description: "Read the reviews from some of our satisfied clients.",
          },
          {
            icon: "mail",
            title: "Initial Consultation",
            description: "Understanding your accountancy requirements.",
          },
          {
            icon: "phone",
            title: "Request a Callback",
            description: "Let's talk at a more convenient time for you.",
          },
        ],
      }),
    },
    services: {
      type: "services",
      label: "Services grid",
      category: "Services",
      description:
        "Modern cards for each service with badges, pricing, checklist, and buttons.",
      createData: () => ({
        variant: "cards-grid",
        eyebrow: "OUR SERVICES",
        heading: "High-impact solutions for modern brands",
        intro:
          "Tailored services engineered to accelerate growth, enhance performance, and elevate your presence.",
        columns: 3,
        mobileColumns: 1,
        cardStyle: "surface",
        iconStyle: "pastel-circle",
        showBadges: true,
        showIcons: true,
        showPrices: true,
        showBullets: true,
        bottomCta: { label: "Explore all capabilities", href: "/services" },
        items: [
          {
            title: "Brand Strategy & Identity",
            description:
              "Distinctive positioning, messaging architectures, and memorable visual identities that stand out.",
            badge: "Strategic",
            icon: "sparkles",
            price: "From $1,200",
            duration: "2-3 weeks",
            features: [
              "Competitive landscape analysis",
              "Comprehensive brand guidelines",
              "Digital & print design assets",
            ],
            link: { label: "Get started", href: "/contact" },
          },
          {
            title: "Web Design & Development",
            description:
              "High-converting, responsive websites and web applications built with modern frameworks and pixel perfection.",
            badge: "Popular",
            icon: "code",
            price: "From $2,400",
            duration: "3-4 weeks",
            features: [
              "Custom UX/UI architecture",
              "SEO & performance optimized",
              "CMS & analytics integration",
            ],
            link: { label: "Get started", href: "/contact" },
            featured: true,
          },
          {
            title: "Growth & Digital Marketing",
            description:
              "Data-driven acquisition channels, search optimization, and automated conversion funnels.",
            badge: "Turnkey",
            icon: "chart",
            price: "From $900/mo",
            duration: "Monthly sprint",
            features: [
              "Targeted search marketing",
              "Conversion rate optimization",
              "Bi-weekly performance reports",
            ],
            link: { label: "Get started", href: "/contact" },
          },
        ],
      }),
    },
    cards: {
      type: "cards",
      label: "Cards",
      category: "Cards",
      description:
        "Flexible card grid in 5 designs with custom buttons, shapes, colours and responsive layouts.",
      createData: createCardsData,
    },
    testimonials: {
      type: "testimonials",
      label: "Testimonials",
      category: "Social proof",
      description: "Customer quotes with ratings, verified badges, and avatars.",
      createData: () => ({
        variant: "cards-grid",
        eyebrow: "CUSTOMER STORIES",
        heading: "Loved by teams worldwide",
        intro: "See how fast-growing businesses scale their online presence effortlessly.",
        cardStyle: "default",
        align: "center",
        columns: 3,
        showRatings: true,
        showAvatars: true,
        showBadges: true,
        ratingMetric: {
          score: "4.9/5",
          count: "2,500+ reviews",
          label: "Verified Customer Rating",
        },
        items: [
          {
            quote: "This builder cut our website rollout time from three weeks to literally two hours. Pixel-perfect out of the box.",
            name: "Sophia Chen",
            role: "Head of Marketing",
            company: "Pulse Media",
            avatar: { url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80", alt: "Sophia Chen" },
            rating: 5,
            verified: true,
            badge: "Verified Buyer",
            highlight: "10x Faster Launch",
          },
          {
            quote: "The animations and performance are silky smooth. Our client conversion rates surged immediately after our redesign.",
            name: "Marcus Vance",
            role: "Creative Director",
            company: "Studio Vanguard",
            avatar: { url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80", alt: "Marcus Vance" },
            rating: 5,
            verified: true,
            badge: "Enterprise Client",
            highlight: "+340% Conversions",
          },
          {
            quote: "Unbelievable quality and responsiveness. It feels like an agency built our website custom for half the price.",
            name: "Elena Rostova",
            role: "Founder & CEO",
            company: "Novus AI",
            avatar: { url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80", alt: "Elena Rostova" },
            rating: 5,
            verified: true,
            badge: "Verified Founder",
            highlight: "Saved $15k in dev",
          },
        ],
      }),
    },
    faq: {
      type: "faq",
      label: "FAQ accordion",
      category: "FAQ",
      description: "Questions that expand to show their answer.",
      createData: () => ({
        heading: "Frequently asked questions",
        items: [
          {
            question: "Add a common question?",
            answer: "Answer it clearly in a sentence or two.",
          },
          {
            question: "Add another question?",
            answer: "Answer it clearly in a sentence or two.",
          },
        ],
      }),
    },
    cta: {
      type: "cta",
      label: "Call to action",
      category: "CTA",
      description: "Short heading with a single prominent button.",
      createData: () => ({
        heading: "Ready to get started?",
        text: "Tell visitors what to do next.",
        button: { label: "Contact us", href: "/contact" },
      }),
    },
    contact: {
      type: "contact",
      label: "Contact form",
      category: "Contact",
      description: "Contact details with an optional enquiry form.",
      createData: () => ({
        heading: "Get in touch",
        text: "We usually reply within one business day.",
        showForm: true,
        submitLabel: "Send message",
      }),
    },
    text: {
      type: "text",
      label: "Text + heading",
      category: "Content",
      description: "A heading followed by paragraphs of text.",
      createData: () => ({
        heading: "About us",
        body: "Write a few paragraphs here.\n\nLeave a blank line between paragraphs.",
      }),
    },
    gallery: {
      type: "gallery",
      label: "Gallery / Portfolio",
      category: "Portfolio",
      description: "Grid of images for work samples or photos.",
      createData: () => ({
        eyebrow: "OUR WORK",
        heading: "Featured projects & craft",
        intro: "Explore our recent work samples, custom prints, and client showcases.",
        columns: 3,
        mobileColumns: 1,
        images: [...DEFAULT_GALLERY_IMAGES],
        cta: { label: "View all projects", href: "/contact" },
      }),
    },
    logos: {
      type: "logos",
      label: "Logo cloud",
      category: "Social proof",
      description: "A row of customer or partner logos.",
      createData: () => ({
        heading: "Trusted by teams at",
        grayscale: true,
        logos: [],
      }),
    },
    split: {
      type: "split",
      label: "Split content",
      category: "Content",
      description: "Text and bullet points beside an image.",
      createData: () => ({
        eyebrow: "How it works",
        heading: "Explain one key idea",
        body: "Use a short paragraph to describe what makes this part of your offer valuable.",
        bullets: ["First benefit", "Second benefit", "Third benefit"],
        imagePosition: "right",
      }),
    },
    stats: {
      type: "stats",
      label: "Statistics",
      category: "Social proof",
      description: "Large numbers that show results at a glance.",
      createData: () => ({
        items: [
          { value: "10+", label: "Years of experience" },
          { value: "500", label: "Happy customers" },
          { value: "24/7", label: "Support" },
        ],
      }),
    },
    pricing: {
      type: "pricing",
      label: "Pricing",
      category: "Pricing",
      description: "Plans with price, features and a button each.",
      createData: () => ({
        heading: "Simple, transparent pricing",
        intro: "Choose the plan that fits you.",
        plans: [
          {
            name: "Starter",
            price: "$19",
            period: "/ month",
            description: "For individuals getting started.",
            features: ["First feature", "Second feature"],
            cta: { label: "Choose Starter", href: "/contact" },
            featured: false,
          },
          {
            name: "Pro",
            price: "$49",
            period: "/ month",
            description: "For growing teams.",
            features: [
              "Everything in Starter",
              "Third feature",
              "Priority support",
            ],
            cta: { label: "Choose Pro", href: "/contact" },
            featured: true,
          },
        ],
      }),
    },
    media: {
      type: "media",
      label: "Image / video",
      category: "Media",
      description: "One large image or a YouTube / Vimeo video.",
      createData: () => ({
        kind: "image",
        aspect: "16:9",
        width: "contained",
      }),
    },
    team: {
      type: "team",
      label: "Team",
      category: "Team",
      description: "People with photo, role and short bio.",
      createData: () => ({
        heading: "Meet the team",
        columns: 3,
        mobileColumns: 1,
        members: [
          { name: "Team member", role: "Role" },
          { name: "Team member", role: "Role" },
          { name: "Team member", role: "Role" },
        ],
      }),
    },
    carousel: {
      type: "carousel",
      label: "Carousel / Slider",
      category: "Carousel",
      description:
        "Interactive slide deck, multi-card slider, or full-width hero banner.",
      createData: () => ({
        variant: "cards",
        heading: "Featured Highlights",
        intro: "Browse our latest solutions, client stories, and capabilities.",
        autoPlay: false,
        interval: 5,
        showArrows: true,
        showDots: true,
        pauseOnHover: true,
        slides: [
          {
            title: "Next-Gen Cloud Architecture",
            subtitle: "Infrastructure",
            description:
              "Ultra-low latency microservices engineered for 99.999% uptime and elastic scalability.",
            badge: "NEW RELEASE",
            button: { label: "Learn more", href: "/services" },
          },
          {
            title: "AI-Powered Automation",
            subtitle: "Intelligence",
            description:
              "Empower your operations with frontier machine learning pipelines and real-time inference.",
            badge: "ENTERPRISE",
            button: { label: "Explore AI", href: "/services" },
          },
          {
            title: "Design System Engineering",
            subtitle: "User Experience",
            description:
              "Pixel-perfect tokenized component libraries that bridge design and engineering seamlessly.",
            badge: "FEATURED",
            button: { label: "View Showcase", href: "/portfolio" },
          },
        ],
      }),
    },
    marquee: {
      type: "marquee",
      label: "Marquee / Ticker",
      category: "Marquee",
      description:
        "Smooth continuous scrolling ticker for headlines, badges, or capability streams.",
      createData: () => ({
        variant: "ticker-text",
        speed: "normal",
        direction: "left",
        pauseOnHover: true,
        gradientFades: true,
        fontSize: "medium",
        items: [
          { text: "GLOBAL CLOUD SCALE" },
          { text: "ENTERPRISE SECURITY", badge: "SOC2 TYPE II" },
          { text: "AI & ML INTEGRATION" },
          { text: "99.99% SLA UPTIME", badge: "GUARANTEED" },
          { text: "24/7 DEDICATED TRIAGE" },
        ],
      }),
    },
    auth: {
      type: "auth",
      label: "Login / Sign up",
      category: "Auth",
      description:
        "Login, register, forgot password and optional OTP verification screens with configurable fields and social login.",
      createData: createAuthData,
    },
    imported_html: {
      type: "imported_html",
      label: "Imported HTML",
      category: "Content",
      description: "Full-fidelity page imported from an HTML file or ZIP. Edit text and media in the inspector.",
      createData: () => ({
        title: "Imported page",
        html: "<p>Imported content will appear here.</p>",
        css: "",
        texts: [],
        mediaSlots: [],
      }),
    },
    custom: {
      type: "custom",
      label: "Custom Layout",
      category: "Content",
      description:
        "Free-form layout built from blocks. The AI Copilot uses it for designs no preset covers.",
      createData: () => ({
        width: "contained",
        align: "start",
        blocks: [
          {
            type: "grid",
            columns: 2,
            align: "center",
            children: [
              {
                type: "stack",
                gap: "md",
                children: [
                  { type: "badge", text: "Custom layout" },
                  {
                    type: "heading",
                    text: "Build any layout you can describe",
                    level: 2,
                  },
                  {
                    type: "text",
                    text: "Ask the AI Copilot for a design and it composes it from these blocks.",
                    size: "lg",
                    muted: true,
                  },
                  {
                    type: "stack",
                    direction: "row",
                    gap: "sm",
                    children: [
                      {
                        type: "button",
                        label: "Get started",
                        href: "/contact",
                        tone: "primary",
                      },
                      {
                        type: "button",
                        label: "Learn more",
                        href: "#",
                        tone: "secondary",
                      },
                    ],
                  },
                ],
              },
              {
                type: "card",
                tone: "muted",
                children: [
                  { type: "icon", name: "sparkles" },
                  { type: "heading", text: "Why it works", level: 3 },
                  {
                    type: "list",
                    items: [
                      "Follows your theme",
                      "Fully responsive",
                      "Editable text and links",
                    ],
                  },
                ],
              },
            ],
          },
        ],
      }),
    },
    blog: {
      type: "blog",
      label: "Blog cards",
      category: "Blog",
      description:
        "Responsive blog post cards with category filtering, reading times, and optional newsletter box.",
      createData: () => ({
        eyebrow: "Articles & Insights",
        title: "The Kindsight Blog",
        subtitle:
          "Practical stories, industry observations, and guides to help you build and scale with intention.",
        categories: ["All", "Design", "Architecture", "Technology", "Culture"],
        layout: "grid-3",
        showNewsletterCard: false,
        posts: [
          {
            id: "post-1",
            title: "The influence of modern architecture",
            slug: "/blog/influence-of-modern-architecture",
            excerpt:
              "An exploration into how minimalist silhouettes and brutalist honesty redefine modern spaces.",
            coverImage: {
              url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
              alt: "Modern architecture skyscrapers",
            },
            category: "Design",
            authorName: "Jakob Gronberg",
            date: "July 21, 2024",
            readTime: "12 Min",
            readMoreLabel: "Read More →",
          },
          {
            id: "post-2",
            title: "How to write a sponsorship letter that converts",
            slug: "/blog/how-to-write-a-sponsorship-letter",
            excerpt:
              "Practical guidelines and a field-tested template to craft compelling partnership requests.",
            coverImage: {
              url: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80",
              alt: "Working on laptop in office",
            },
            category: "Tips",
            authorName: "Maya Lin",
            date: "June 14, 2024",
            readTime: "8 Min",
            readMoreLabel: "Read More →",
          },
          {
            id: "post-3",
            title: "How to use your donor pyramid to build donation strategies",
            slug: "/blog/donor-pyramid-strategies",
            excerpt:
              "Structure your outreach tiers to turn one-time contributors into lifelong supporters.",
            coverImage: {
              url: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80",
              alt: "Stone pyramid monument",
            },
            category: "Growth",
            authorName: "Alex Rivera",
            date: "May 29, 2024",
            readTime: "10 Min",
            readMoreLabel: "Read More →",
          },
        ],
      }),
    },
    blog_detail: {
      type: "blog_detail",
      label: "Blog detail",
      category: "Blog",
      description:
        "Full-page article layout with 10 modern designs, rich typography, author bio, and sharing tools.",
      createData: () => ({
        design: "minimalist-editorial",
        title: "The influence of modern architecture",
        subtitle:
          "Nibh sed pulvinar proin gravida hendrerit lectus a. Consequat mauris nunc congue nisi vitae suscipit tellus mauris a. Cursus metus aliquam.",
        category: "Design",
        date: "July 21, 2024",
        authorName: "Jakob Gronberg",
        authorRole: "Lead Architectural Designer",
        authorBio:
          "Jakob Gronberg explores tectonic expression, geometric clarity, and material permanence in contemporary urban design.",
        readTime: "12 Min",
        coverImage: {
          url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=80",
          alt: "The influence of modern architecture",
        },
        coverImageCaption:
          "Skyscrapers rising against a clear horizon in Copenhagen.",
        content: [
          {
            heading: "Elit ullamcorper dignissim",
            paragraphs: [
              "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Elit ullamcorper dignissim cras tincidunt. Enim neque volutpat ac tincidunt vitae. Dictum at tempor commodo ullamcorper a lacus vestibulum sed. Condimentum mattis pellentesque id nibh tortor id. Nisl condimentum id venenatis a condimentum.",
              "Nunc sed blandit libero volutpat sed. Tristique sollicitudin nibh sit amet commodo. Sit amet justo donec enim diam vulputate ut pharetra. Quis imperdiet massa tincidunt nunc pulvinar sapien et ligula ullamcorper. Massa vitae tortor condimentum lacinia quis vel.",
            ],
            quote:
              "Architecture is the learned game, correct and magnificent, of forms assembled in the light.",
            quoteAuthor: "Le Corbusier",
          },
          {
            heading: "Hendrerit dolor magna",
            paragraphs: [
              "Tristique sollicitudin nibh sit amet commodo. Sit amet justo donec enim diam vulputate ut pharetra. Quis imperdiet massa tincidunt nunc pulvinar sapien et ligula ullamcorper. Massa vitae tortor condimentum lacinia quis vel. Hendrerit dolor magna eget est lorem ipsum dolor. Mollis aliquam ut porttitor leo a diam sollicitudin tempor id.",
            ],
            callout:
              "Simplicity in architectural geometry often requires the most complex structural precision behind the facade.",
          },
          {
            heading: "Materiality and spatial balance",
            paragraphs: [
              "Suspendisse faucibus interdum posuere lorem ipsum dolor sit amet consectetur. Quis imperdiet massa tincidunt nunc pulvinar sapien et ligula ullamcorper. Dignissim cras tincidunt lobortis feugiat vivamus at augue eget arcu.",
            ],
          },
        ],
        tags: ["Architecture", "Modernism", "Design Systems", "Urbanism"],
        showShareButtons: true,
        showAuthorBio: true,
        showNewsletter: true,
      }),
    },
    products: {
      type: "products",
      label: "Product list",
      category: "Shop",
      description: "Lists this website’s shop products, with search and category filters.",
      createData: () => ({
        design: "classic-grid",
        cartLoginPromptVariant: "soft-card",
        eyebrow: "Shop",
        title: "Our products",
        subtitle: "Browse the catalogue. Each card opens the product page.",
        layout: "grid-3",
        showSearch: true,
        showCategoryFilter: true,
        showSort: true,
        detailBase: "/product",
        emptyMessage: "No products yet.",
      }),
    },
    product_detail: {
      type: "product_detail",
      label: "Product detail",
      category: "Shop",
      description: "One product, with photos, option prices, and how many are in stock.",
      createData: () => ({
        design: "split",
        backLabel: "All products",
        backHref: "/shop",
        showDescription: true,
        showStock: true,
        showCancellationPolicy: true,
        showReturnPolicy: true,
        showCoupons: true,
        showDeliveryNote: true,
      }),
    },
    account: {
      type: "account",
      label: "Customer account",
      category: "Account",
      description: "The signed-in customer's orders, cart and profile. Visitors who aren't signed in see a sign-in prompt.",
      createData: () => accountData("sidebar-tabs"),
    },
    support_tickets: {
      type: "support_tickets",
      label: "Support tickets",
      category: "Support",
      description: "A \"Raise a ticket\" form in several designs. Visitors follow their tickets under My tickets in their account.",
      createData: () => ({ ...SUPPORT_TICKETS_DEFAULTS }),
    },
    support_portal: {
      type: "support_portal",
      label: "Support portal (My tickets)",
      category: "Support",
      description: "Visitors sign in with a code emailed to them and follow their tickets. Every website taking tickets already has one at /my-tickets.",
      createData: () => ({ ...SUPPORT_PORTAL_DEFAULTS }),
    },
    support_track: {
      type: "support_track",
      label: "Track my tickets",
      category: "Support",
      description: "A slim band linking visitors to My tickets in the Support portal.",
      createData: () => ({ ...SUPPORT_TRACK_DEFAULTS }),
    },
    language_switcher: {
      type: "language_switcher",
      label: "Language switcher",
      category: "Languages",
      description: "Lets visitors change the website's language, wherever you place it. Shows only when the website has extra languages.",
      createData: () => ({ ...LANGUAGE_SWITCHER_DEFAULTS }),
    },
    booking: {
      type: "booking",
      label: "Booking calendar",
      category: "Appointments",
      description: "Your open appointment times for every visitor. They sign in only when they book, then come straight back to confirm.",
      createData: () => ({ ...BOOKING_DEFAULTS }),
    },
    rooms: {
      type: "rooms",
      label: "Room booking",
      category: "Rooms",
      description: "Guests pick dates, see free rooms and prices, enter their details and pay. Rooms come from your Rooms page.",
      createData: () => ({ ...ROOMS_DEFAULTS }),
    },
    room_search: {
      type: "room_search",
      label: "Room search bar",
      category: "Rooms",
      description: "Dates and guests that open your Room booking page with them filled in, e.g. on the home page.",
      createData: () => ({ ...ROOM_SEARCH_DEFAULTS }),
    },
    showcase: {
      type: "showcase",
      label: "Product showcase",
      category: "Showcase",
      description: "Your products or categories with photos, in several designs. For display only: no cart or checkout.",
      createData: createShowcaseData,
    },
  };

/** Shared defaults of every account template; only the layout differs between presets. */
export function accountData(variant: AccountData["variant"], overrides: Partial<AccountData> = {}): AccountData {
  return {
    variant,
    preview: "member",
    heading: "My account",
    subheading: "Your orders, cart and profile in one place.",
    showOrders: true,
    showCart: true,
    showProfile: true,
    showAddresses: true,
    showPassword: true,
    ordersLabel: "Orders",
    cartLabel: "Cart",
    profileLabel: "Profile",
    addressesLabel: "Addresses",
    passwordLabel: "Password",
    logoutLabel: "Log out",
    saveLabel: "Save changes",
    emptyOrdersText: "You haven't placed any orders yet.",
    emptyCartText: "Your cart is empty.",
    loginHref: "/login",
    logoutRedirectHref: "/login",
    shopHref: "/shop",
    redirectWhenLoggedOut: false,
    guestHeading: "Sign in to see your account",
    guestText: "Your orders, cart and profile details are only shown to signed-in customers.",
    guestButtonLabel: "Log in",
    successPopupVariant: "celebration",
    successHeading: "Order confirmed",
    successText: "Thanks for your purchase. We'll update you as it moves along.",
    successButtonLabel: "View order",
    orderDetailVariant: "timeline",
    ...overrides,
  };
}

const ACCOUNT_PRESETS: Array<{ key: string; variant: AccountData["variant"]; label: string; description: string; overrides?: Partial<AccountData> }> = [
  {
    key: "account-sidebar-tabs",
    variant: "sidebar-tabs",
    label: "Account · Sidebar tabs",
    description: "Profile card with a vertical menu on the left; orders, cart and settings open on the right.",
    overrides: { successPopupVariant: "celebration", orderDetailVariant: "timeline" },
  },
  {
    key: "account-top-tabs",
    variant: "top-tabs",
    label: "Account · Top tabs",
    description: "A compact header with pill tabs above one content panel. Good for narrow pages.",
    overrides: { successPopupVariant: "simple", orderDetailVariant: "steps" },
  },
  {
    key: "account-overview-cards",
    variant: "overview-cards",
    label: "Account · Overview dashboard",
    description: "Quick stats (orders, cart, member since) and every panel as a card on one screen.",
    overrides: {
      subheading: "Everything about your orders and details, at a glance.",
      successPopupVariant: "receipt",
      orderDetailVariant: "compact",
    },
  },
  {
    key: "account-minimal-list",
    variant: "minimal-list",
    label: "Account · Minimal list",
    description: "One editorial column with stacked sections and hairline dividers. No cards, no tabs.",
    overrides: { heading: "Account", subheading: "", successPopupVariant: "simple", orderDetailVariant: "timeline" },
  },
  {
    key: "account-dark-panel",
    variant: "dark-panel",
    label: "Account · Dark panel",
    description: "A dark glass dashboard with an accent glow, side menu and tabbed panels.",
  },
];

export const SECTION_TYPES = Object.keys(SECTION_DEFINITIONS) as SectionType[];

export const DEFAULT_SECTION_SETTINGS: SectionSettings = {
  background: "default",
  hideOnMobile: false,
};

export function createSection<T extends SectionType>(
  type: T,
  overrides: {
    data?: Partial<SectionDataMap[T]>;
    settings?: Partial<SectionSettings>;
  } = {},
): SectionOf<T> {
  return {
    id: crypto.randomUUID(),
    type,
    hidden: false,
    settings: { ...DEFAULT_SECTION_SETTINGS, ...overrides.settings },
    data: { ...SECTION_DEFINITIONS[type].createData(), ...overrides.data },
  } as SectionOf<T>;
}

/** A ready-made design in the component library: a section type plus starting layout and content. */
export type SectionPreset = {
  key: string;
  type: SectionType;
  label: string;
  category: SectionCategory;
  description: string;
  create: () => Section;
};

export const SECTION_PRESETS: SectionPreset[] = [
  {
    key: "header-classical",
    type: "header",
    label: "Classical header",
    category: "Header",
    description: "Logo left, centered nav with dropdowns, dual action buttons.",
    create: () =>
      createSection("header", {
        data: {
          design: "classical",
          siteName: "Modulus",
          menu: [
            {
              label: "Solutions",
              href: "/solutions",
              children: [
                {
                  label: "Analytics",
                  href: "/analytics",
                  description: "Real-time metrics & reporting",
                },
                {
                  label: "Engagement",
                  href: "/engagement",
                  description: "Automated customer workflows",
                },
              ],
            },
            { label: "About us", href: "/about" },
            { label: "Pricing", href: "/pricing" },
            { label: "Resources", href: "/resources" },
          ],
          secondaryCta: { label: "Log in", href: "/login" },
          cta: { label: "Sign up", href: "/signup" },
          sticky: true,
        },
      }),
  },
  {
    key: "header-minimalist",
    type: "header",
    label: "Minimalist header",
    category: "Header",
    description: "Nav on left, centered logo, sign in and CTA on right.",
    create: () =>
      createSection("header", {
        data: {
          design: "minimalist",
          siteName: "Modulus",
          menu: [
            { label: "Solutions", href: "/solutions" },
            { label: "About us", href: "/about" },
            { label: "Pricing", href: "/pricing" },
          ],
          secondaryCta: { label: "Sign in", href: "/login" },
          cta: { label: "Try for free", href: "/signup" },
          sticky: true,
        },
      }),
  },
  {
    key: "header-comprehensive",
    type: "header",
    label: "Comprehensive header",
    category: "Header",
    description: "Mega dropdowns, search trigger, sales & booking CTAs.",
    create: () =>
      createSection("header", {
        data: {
          design: "comprehensive",
          siteName: "Modulus",
          menu: [
            {
              label: "Product",
              href: "/product",
              children: [
                {
                  label: "Core Engine",
                  href: "/core",
                  description: "Fast scalable foundation",
                },
                {
                  label: "Integrations",
                  href: "/integrations",
                  description: "Connect 100+ tools",
                },
              ],
            },
            {
              label: "Solutions",
              href: "/solutions",
              children: [
                {
                  label: "For Startups",
                  href: "/startups",
                  description: "Build & launch fast",
                },
                {
                  label: "For Enterprise",
                  href: "/enterprise",
                  description: "Custom compliance & security",
                },
              ],
            },
            { label: "Company", href: "/company" },
            { label: "Customers", href: "/customers" },
            { label: "App", href: "/app" },
          ],
          showSearch: true,
          secondaryCta: { label: "Contact Sales", href: "/contact" },
          cta: { label: "Book a demo", href: "/demo" },
          sticky: true,
        },
      }),
  },
  {
    key: "header-floating",
    type: "header",
    label: "Floating pill header",
    category: "Header",
    description:
      "Modern blurred floating island navbar with rounded pill styling.",
    create: () =>
      createSection("header", {
        data: {
          design: "floating",
          siteName: "Modulus",
          menu: [
            { label: "Courses", href: "/courses" },
            { label: "Platform", href: "/platform" },
            { label: "Lectors", href: "/lectors" },
            { label: "Community", href: "/community" },
          ],
          secondaryCta: { label: "Sign in", href: "/login" },
          cta: { label: "Start Learning", href: "/signup" },
          position: "floating",
          sticky: true,
        },
      }),
  },
  {
    key: "header-transparent",
    type: "header",
    label: "Transparent overlay",
    category: "Header",
    description: "Transparent overlay header floating over hero sections.",
    create: () =>
      createSection("header", {
        data: {
          design: "transparent",
          siteName: "Modulus",
          overlay: true,
          menu: [
            { label: "Features", href: "/features" },
            { label: "Pricing", href: "/pricing" },
            { label: "About", href: "/about" },
          ],
          cta: { label: "Get started", href: "/signup" },
          sticky: false,
        },
      }),
  },
  {
    key: "header-logo-left",
    type: "header",
    label: "Header · logo left",
    category: "Header",
    description: "Brand on left, navigation links and button on right.",
    create: () => createSection("header"),
  },
  {
    key: "header-centered",
    type: "header",
    label: "Header · centered",
    category: "Header",
    description: "Centered logo and navigation links.",
    create: () => createSection("header", { data: { design: "centered" } }),
  },
  {
    key: "header-glass-dock",
    type: "header",
    label: "Glass dock header",
    category: "Header",
    description:
      "Floating segmented liquid glass island dock with active beacon and command hint.",
    create: () =>
      createSection("header", {
        data: {
          design: "glass-dock",
          siteName: "Modulus",
          badge: "v2.6",
          statusText: "All systems online",
          statusColor: "green",
          menu: [
            { label: "Overview", href: "#overview" },
            { label: "Features", href: "#features" },
            { label: "Pricing", href: "#pricing" },
            { label: "Changelog", href: "#changelog" },
          ],
          cta: { label: "Get Started", href: "/signup" },
          position: "floating",
          sticky: true,
        },
      }),
  },
  {
    key: "header-split-stacked",
    type: "header",
    label: "Split stacked header",
    category: "Header",
    description:
      "2-tier enterprise double-decker with top utility status strip + primary navigation bar.",
    create: () =>
      createSection("header", {
        data: {
          design: "split-stacked",
          siteName: "Enterprise Cloud",
          tagline: "Global Cloud Infrastructure & Edge Network",
          statusText: "System operational (99.99%)",
          statusColor: "green",
          utilityLinks: [
            { label: "Global Status", href: "/status" },
            { label: "Documentation", href: "/docs" },
            { label: "Support", href: "/support" },
          ],
          menu: [
            {
              label: "Platform",
              href: "/platform",
              children: [
                {
                  label: "Compute Engine",
                  href: "/compute",
                  description: "Scalable virtual instances",
                },
                {
                  label: "Edge Functions",
                  href: "/edge",
                  description: "Sub-millisecond serverless",
                },
              ],
            },
            { label: "Solutions", href: "/solutions" },
            { label: "Enterprise", href: "/enterprise" },
            { label: "Pricing", href: "/pricing" },
          ],
          secondaryCta: { label: "Contact Sales", href: "/contact" },
          cta: { label: "Start Free Trial", href: "/signup" },
          sticky: true,
        },
      }),
  },
  {
    key: "header-mega-menu-grid",
    type: "header",
    label: "Mega menu grid header",
    category: "Header",
    description:
      "Architectural bento mega-dropdown header with multi-column links and featured release card.",
    create: () =>
      createSection("header", {
        data: {
          design: "mega-menu-grid",
          siteName: "Stripe Scale",
          menu: [
            {
              label: "Products",
              href: "/products",
              children: [
                {
                  label: "Payments",
                  href: "/payments",
                  description: "Accept global online transactions",
                },
                {
                  label: "Billing",
                  href: "/billing",
                  description: "Flexible subscriptions & recurring invoices",
                },
                {
                  label: "Connect",
                  href: "/connect",
                  description: "Multi-party platforms & marketplaces",
                },
                {
                  label: "Radar",
                  href: "/radar",
                  description: "AI-driven fraud detection & security",
                },
              ],
            },
            {
              label: "Developers",
              href: "/developers",
              children: [
                {
                  label: "API Reference",
                  href: "/api",
                  description: "Complete REST and GraphQL endpoints",
                },
                {
                  label: "SDKs & Libraries",
                  href: "/sdks",
                  description: "Client libraries for 12 languages",
                },
                {
                  label: "Webhooks",
                  href: "/webhooks",
                  description: "Real-time event streaming",
                },
              ],
            },
            { label: "Customers", href: "/customers" },
            { label: "Pricing", href: "/pricing" },
          ],
          secondaryCta: { label: "Sign in", href: "/login" },
          cta: { label: "Create Account", href: "/signup" },
          sticky: true,
        },
      }),
  },
  {
    key: "header-side-drawer",
    type: "header",
    label: "Side drawer curtain header",
    category: "Header",
    description:
      "Minimalist luxury bar with slide-over off-canvas navigation curtain.",
    create: () =>
      createSection("header", {
        data: {
          design: "side-drawer",
          siteName: "Atelier Studio",
          tagline: "Architecture & Spatial Design",
          menu: [
            {
              label: "Selected Works",
              href: "/works",
              description: "2022 — 2026 Portfolio",
            },
            {
              label: "Design Philosophy",
              href: "/philosophy",
              description: "Manifesto & Practices",
            },
            {
              label: "Publications",
              href: "/publications",
              description: "Monographs & Press",
            },
            {
              label: "The Studio",
              href: "/studio",
              description: "Team & Locations",
            },
            {
              label: "Contact Inquiries",
              href: "/contact",
              description: "Commissions & Press",
            },
          ],
          cta: { label: "Book Commission", href: "/contact" },
          sticky: true,
        },
      }),
  },
  {
    key: "header-headline-ticker",
    type: "header",
    label: "Headline ticker header",
    category: "Header",
    description:
      "Live broadcast ticker announcement marquee integrated with glass header.",
    create: () =>
      createSection("header", {
        data: {
          design: "headline-ticker",
          siteName: "NewsPulse Live",
          announcement:
            "🚀 Spring 2026 Release is live • Early access unlocked • Join 100,000+ creators building on Modulus",
          announcementLink: { label: "Learn more", href: "/changelog" },
          statusText: "LIVE 24/7",
          statusColor: "red",
          menu: [
            { label: "Stories", href: "/stories" },
            { label: "Broadcasts", href: "/broadcasts" },
            { label: "Podcasts", href: "/podcasts" },
            { label: "Markets", href: "/markets" },
          ],
          secondaryCta: { label: "Sign in", href: "/login" },
          cta: { label: "Subscribe $5/mo", href: "/subscribe" },
          sticky: true,
        },
      }),
  },
  {
    key: "footer-mega",
    type: "footer",
    label: "Footer · mega store",
    category: "Footer",
    description:
      "E-commerce footer with social icons, category columns, contact info, and payment badges.",
    create: () =>
      createSection("footer", {
        data: {
          design: "mega",
          siteName: "YOURSTORE",
          tagline: "Online Store",
          description:
            "Quality goods delivered worldwide. Dedicated customer support 24/7.",
          columns: [
            {
              title: "Navigation",
              links: [
                { label: "Home", href: "/" },
                { label: "About us", href: "/about" },
                { label: "Services", href: "/services" },
                { label: "Contact", href: "/contact" },
              ],
            },
            {
              title: "Company",
              links: [
                { label: "About our brand", href: "/about" },
                { label: "Featured services", href: "/services" },
                { label: "Book appointment", href: "/contact" },
              ],
            },
            {
              title: "Help & Support",
              links: [
                { label: "Contact support", href: "/contact" },
                { label: "Our locations", href: "/contact" },
              ],
            },
          ],
          menu: [
            { label: "Home", href: "/" },
            { label: "About", href: "/about" },
            { label: "Services", href: "/services" },
            { label: "Contact", href: "/contact" },
          ],
          contact: {
            title: "Contact Us",
            address: "42 Avenue Des Champs-Elysées, 75008 Paris, France",
            phone: "0123-456-789",
            email: "sales@yourcompany.com",
          },
          social: [
            { label: "Facebook", href: "https://facebook.com" },
            { label: "Twitter", href: "https://twitter.com" },
            { label: "Instagram", href: "https://instagram.com" },
            { label: "Pinterest", href: "https://pinterest.com" },
          ],
          paymentMethods: {
            enabled: true,
            methods: ["paypal", "amex", "discover", "mastercard", "visa"],
          },
          legalLinks: [
            { label: "Privacy Policy", href: "/contact" },
            { label: "Terms of Service", href: "/contact" },
          ],
          copyright: "© 2026 YourStore. All rights reserved.",
        },
      }),
  },
  {
    key: "footer-newsletter",
    type: "footer",
    label: "Footer · newsletter & links",
    category: "Footer",
    description:
      "Horizontal navigation bar, contact details, newsletter signup, and payment methods.",
    create: () =>
      createSection("footer", {
        data: {
          design: "newsletter",
          siteName: "YOURSTORE",
          tagline: "Online Store",
          menu: [
            { label: "Home", href: "/" },
            { label: "About us", href: "/about" },
            { label: "Services", href: "/services" },
            { label: "Contact", href: "/contact" },
          ],
          columns: [
            {
              title: "Navigation",
              links: [
                { label: "Home", href: "/" },
                { label: "About", href: "/about" },
                { label: "Services", href: "/services" },
                { label: "Contact", href: "/contact" },
              ],
            },
          ],
          newsletter: {
            enabled: true,
            title: "Subscribe to News",
            description: "Get updates on new releases and promotions.",
            placeholder: "Enter email address",
            buttonText: "Subscribe",
          },
          contact: {
            address: "42 Avenue Des Champs-Elysées, 75008 Paris",
            phone: "0123-456-789",
            email: "sales@yourcompany.com",
          },
          social: [
            { label: "Facebook", href: "https://facebook.com" },
            { label: "Twitter", href: "https://twitter.com" },
            { label: "Instagram", href: "https://instagram.com" },
            { label: "Pinterest", href: "https://pinterest.com" },
          ],
          paymentMethods: {
            enabled: true,
            methods: ["paypal", "amex", "discover", "mastercard", "visa"],
          },
          legalLinks: [
            { label: "Privacy Policy", href: "/contact" },
            { label: "Terms of Service", href: "/contact" },
          ],
          copyright: "© 2026 YourStore. All rights reserved.",
        },
      }),
  },
  {
    key: "footer-split",
    type: "footer",
    label: "Footer · split navigation",
    category: "Footer",
    description:
      "Brand & social on left, horizontal links in middle, contact & payment badges on right.",
    create: () =>
      createSection("footer", {
        data: {
          design: "split",
          siteName: "YOURSTORE",
          tagline: "Online Store",
          menu: [
            { label: "Home", href: "/" },
            { label: "About us", href: "/about" },
            { label: "Services", href: "/services" },
            { label: "Contact", href: "/contact" },
          ],
          columns: [
            {
              title: "Navigation",
              links: [
                { label: "Home", href: "/" },
                { label: "About us", href: "/about" },
                { label: "Services", href: "/services" },
                { label: "Contact", href: "/contact" },
              ],
            },
          ],
          contact: {
            address: "42 Avenue Des Champs-Elysées, Paris",
            phone: "0123-456-789",
          },
          social: [
            { label: "Facebook", href: "https://facebook.com" },
            { label: "Twitter", href: "https://twitter.com" },
            { label: "Instagram", href: "https://instagram.com" },
            { label: "Pinterest", href: "https://pinterest.com" },
          ],
          paymentMethods: {
            enabled: true,
            methods: ["paypal", "amex", "discover", "mastercard", "visa"],
          },
          legalLinks: [
            { label: "Privacy Policy", href: "/contact" },
            { label: "Terms of Service", href: "/contact" },
          ],
          copyright: "Design by Web builder · All Right Reserved",
        },
      }),
  },
  {
    key: "footer-inline",
    type: "footer",
    label: "Footer · inline logo & links",
    category: "Footer",
    description:
      "Minimal single-tier bar with logo, horizontal navigation links, and circular social icons.",
    create: () =>
      createSection("footer", {
        data: {
          design: "inline",
          siteName: "YOURSTORE",
          menu: [
            { label: "Home", href: "/" },
            { label: "About us", href: "/about" },
            { label: "Services", href: "/services" },
            { label: "Contact", href: "/contact" },
          ],
          social: [
            { label: "Facebook", href: "https://facebook.com" },
            { label: "Twitter", href: "https://twitter.com" },
            { label: "Instagram", href: "https://instagram.com" },
            { label: "Pinterest", href: "https://pinterest.com" },
          ],
          legalLinks: [
            { label: "Privacy Policy", href: "/contact" },
            { label: "Terms of Service", href: "/contact" },
          ],
          copyright: "© 2026 YourStore. All rights reserved.",
        },
      }),
  },
  {
    key: "footer-centered",
    type: "footer",
    label: "Footer · centered brand",
    category: "Footer",
    description:
      "Centered brand logo, navigation links, social button row, and contact/copyright info.",
    create: () =>
      createSection("footer", {
        data: {
          design: "centered",
          siteName: "YOURSTORE",
          tagline: "Online Store",
          menu: [
            { label: "Home", href: "/" },
            { label: "About us", href: "/about" },
            { label: "Services", href: "/services" },
            { label: "Contact", href: "/contact" },
          ],
          social: [
            { label: "Facebook", href: "https://facebook.com" },
            { label: "Twitter", href: "https://twitter.com" },
            { label: "Instagram", href: "https://instagram.com" },
            { label: "Pinterest", href: "https://pinterest.com" },
          ],
          contact: {
            address: "42 Avenue Des Champs-Elysées, 75008 Paris, France",
            phone: "0123-456-789",
            email: "sales@yourcompany.com",
          },
          legalLinks: [
            { label: "Privacy Policy", href: "/contact" },
            { label: "Terms of Service", href: "/contact" },
          ],
          copyright: "© 2026 YourStore. All rights reserved.",
        },
      }),
  },
  {
    key: "footer-cta-banner",
    type: "footer",
    label: "Footer · CTA banner",
    category: "Footer",
    description:
      "Prominent call-to-action banner atop link columns, social links, and copyright.",
    create: () =>
      createSection("footer", {
        data: {
          design: "cta-banner",
          siteName: "Acme Inc.",
          ctaBanner: {
            enabled: true,
            heading: "Ready to grow your online store?",
            subheading:
              "Join over 10,000+ happy merchants and launch in minutes.",
            primaryCta: { label: "Contact us", href: "/contact" },
            secondaryCta: { label: "Learn more", href: "/about" },
          },
          columns: [
            {
              title: "Explore",
              links: [
                { label: "Home", href: "/" },
                { label: "About us", href: "/about" },
                { label: "Services", href: "/services" },
                { label: "Contact", href: "/contact" },
              ],
            },
            {
              title: "Company",
              links: [
                { label: "About our team", href: "/about" },
                { label: "Our offerings", href: "/services" },
                { label: "Get in touch", href: "/contact" },
              ],
            },
          ],
          menu: [
            { label: "Home", href: "/" },
            { label: "About", href: "/about" },
            { label: "Services", href: "/services" },
            { label: "Contact", href: "/contact" },
          ],
          social: [
            { label: "Twitter", href: "https://twitter.com" },
            { label: "GitHub", href: "https://github.com" },
            { label: "LinkedIn", href: "https://linkedin.com" },
          ],
          legalLinks: [
            { label: "Privacy Policy", href: "/contact" },
            { label: "Terms of Service", href: "/contact" },
          ],
          copyright: "© 2026 Acme Inc. All rights reserved.",
        },
      }),
  },
  {
    key: "footer-columns",
    type: "footer",
    label: "Footer · multi-column",
    category: "Footer",
    description:
      "Brand summary, organized link columns, contact info, and social links.",
    create: () => createSection("footer"),
  },
  {
    key: "footer-simple",
    type: "footer",
    label: "Footer · simple",
    category: "Footer",
    description: "Minimal single-line footer with copyright and social links.",
    create: () => createSection("footer", { data: { design: "simple" } }),
  },
  {
    key: "hero-centered",
    type: "hero",
    label: "Hero · centered",
    category: "Hero",
    description: "Centered headline with badge and dual action buttons.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "centered",
          eyebrow: "Next-Gen Platform",
          badgeIcon: "✨",
          heading: "Build and scale your next big idea faster",
          highlightText: "faster",
          subheading:
            "Everything you need to launch a modern, high-converting digital experience in minutes.",
          primaryCta: { label: "Get started free", href: "/signup" },
          secondaryCta: { label: "Book a demo", href: "/demo" },
        },
      }),
  },
  {
    key: "hero-registration-form",
    type: "hero",
    label: "Hero · Registration form",
    category: "Hero",
    description:
      "Event or session sign-up hero: headline, key-fact tiles and checklist beside a registration form card that emails you every entry.",
    create: () =>
      createSection("hero", {
        settings: {
          font: "inter",
          customColors: {
            background: "#10233A",
            text: "#FFFFFF",
            muted: "#C9D4E0",
            border: "#2F4054",
            primary: "#0E7C7B",
            gradientFrom: "#7FD8D0",
            gradientTo: "#7FD8D0",
          },
        },
        data: {
          variant: "registration-form",
          primaryCta: undefined,
          secondaryCta: undefined,
          kicker: "ByteZora IT Consulting & Technologies LLP presents",
          eyebrow: "Free session | College collaborations",
          heading: "Your next step. Explore a career in ERP.",
          highlightText: "Explore a career in ERP.",
          subheading:
            "A free career guidance session for college students and graduates. Discover enterprise software and explore functional and technical learning paths in JD Edwards EnterpriseOne.",
          heroFacts: [
            { label: "Fee", value: "Free", highlight: true },
            { label: "Date", value: "[Session date]" },
            { label: "Mode", value: "[Online / On campus]" },
          ],
          checklist: [
            "5 JD Edwards specialisations explained",
            "Functional and technical career paths",
            "Guidance on learning and career preparation",
          ],
          registrationForm: {
            heading: "Register for the session",
            subheading: "Takes under 2 minutes · Free",
            submitLabel: "Submit application",
            note: "Seats are limited. We'll confirm your place by phone or email.",
            fields: [
              { id: "name", type: "text", label: "Full name", placeholder: "Enter your full name", required: true, width: "full" },
              { id: "email", type: "email", label: "Email", placeholder: "you@example.com", required: true, width: "half" },
              { id: "phone", type: "tel", label: "Mobile number", placeholder: "+91 98xxxxxxxx", required: true, width: "half" },
              { id: "college", type: "text", label: "College / University", placeholder: "Your college name", required: true, width: "half" },
              { id: "city", type: "text", label: "City", placeholder: "e.g. Kochi", width: "half" },
              {
                id: "course",
                type: "radio",
                label: "Course",
                required: true,
                width: "full",
                options: ["B.Com", "M.Com", "MBA", "BCA", "MCA", "B.Tech", "Other"],
              },
              {
                id: "status",
                type: "radio",
                label: "Current status",
                required: true,
                width: "full",
                options: ["Final-year student", "Recent graduate", "Other"],
              },
              {
                id: "specialisations",
                type: "checkboxes",
                label: "Specialisations you're interested in (choose any)",
                width: "full",
                options: [
                  "Sales & Distribution",
                  "Finance",
                  "Manufacturing",
                  "Technical / Developer",
                  "CNC / Administration",
                  "Not sure yet",
                ],
              },
              {
                id: "consent",
                type: "checkboxes",
                label: "Consent",
                required: true,
                width: "full",
                options: ["I agree ByteZora may contact me by phone, WhatsApp or email about this session."],
              },
            ],
          },
        },
      }),
  },
  {
    key: "hero-vintage-editorial",
    type: "hero",
    label: "Hero · Vintage editorial stories",
    category: "Hero",
    description:
      "Vintage editorial hero with headline, italic rust accent, newspaper issue strip and polaroid photo stack.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "vintage-editorial",
          heading: "Old soul, *new* stories.",
          highlightText: "new",
          subheading:
            "Vintage Reels Entertainment crafts high-quality entertainment videos that blend vintage charm with modern aesthetics.",
          primaryCta: { label: "Start a project", href: "/contact" },
          secondaryCta: { label: "Watch showreel", href: "/work" },
          topStrip: {
            left: "VOL. 01 — THE EDITORIAL ISSUE",
            center: "VINTAGE FILMS & ADS COMPANY",
            right: "MUSIC • FILMS • EVENTS • FILM",
          },
          image: {
            url: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1200&q=80",
            alt: "Photographer with vintage camera",
          },
          secondaryImage: {
            url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1200&q=80",
            alt: "Golden Hour Espresso Bar",
          },
        },
      }),
  },
  {
    key: "hero-vintage-sunburst",
    type: "hero",
    label: "Hero · Vintage sunburst nostalgia",
    category: "Hero",
    description:
      "Golden sunburst ray hero banner with circular vintage portrait cutout and retro bold typography.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "vintage-sunburst",
          eyebrow: "ABOUT US",
          heading: "Lights!\nCamera!",
          sunburstTitleWhite: "Nostalgia!",
          subheading:
            "We are Vintage Reels Entertainment, a creative production company that makes modern films with a vintage heart.",
          primaryCta: { label: "See our reels", href: "/work" },
          circularPortrait: {
            url: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1200&q=80",
            alt: "Photographer portrait",
          },
        },
      }),
  },
  {
    key: "services-editorial-specs",
    type: "services",
    label: "Services · Vintage editorial specs list",
    category: "Services",
    description:
      "Numbered editorial specs list with hairline rules, large serif titles and authentic chromatic misprint effect.",
    create: () =>
      createSection("services", {
        data: {
          variant: "editorial-specs",
          eyebrow: "THE SPECS — WHAT WE MAKE",
          heading: "The Specs",
          columns: 1,
          mobileColumns: 1,
          bottomCta: undefined,
          items: [
            {
              title: "Music videos",
              description: "A hit, lit world for every track",
            },
            {
              title: "Brand films & ads",
              description: "Commercials with a cinema spirit and pulse",
              stampHighlight: true,
            },
            {
              title: "Weddings & events",
              description: "Celebrations filmed like cinema",
            },
            {
              title: "Short films",
              description: "Stories to scream, feel & relate",
            },
            {
              title: "Documentaries",
              description: "Real stories, told with warmth",
            },
            {
              title: "Post-production",
              description: "Edit, colour grade, sound and film looks",
            },
          ],
        },
      }),
  },
  {
    key: "services-cinema-specs-grid",
    type: "services",
    label: "Services · Cinema specs grid (What We Shoot)",
    category: "Services",
    description:
      "High-contrast 3-column dark cinema specifications grid with red index badges and condensed typography.",
    create: () =>
      createSection("services", {
        settings: { background: "dark" },
        data: {
          variant: "editorial-specs",
          eyebrow: undefined,
          heading: "WHAT WE SHOOT",
          columns: 3,
          mobileColumns: 1,
          bottomCta: undefined,
          items: [
            {
              title: "MUSIC VIDEOS",
              description: "Concept, performance and story for artists and labels.",
            },
            {
              title: "BRAND FILMS",
              description: "Commercials and brand stories with a classic feel.",
            },
            {
              title: "WEDDINGS & EVENTS",
              description: "Celebrations and launches, filmed like cinema.",
            },
            {
              title: "SHORT FILMS",
              description: "Script to screen for festivals and online release.",
            },
            {
              title: "DOCUMENTARIES",
              description: "Real stories, told with warmth.",
            },
            {
              title: "POST-PRODUCTION",
              description: "Editing, colour grading, sound and film looks.",
            },
          ],
        },
      }),
  },
  {
    key: "features-editorial-process",
    type: "features",
    label: "Features · Editorial process steps",
    category: "Features",
    description:
      "Roman numeral step timeline with top divider rule and editorial typography.",
    create: () =>
      createSection("features", {
        data: {
          variant: "editorial-process",
          eyebrow: "HOW WE WORK",
          heading: "From first idea to *final cut*",
          columns: 4,
          mobileColumns: 1,
          items: [
            {
              badge: "i.",
              title: "Discover",
              description: "We learn your story, audience, goals and budget.",
            },
            {
              badge: "ii.",
              title: "Pre-production",
              description:
                "Concept, script, mood board, locations and schedule.",
            },
            {
              badge: "iii.",
              title: "Production",
              description:
                "Our crew films with cinema cameras, light and sound.",
            },
            {
              badge: "iv.",
              title: "Post & delivery",
              description:
                "Edit, colour, sound and files for every platform.",
            },
          ],
        },
      }),
  },
  {
    key: "features-colored-pillars",
    type: "features",
    label: "Features · Mission, vision & values colored pillars",
    category: "Features",
    description:
      "Tri-colored rounded cards with tag badges, bold serif titles, and mission copy.",
    create: () =>
      createSection("features", {
        data: {
          variant: "colored-pillars",
          heading: "What drives us",
          columns: 3,
          mobileColumns: 1,
          items: [
            {
              badge: "MISSION",
              title: "Bring stories to life",
              description:
                "Craft entertainment videos that blend vintage charm with modern aesthetics, so every story is captivating to watch.",
            },
            {
              badge: "VISION",
              title: "Timeless for years",
              description:
                "Be the studio artists, brands and families choose for films that still feel right years from now.",
            },
            {
              badge: "VALUES",
              title: "Craft, care, character",
              description:
                "Quality in every frame, friendly communication and bold, original ideas.",
            },
          ],
        },
      }),
  },
  {
    key: "cta-vintage-story",
    type: "cta",
    label: "CTA · Vintage editorial story",
    category: "CTA",
    description:
      "Centered dark background with italic accent and white pill button.",
    create: () =>
      createSection("cta", {
        data: {
          variant: "vintage-story",
          heading: "Have a story *to tell?*",
          button: { label: "Start a project", href: "/contact" },
        },
      }),
  },
  {
    key: "cta-vintage-banner",
    type: "cta",
    label: "CTA · Vintage terracotta banner",
    category: "CTA",
    description:
      "Terracotta rounded card with white bold serif and dark call button.",
    create: () =>
      createSection("cta", {
        data: {
          variant: "vintage-banner",
          heading: "Let's make something timeless",
          button: { label: "Book a free call", href: "/contact" },
        },
      }),
  },
  {
    key: "hero-curved-carousel",
    type: "hero",
    label: "Hero · 3D video reel carousel",
    category: "Hero",
    description:
      "Curved 3D arc video reel banner with smooth continuous loop scrolling, doodles and CTA.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "curved-carousel",
          eyebrow: "Join over 100,000 happy creators",
          badgeIcon: "✨",
          heading: "Engage Audiences with Stunning Videos",
          highlightText: "Stunning Videos",
          subheading:
            "Boost Your Brand with High-Impact Short Videos from our expert content creators. Our team is ready to propel your business forward",
          primaryCta: { label: "Get Started", href: "/signup" },
          carouselDirection: "left-to-right",
          carouselSpeed: 45,
          curveIntensity: "medium",
          carouselSlides: [
            {
              title: "Cliffside Explorer",
              subtitle: "@marco_travels",
              badge: "Travel",
              image: {
                url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&h=1050&q=85",
                alt: "Cliffside Explorer",
              },
            },
            {
              title: "Aesthetic Wellness",
              subtitle: "@glow_studios",
              badge: "Beauty",
              image: {
                url: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=700&h=1050&q=85",
                alt: "Aesthetic Wellness",
              },
            },
            {
              title: "Vibrant Harvest",
              subtitle: "@citrus_kitchen",
              badge: "Food & Drink",
              image: {
                url: "https://images.unsplash.com/photo-1519996529931-28324d5a630e?auto=format&fit=crop&w=700&h=1050&q=85",
                alt: "Vibrant Harvest",
              },
            },
            {
              title: "Morning Routine",
              subtitle: "@nourish_daily",
              badge: "Lifestyle",
              image: {
                url: "https://images.unsplash.com/photo-1511690656952-34342bb7c2f2?auto=format&fit=crop&w=700&h=1050&q=85",
                alt: "Morning Routine",
              },
            },
            {
              title: "Night Highway",
              subtitle: "@riders_journal",
              badge: "Automotive",
              image: {
                url: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=700&h=1050&q=85",
                alt: "Night Highway",
              },
            },
            {
              title: "Artisan Refresh",
              subtitle: "@fresh_press",
              badge: "Culinary",
              image: {
                url: "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=700&h=1050&q=85",
                alt: "Artisan Refresh",
              },
            },
            {
              title: "Golden Hour Studio",
              subtitle: "@sarah_creates",
              badge: "Creator",
              image: {
                url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&h=1050&q=85",
                alt: "Golden Hour Studio",
              },
            },
            {
              title: "Urban Motion",
              subtitle: "@tokyo_street",
              badge: "Fashion",
              image: {
                url: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=700&h=1050&q=85",
                alt: "Urban Motion",
              },
            },
          ],
        },
      }),
  },
  {
    key: "hero-campaign-banner",
    type: "hero",
    label: "Hero · Interactive Video Banner",
    category: "Hero",
    description:
      "Interactive hero banner with full-bleed looping video background, adjustable bottom shape divider, and floating stat cards.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "campaign-banner",
          contentAlign: "left",
          heading: "Empower Your Next Breakthrough 2026",
          subheading:
            "Join over 25,000 innovators, creators, and teams scaling high-impact digital experiences worldwide.",
          primaryCta: { label: "Get Started Free →", href: "#start" },
          secondaryCta: { label: "Explore Platform", href: "#explore" },
          minHeight: "screen",
          backgroundVideoUrl: "/bannervid.mp4",
          backgroundImage: {
            url: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1600&q=80",
            alt: "Cinematic modern landscape backdrop",
          },
          bgOverlayType: "dark",
          overlayOpacity: 25,
          bottomShape: "curve",
          bannerBottomShape: "curved",
          bannerCurveDepth: 80,
          bottomDividerColor: "var(--wb-bg, #ffffff)",
          campaignStats: [
            { label: "Active Members", value: "12,450", icon: "users" },
            { label: "Milestones Hit", value: "320+", icon: "pin" },
          ],
          campaignProgress: {
            currency: "$",
            raisedAmount: "285,000",
            targetAmount: "300,000",
            raisedLabel: "funded",
            targetLabel: "of $300,000 milestone",
            percentage: 95,
            donateButton: { label: "Explore Platform", href: "#explore" },
            registerButton: { label: "Get Started Free →", href: "#start" },
          },
        },
      }),
  },
  {
    key: "hero-split",
    type: "hero",
    label: "Hero · split screen",
    category: "Hero",
    description:
      "Side-by-side headline, CTAs, and visual mockup with left/right toggle.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "split",
          imagePosition: "right",
          eyebrow: "Product Showcase",
          badgeIcon: "⚡",
          heading: "The smarter way to build websites",
          highlightText: "smarter way",
          subheading:
            "Design, iterate, and publish pixel-perfect web pages with full creative control.",
          primaryCta: { label: "Start free trial", href: "/signup" },
          tertiaryCta: { label: "Watch 2-min demo", href: "#demo" },
          imageStyle: "mockup",
        },
      }),
  },
  {
    key: "hero-platform-showcase",
    type: "hero",
    label: "Hero · platform showcase",
    category: "Hero",
    description:
      "Split screen hero with glowing platform dashboard visual and dual action buttons.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "split",
          eyebrow: "Growth Platform",
          badgeIcon: "🚀",
          heading: "Turn visitors into lifelong customers",
          highlightText: "lifelong customers",
          subheading:
            "Automate marketing, streamline workflows, and grow revenue effortlessly.",
          primaryCta: { label: "Get started", href: "/signup" },
          secondaryCta: { label: "View pricing", href: "/pricing" },
          image: {
            url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1000&auto=format&fit=crop&q=80",
            alt: "Platform growth metrics and analytics dashboard",
          },
          imageStyle: "glow",
        },
      }),
  },
  {
    key: "hero-gradient",
    type: "hero",
    label: "Hero · vibrant gradient",
    category: "Hero",
    description:
      "Modern radial mesh glow background with centered typography and trusted logos.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "gradient",
          eyebrow: "AI Powered Web Engine",
          badgeIcon: "🔥",
          heading: "Ship stunning digital experiences effortlessly",
          highlightText: "effortlessly",
          subheading:
            "From idea to live production site in minutes. No complex setup or maintenance required.",
          primaryCta: { label: "Launch your site", href: "/signup" },
          secondaryCta: { label: "Browse templates", href: "/templates" },
          trustedBy: {
            label: "Trusted by founders and product leaders worldwide",
            logos: [
              { label: "ACME Corp" },
              { label: "HyperScale" },
              { label: "Vortex Labs" },
              { label: "Pulse AI" },
            ],
          },
        },
      }),
  },
  {
    key: "hero-curved-bottom",
    type: "hero",
    label: "Hero · curved bottom wave",
    category: "Hero",
    description:
      "Hero with dynamic SVG wave bottom divider connecting smoothly to the next section.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "curved-bottom",
          bottomShape: "wave",
          eyebrow: "Creative Freedom",
          heading: "Design without limits or constraints",
          highlightText: "without limits",
          subheading:
            "Create gorgeous modern web pages tailored to your brand identity.",
          primaryCta: { label: "Get started today", href: "/signup" },
        },
      }),
  },
  {
    key: "hero-soft-card",
    type: "hero",
    label: "Hero · soft card container",
    category: "Hero",
    description:
      "Elevated rounded card container with glassmorphic border and soft shadow.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "soft-card",
          eyebrow: "Enterprise Ready",
          heading: "The all-in-one workspace for modern digital teams",
          highlightText: "all-in-one",
          subheading:
            "Collaborate, design, and manage your online presence seamlessly in one unified hub.",
          primaryCta: { label: "Start enterprise trial", href: "/signup" },
          secondaryCta: { label: "Contact sales", href: "/contact" },
          imageStyle: "mockup",
        },
      }),
  },
  {
    key: "hero-arch-collage",
    type: "hero",
    label: "Hero · arch photo collage",
    category: "Hero",
    description:
      "Editorial headline beside a tall arched photo and two stacked tiles. Suits boutiques and fashion stores.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "arch-collage",
          eyebrow: "New season collection",
          heading: "Drape Your Story in Grace",
          subheading:
            "Curated pieces chosen with love for every occasion, from everyday elegance to festive grace.",
          primaryCta: { label: "Shop the Collection", href: "/shop" },
          secondaryCta: { label: "Our Story", href: "/about" },
          buttonShape: "pill",
        },
      }),
  },
  {
    key: "header-boutique",
    type: "header",
    label: "Boutique header · shop icons",
    category: "Header",
    description: "Announcement bar, logo left, centred menu, search/account/cart icons and a pill button.",
    create: () =>
      createSection("header", {
        data: {
          design: "boutique",
          siteName: "Boutique",
          announcement: "Curated pieces for every occasion · Free shipping over ₹1,999",
          menu: [
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            { label: "Our Story", href: "/about" },
            { label: "Contact", href: "/contact" },
          ],
          cta: { label: "Shop Now", href: "/shop" },
          shopHref: "/shop",
          showSearch: true,
          showAccount: true,
          showCart: true,
          sticky: true,
          position: "sticky",
        },
      }),
  },
  {
    key: "services-collection-cards",
    type: "services",
    label: "Shop · collection cards",
    category: "Shop",
    description: "Up to five photo cards that each open a shop category, with a view-all button.",
    create: () =>
      createSection("services", {
        settings: { background: "surface" },
        data: {
          variant: "collection-cards",
          eyebrow: "Explore our collections",
          heading: "Shop by Collection",
          intro: "From everyday elegance to festive grace, find your perfect piece.",
          align: "center",
          columns: 4,
          mobileColumns: 2,
          items: [
            { title: "Sarees", description: "Silk, satin, cotton and embroidered drapes", link: { label: "Shop Now", href: "/shop" } },
            { title: "Festive", description: "Celebration classics", link: { label: "Shop Now", href: "/shop" } },
            { title: "Kurtas & Kaftans", description: "Easy, elegant everyday wear", link: { label: "Shop Now", href: "/shop" } },
            { title: "Men's Wear", description: "Traditional wear for him", link: { label: "Shop Now", href: "/shop" } },
            { title: "Kids' Wear", description: "Little ones in festive style", link: { label: "Shop Now", href: "/shop" } },
          ],
          bottomCta: { label: "View all categories", href: "/shop" },
        },
      }),
  },
  {
    key: "shop-product-featured",
    type: "products",
    label: "Product list · Featured strip",
    category: "Shop",
    description: "Homepage strip of the latest products: heading with a view-all link, four columns, no filters.",
    create: () =>
      createSection("products", {
        data: {
          design: "featured-grid",
          eyebrow: "New this season",
          title: "Latest arrivals",
          layout: "grid-4",
          limit: 8,
          badgeLabel: "NEW",
          badgeCount: 2,
          viewAllLink: { label: "View all products", href: "/shop" },
          detailBase: "/product",
          emptyMessage: "New arrivals are on their way.",
          cartLoginPromptVariant: "soft-card",
        },
      }),
  },
  {
    key: "shop-product-boutique-strip",
    type: "products",
    label: "Product list · Boutique strip",
    category: "Shop",
    description: "Featured products with one full-width pill button per card: Add to cart, or Choose options when the product has sizes or colours.",
    create: () =>
      createSection("products", {
        data: {
          design: "featured-grid",
          cardButton: "single",
          eyebrow: "New this season",
          title: "Latest arrivals",
          layout: "grid-4",
          limit: 8,
          badgeLabel: "NEW",
          badgeCount: 2,
          viewAllLink: { label: "View all products", href: "/shop" },
          detailBase: "/product",
          emptyMessage: "New arrivals are on their way.",
          cartLoginPromptVariant: "soft-card",
        },
      }),
  },
  {
    key: "cta-split-banner",
    type: "cta",
    label: "CTA · split banner",
    category: "CTA",
    description: "Rounded banner: coloured text panel with a white button beside a photo.",
    create: () =>
      createSection("cta", {
        data: {
          variant: "split-banner",
          eyebrow: "Join the experience",
          heading: "Step into a World of Elegance",
          text: "Hand-picked pieces chosen for comfort and grace.",
          button: { label: "Shop Now", href: "/shop" },
          panelColor: "#3e4a37",
        },
      }),
  },
  {
    key: "cta-inline-whatsapp",
    type: "cta",
    label: "CTA · WhatsApp bar",
    category: "CTA",
    description: "One-row card with a WhatsApp badge, a short message and a chat button.",
    create: () =>
      createSection("cta", {
        settings: { spacing: "compact" },
        data: {
          variant: "inline-bar",
          icon: "brand:whatsapp",
          heading: "Pre-book on WhatsApp",
          text: "Ask about a piece, check availability or reserve new arrivals before they're gone.",
          button: { label: "Chat on WhatsApp", href: "https://wa.me/910000000000", openInNewTab: true },
        },
      }),
  },
  {
    key: "cta-newsletter",
    type: "cta",
    label: "CTA · newsletter signup",
    category: "CTA",
    description: "Centred heading and text with a rounded email field and subscribe button.",
    create: () =>
      createSection("cta", {
        data: {
          variant: "newsletter",
          heading: "Join our email list",
          text: "Get exclusive deals and early access to new products.",
          button: { label: "Subscribe", href: "#" },
          placeholder: "Your email address",
        },
      }),
  },
  {
    key: "features-numbered-cards",
    type: "features",
    label: "Features · numbered cards",
    category: "Features",
    description: "Four clean cards with circled numbers, a heading and one line each.",
    create: () =>
      createSection("features", {
        data: {
          variant: "numbered-cards",
          heading: "Crafted with Care",
          intro: "Every piece reflects our promise of quality and grace.",
          columns: 4,
          mobileColumns: 1,
          items: [
            { title: "Made with love", description: "A dream brought to life with care." },
            { title: "Timeless elegance", description: "Grace that belongs in every wardrobe." },
            { title: "Inspired by tradition", description: "Rooted in the beauty of enduring style." },
            { title: "Crafted for you", description: "Designed to inspire elegance and confidence." },
          ],
        },
      }),
  },
  {
    key: "split-arch-story",
    type: "split",
    label: "Split · arched founder story",
    category: "Content",
    description: "Tall arched portrait beside a story, an italic signature and an outline button.",
    create: () =>
      createSection("split", {
        settings: { background: "surface" },
        data: {
          eyebrow: "Our story",
          heading: "Every dream begins with a single step.",
          body: "What started as a quiet dream became a purpose: to bring elegance, confidence and timeless style to every wardrobe.\n\nWith the support of family and friends, we took the leap.",
          bullets: [],
          imagePosition: "left",
          imageStyle: "arch",
          signature: "— The Founder",
          cta: { label: "Read Our Story", href: "/about" },
        },
      }),
  },
  {
    key: "hero-minimal-typography",
    type: "hero",
    label: "Hero · minimal bold typography",
    category: "Hero",
    description:
      "Bold oversized typography statement hero with clean dual buttons.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "minimal-typography",
          eyebrow: "Simplicity First",
          heading: "Design crafted for clarity.",
          subheading:
            "We build intuitive, high-performance web products that leave a lasting impression.",
          primaryCta: { label: "View our work", href: "/services" },
          secondaryCta: { label: "Get in touch", href: "/contact" },
        },
      }),
  },
  {
    key: "hero-asymmetric",
    type: "hero",
    label: "Hero · asymmetric layout",
    category: "Hero",
    description: "Modern offset asymmetric grid with angled visual card.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "asymmetric",
          eyebrow: "Modern Architecture",
          heading: "Reimagining the future of digital commerce",
          highlightText: "future",
          subheading:
            "Deliver lighting fast, personalized shopping experiences that scale infinitely.",
          primaryCta: { label: "Discover more", href: "/features" },
          imageStyle: "glow",
        },
      }),
  },
  {
    key: "hero-background-image",
    type: "hero",
    label: "Hero · background image overlay",
    category: "Hero",
    description:
      "Full-width background image with dark overlay and centered high-contrast text.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "background-image",
          backgroundImage: {
            url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1600&auto=format&fit=crop&q=80",
            alt: "Atmospheric team collaboration",
          },
          bgImagePosition: "cover",
          bgOverlayType: "dark",
          overlayOpacity: 70,
          overlayBlur: true,
          eyebrow: "Atmospheric Presence",
          heading: "Experience the ultimate in quality and craftsmanship",
          highlightText: "craftsmanship",
          subheading:
            "Every detail engineered with passion to elevate your brand above the rest.",
          primaryCta: { label: "Explore collection", href: "/products" },
          secondaryCta: { label: "About our story", href: "/about" },
        },
      }),
  },
  {
    key: "hero-video-bg",
    type: "hero",
    label: "Hero · video background & demo",
    category: "Hero",
    description:
      "Immersive video background with dark overlay and play video CTA.",
    create: () =>
      createSection("hero", {
        data: {
          variant: "video-bg",
          videoUrl:
            "https://media.w3.org/2010/05/bunny/trailer.mp4",
          imageStyle: "glow",
          bgOverlayType: "dark",
          overlayOpacity: 65,
          eyebrow: "Cinematic Experience",
          badgeIcon: "🎬",
          heading: "Bring your story to life with motion",
          highlightText: "to life",
          subheading:
            "Captivate your audience with high-impact visuals and rich media presentations.",
          primaryCta: { label: "Start watching", href: "#watch" },
          tertiaryCta: { label: "Play trailer", href: "#play" },
        },
      }),
  },
  {
    key: "hero-banner",
    type: "hero",
    label: "Hero · colour banner",
    category: "Hero",
    description: "Centered headline on your primary colour.",
    create: () =>
      createSection("hero", { settings: { background: "primary" } }),
  },
  {
    key: "features-pastel",
    type: "features",
    label: "Features · pastel highlights",
    category: "Features",
    description:
      "4-column minimalist features with soft pastel circular icon badges and clean bottom link.",
    create: () =>
      createSection("features", {
        data: {
          variant: "pastel-icons",
          iconStyle: "pastel-circle",
          cardStyle: "transparent",
          align: "center",
          heading: "Our Features",
          intro:
            "Unleash your creativity with a visual collaboration platform that enables effective ideation.",
          columns: 4,
          mobileColumns: 2,
          bottomCta: { label: "Learn more", href: "/features" },
          items: [
            {
              icon: "gear",
              title: "Choosing a Service",
              description: "Choosing an accountant that matches your needs.",
            },
            {
              icon: "user",
              title: "Our Clients Say",
              description:
                "Read the reviews from some of our satisfied clients.",
            },
            {
              icon: "mail",
              title: "Initial Consultation",
              description: "Understanding your accountancy requirements.",
            },
            {
              icon: "phone",
              title: "Request a Callback",
              description: "Let's talk at a more convenient time for you.",
            },
          ],
        },
      }),
  },
  {
    key: "features-split-showcase",
    type: "features",
    label: "Features · split screen showcase",
    category: "Features",
    description:
      "Headline & 3D isometric dashboard visual on left with stacked elevated feature cards on right.",
    create: () =>
      createSection("features", {
        data: {
          variant: "split",
          splitPosition: "left",
          eyebrow: "Product Capabilities",
          heading: "Exclusive Features.",
          intro:
            "Data should underlie every business decision. Yet too often cultural artifacts lead the business down the wrong routes.",
          splitCta: { label: "Explore More", href: "/features" },
          iconStyle: "square-badge",
          items: [
            {
              icon: "check",
              title: "Easy To Use",
              description:
                "The Isaac SDK robotics developer toolbox designed to change that with general availability.",
            },
            {
              icon: "chart",
              title: "Daily Report",
              description:
                "Comprehensive analytics and automated daily summary digests for your entire team.",
            },
            {
              icon: "clock",
              title: "Real Time",
              description:
                "Instant data synchronization and lightning-fast low latency updates across all platforms.",
            },
            {
              icon: "shield",
              title: "Extreme Security",
              description:
                "Enterprise-grade end-to-end data encryption and compliance safeguards by default.",
            },
          ],
        },
      }),
  },
  {
    key: "features-minimal-grid",
    type: "features",
    label: "Features · minimal clean grid",
    category: "Features",
    description:
      "Clean 3-column minimalist layout with bold accent icons and spacious typography.",
    create: () =>
      createSection("features", {
        data: {
          variant: "minimal",
          iconStyle: "minimal-accent",
          cardStyle: "transparent",
          align: "center",
          columns: 3,
          mobileColumns: 1,
          heading: "Amazing Features",
          intro:
            "There are many variations of passages of Lorem Ipsum available, but the majority have suffered alteration.",
          items: [
            {
              icon: "gear",
              title: "Powerful Dashboard",
              description:
                "Utise wisi enim minim veniam, quis et stationes ullamcorper suscipit ets lobortis nisle consequat nihis etim.",
            },
            {
              icon: "tools",
              title: "User Friendly",
              description:
                "Utise wisi enim minim veniam, quis et stationes ullamcorper suscipit ets lobortis nisle consequat nihis etim.",
            },
            {
              icon: "bell",
              title: "Smart Notifications",
              description:
                "Utise wisi enim minim veniam, quis et stationes ullamcorper suscipit ets lobortis nisle consequat nihis etim.",
            },
            {
              icon: "wallet",
              title: "Cost Control",
              description:
                "Utise wisi enim minim veniam, quis et stationes ullamcorper suscipit ets lobortis nisle consequat nihis etim.",
            },
            {
              icon: "pointer",
              title: "Unique Features",
              description:
                "Utise wisi enim minim veniam, quis et stationes ullamcorper suscipit ets lobortis nisle consequat nihis etim.",
            },
            {
              icon: "help",
              title: "Support 24/7",
              description:
                "Utise wisi enim minim veniam, quis et stationes ullamcorper suscipit ets lobortis nisle consequat nihis etim.",
            },
          ],
        },
      }),
  },
  {
    key: "features-cards-elevated",
    type: "features",
    label: "Features · elevated modern cards",
    category: "Features",
    description:
      "Modern container cards with subtle borders and smooth hover lift.",
    create: () =>
      createSection("features", {
        data: {
          variant: "cards",
          iconStyle: "pastel-circle",
          cardStyle: "surface",
          align: "left",
          heading: "Engineered for speed and security",
          intro:
            "Discover the cutting-edge features powering next-generation websites.",
          columns: 3,
          mobileColumns: 1,
          items: [
            {
              icon: "sparkles",
              badge: "AI Powered",
              title: "Smart Automation",
              description:
                "Save hundreds of hours with intelligent workflows and real-time assisted editing.",
            },
            {
              icon: "rocket",
              badge: "Blazing Fast",
              title: "Instant Global CDN",
              description:
                "Lightning fast delivery edge-cached across 300+ worldwide edge nodes.",
            },
            {
              icon: "lock",
              badge: "Enterprise",
              title: "Bank-Grade Protection",
              description:
                "Automatic SSL certificates, DDoS mitigation, and continuous vulnerability scans.",
            },
          ],
        },
      }),
  },
  {
    key: "features-mission-vision",
    type: "features",
    label: "Features · Mission & Vision banner",
    category: "Features",
    description:
      "Full-width primary banner with 3 centered columns separated by clean vertical divider lines.",
    create: () =>
      createSection("features", {
        settings: {
          background: "primary",
          spacing: "default",
        },
        data: {
          variant: "minimal",
          iconStyle: "none",
          cardStyle: "transparent",
          align: "center",
          heading: "",
          columns: 3,
          mobileColumns: 1,
          showDividers: true,
          dividerStyle: "inset",
          items: [
            {
              title: "Our Mission",
              description:
                "To deliver superior quality WPC & PVC solutions that enhance living spaces while preserving our natural forests.",
            },
            {
              title: "Our Vision",
              description:
                "To be the most preferred brand for alternative wood solutions in the global market.",
            },
            {
              title: "Our Values",
              description:
                "Integrity, Innovation, Sustainability, and unwavering commitment to Quality.",
            },
          ],
        },
      }),
  },
  {
    key: "features-3",
    type: "features",
    label: "Features · 3 columns",
    category: "Features",
    description: "Three benefits with icons.",
    create: () => createSection("features"),
  },
  {
    key: "features-4-surface",
    type: "features",
    label: "Features · 4 columns",
    category: "Features",
    description: "Four compact benefits on a tinted background.",
    create: () =>
      createSection("features", {
        settings: { background: "surface" },
        data: {
          columns: 4,
          mobileColumns: 2,
          items: [
            {
              icon: "check",
              title: "Quality",
              description: "Describe this benefit.",
            },
            {
              icon: "star",
              title: "Experience",
              description: "Describe this benefit.",
            },
            {
              icon: "chat",
              title: "Support",
              description: "Describe this benefit.",
            },
            {
              icon: "shield",
              title: "Trusted",
              description: "Describe this benefit.",
            },
          ],
        },
      }),
  },
  {
    key: "services-bento",
    type: "services",
    label: "Services · Bento grid",
    category: "Services",
    description:
      "Modern 2026 asymmetric bento layout with a featured spotlight hero card.",
    create: () =>
      createSection("services", {
        data: {
          variant: "bento-grid",
          eyebrow: "CORE CAPABILITIES",
          heading: "Engineered for high performance",
          intro:
            "Explore our modular suite of creative and technical services.",
          columns: 3,
          mobileColumns: 1,
          cardStyle: "bordered",
          iconStyle: "square-badge",
          bottomCta: { label: "Schedule a discovery call", href: "/contact" },
          items: [
            {
              title: "Full-Stack Web Applications",
              description:
                "Scalable cloud architectures, blazing fast interactive frontends, and robust API backends built to scale effortlessly.",
              badge: "Flagship",
              icon: "code",
              price: "From $3,500",
              duration: "4-6 weeks",
              featured: true,
              features: [
                "React, Next.js & TypeScript architecture",
                "High-performance cloud database & caching",
                "Enterprise security, authentication & CI/CD",
                "Full analytics & telemetry instrumentation",
              ],
              link: { label: "View technical specs", href: "/contact" },
            },
            {
              title: "Product Design & UX",
              description:
                "User research, wireframing, and design systems in Figma.",
              badge: "Design",
              icon: "sparkles",
              price: "$1,800",
              features: [
                "Interactive prototypes",
                "Design tokens & components",
              ],
              link: { label: "Learn more", href: "/contact" },
            },
            {
              title: "Performance & SEO Optimization",
              description: "Core Web Vitals tuning and technical search audit.",
              badge: "Speed",
              icon: "bolt",
              price: "$950",
              features: ["Sub-second load times", "Lighthouse 95+ score"],
              link: { label: "Learn more", href: "/contact" },
            },
          ],
        },
      }),
  },
  {
    key: "services-split",
    type: "services",
    label: "Services · Split showcase",
    category: "Services",
    description:
      "Sticky hero showcase on one side with structured service cards alongside.",
    create: () =>
      createSection("services", {
        data: {
          variant: "split-showcase",
          splitPosition: "left",
          eyebrow: "WHAT WE DELIVER",
          heading: "End-to-end digital excellence",
          intro:
            "From concept to deployment, we partner with visionary teams to build market-defining digital products.",
          splitTagline:
            "Trusted by 500+ forward-thinking organizations worldwide.",
          splitCta: { label: "Start your project", href: "/contact" },
          secondaryCta: { label: "Our methodology", href: "/about" },
          cardStyle: "surface",
          iconStyle: "pastel-circle",
          items: [
            {
              title: "Experience Design",
              description:
                "Creating intuitive interfaces that turn complex workflows into delightful customer journeys.",
              badge: "UX / UI",
              icon: "pointer",
              price: "From $1,500",
              features: [
                "Journey mapping",
                "High-fidelity prototypes",
                "Usability testing",
              ],
              link: { label: "Explore UX", href: "/contact" },
            },
            {
              title: "Modern Engineering",
              description:
                "Clean, maintainable codebases with state-of-the-art responsiveness and maximum uptime.",
              badge: "Dev",
              icon: "layers",
              price: "From $2,800",
              features: [
                "TypeScript & Tailwind",
                "Automated testing",
                "Zero-downtime deployment",
              ],
              link: { label: "Explore Dev", href: "/contact" },
            },
            {
              title: "AI Integration & Automation",
              description:
                "Embed intelligent workflows, automated pipelines, and generative assistants directly into your product.",
              badge: "AI 2026",
              icon: "sparkles",
              price: "From $2,200",
              features: [
                "LLM API orchestration",
                "Vector embeddings",
                "Autonomous background workers",
              ],
              link: { label: "Explore AI", href: "/contact" },
            },
          ],
        },
      }),
  },
  {
    key: "services-interactive",
    type: "services",
    label: "Services · Interactive agency list",
    category: "Services",
    description:
      "Awwwards-style full-width row list with live hover media preview.",
    create: () =>
      createSection("services", {
        data: {
          variant: "interactive-list",
          eyebrow: "AGENCY CAPABILITIES",
          heading: "Our specialized practices",
          intro:
            "Hover over each practice to explore deliverables and engagement details.",
          bottomCta: { label: "Request a custom proposal", href: "/contact" },
          items: [
            {
              title: "Digital Brand Positioning",
              description:
                "Crafting distinct voice, tone, positioning pillars, and comprehensive visual systems.",
              badge: "Strategy",
              icon: "star",
              price: "Sprint · $2,500",
              features: [
                "Brand archetype definition",
                "Visual guidelines",
                "Asset library",
              ],
              link: { label: "Book sprint", href: "/contact" },
            },
            {
              title: "Flagship Web Platforms",
              description:
                "Custom headless websites with cinematic interactions, fluid motion, and lightning-fast speed.",
              badge: "Production",
              icon: "rocket",
              price: "Project · $4,800",
              features: [
                "Custom 3D / WebGL visuals",
                "CMS integration",
                "Global CDN delivery",
              ],
              link: { label: "Book project", href: "/contact" },
            },
            {
              title: "Growth Funnel Optimization",
              description:
                "Systematic experimentation, landing page split-testing, and retention automation.",
              badge: "Growth",
              icon: "chart",
              price: "Monthly · $1,500",
              features: [
                "A/B landing page testing",
                "Funnel analytics",
                "Conversion optimization",
              ],
              link: { label: "Start growth", href: "/contact" },
            },
          ],
        },
      }),
  },
  {
    key: "services-horizontal",
    type: "services",
    label: "Services · Horizontal detailed cards",
    category: "Services",
    description:
      "Expansive horizontal rows with side-by-side details, checklists, and dual buttons.",
    create: () =>
      createSection("services", {
        data: {
          variant: "horizontal-cards",
          eyebrow: "ENTERPRISE SOLUTIONS",
          heading: "Full-cycle digital transformation",
          intro:
            "Comprehensive service engagements designed for scale and enterprise reliability.",
          cardStyle: "bordered",
          iconStyle: "square-badge",
          items: [
            {
              title: "Custom SaaS & Platform Engineering",
              description:
                "End-to-end architecture and engineering of robust software-as-a-service platforms, multi-tenant portals, and secure cloud workflows.",
              badge: "Enterprise",
              icon: "code",
              price: "$5,000+",
              duration: "6-8 weeks",
              features: [
                "SOC2 & GDPR compliance standards",
                "Role-based access control (RBAC)",
                "Automated CI/CD & infrastructure-as-code",
              ],
              link: { label: "Discuss architecture", href: "/contact" },
              secondaryLink: { label: "Case studies", href: "/portfolio" },
            },
            {
              title: "Design System & UI Component Library",
              description:
                "Unified cross-platform design token architecture and accessible component libraries built for high velocity team execution.",
              badge: "Design Ops",
              icon: "layers",
              price: "$3,200",
              duration: "3-4 weeks",
              features: [
                "WCAG 2.1 AA accessibility guaranteed",
                "Storybook documentation & live test suite",
                "Figma-to-code automated syncing",
              ],
              link: { label: "Explore design systems", href: "/contact" },
              secondaryLink: { label: "Live demo", href: "#" },
            },
          ],
        },
      }),
  },
  {
    key: "services-editorial",
    type: "services",
    label: "Services · Minimal numbered consulting",
    category: "Services",
    description:
      "Luxury consulting style with large elegant numerals and structured deliverables.",
    create: () =>
      createSection("services", {
        data: {
          variant: "minimal-numbered",
          eyebrow: "PRACTICE AREAS",
          heading: "Advisory & Strategic Execution",
          intro:
            "Discrete, high-impact consulting for leaders navigating digital transformation.",
          columns: 3,
          mobileColumns: 1,
          align: "left",
          items: [
            {
              title: "01. Technology Audit & Roadmap",
              description:
                "Rigorous assessment of technical debt, cloud cost efficiency, and architecture modernization.",
              badge: "Advisory",
              features: [
                "Architecture review",
                "Security risk report",
                "12-month tech roadmap",
              ],
              link: { label: "Request audit", href: "/contact" },
            },
            {
              title: "02. AI Strategy & Implementation",
              description:
                "Pragmatic integration of machine learning and generative workflows that create real operational leverage.",
              badge: "Strategy",
              features: [
                "Workflow automation audit",
                "Model evaluation",
                "Custom fine-tuning plan",
              ],
              link: { label: "Learn more", href: "/contact" },
            },
            {
              title: "03. Fractional CTO & Tech Leadership",
              description:
                "Executive-level engineering leadership to guide hiring, technical vision, and board alignment.",
              badge: "Leadership",
              features: [
                "Sprint cadence governance",
                "Team hiring & coaching",
                "Vendor evaluation",
              ],
              link: { label: "Learn more", href: "/contact" },
            },
          ],
        },
      }),
  },
  {
    key: "services-grid",
    type: "services",
    label: "Services · Modern cards grid",
    category: "Services",
    description:
      "A polished card grid with badges, price pills, and action buttons.",
    create: () => createSection("services"),
  },
  {
    key: "services-links",
    type: "services",
    label: "Services · 2 columns with links",
    category: "Services",
    description:
      "Spacious 2-column cards, each linking directly to service details.",
    create: () =>
      createSection("services", {
        data: {
          columns: 2,
          cardStyle: "glow",
          items: [
            {
              title: "Design & Creative Direction",
              description:
                "Holistic brand experiences that captivate audiences and establish market leadership.",
              badge: "Creative",
              icon: "sparkles",
              price: "From $1,500",
              features: [
                "Visual identity design",
                "3D assets & animations",
                "Design token guidelines",
              ],
              link: { label: "Explore creative", href: "/contact" },
            },
            {
              title: "Web & Software Engineering",
              description:
                "Next-generation applications built with speed, accessibility, and clean scalable architecture.",
              badge: "Engineering",
              icon: "code",
              price: "From $2,800",
              features: [
                "Modern component libraries",
                "API integrations & serverless",
                "Lighthouse 98+ guarantee",
              ],
              link: { label: "Explore engineering", href: "/contact" },
            },
          ],
        },
      }),
  },
  {
    key: "testimonials-cards",
    type: "testimonials",
    label: "Testimonials · Cards Grid",
    category: "Social proof",
    description: "Clean multi-column testimonial cards with gold stars, verified badges, and author avatars.",
    create: () =>
      createSection("testimonials", {
        data: {
          variant: "cards-grid",
          columns: 3,
          cardStyle: "default",
          align: "center",
          showRatings: true,
          showAvatars: true,
          showBadges: true,
        },
        settings: { background: "surface" },
      }),
  },
  {
    key: "testimonials-carousel",
    type: "testimonials",
    label: "Testimonials · Interactive Carousel",
    category: "Social proof",
    description: "Smooth interactive quote stage with slide dots, watermark quote icon, and navigation arrows.",
    create: () =>
      createSection("testimonials", {
        data: {
          variant: "carousel-slider",
          cardStyle: "elevated",
          align: "center",
          showRatings: true,
          showAvatars: true,
          showBadges: true,
        },
        settings: { background: "default" },
      }),
  },
  {
    key: "testimonials-marquee",
    type: "testimonials",
    label: "Testimonials · Infinite Wall Marquee",
    category: "Social proof",
    description: "Hardware-accelerated 60fps infinite social proof ticker tape with pause on hover.",
    create: () =>
      createSection("testimonials", {
        data: {
          variant: "marquee-wall",
          cardStyle: "bordered",
          align: "center",
          showRatings: true,
          showAvatars: true,
          showBadges: true,
        },
        settings: { background: "surface" },
      }),
  },
  {
    key: "testimonials-spotlight",
    type: "testimonials",
    label: "Testimonials · Executive Spotlight",
    category: "Social proof",
    description: "Asymmetric split with hero customer quote, outcome metric, and supporting testimonial stack.",
    create: () =>
      createSection("testimonials", {
        data: {
          variant: "spotlight-featured",
          cardStyle: "glass",
          align: "left",
          showRatings: true,
          showAvatars: true,
          showBadges: true,
        },
        settings: { background: "default" },
      }),
  },
  {
    key: "testimonials-editorial",
    type: "testimonials",
    label: "Testimonials · Swiss Editorial Minimal",
    category: "Social proof",
    description: "Understated typographic minimalism with architectural hairline dividers and refined quotes.",
    create: () =>
      createSection("testimonials", {
        data: {
          variant: "minimal-editorial",
          cardStyle: "flat",
          align: "left",
          showRatings: true,
          showAvatars: true,
          showBadges: false,
        },
        settings: { background: "default" },
      }),
  },
  {
    key: "faq-accordion",
    type: "faq",
    label: "FAQ · Modern Accordion",
    category: "FAQ",
    description:
      "Centered accordion with category pills, micro chevron transitions, and support footer.",
    create: () =>
      createSection("faq", {
        data: {
          variant: "accordion-classic",
          eyebrow: "COMMON QUESTIONS",
          heading: "Frequently asked questions",
          intro:
            "Everything you need to know about our product, pricing, and onboarding process.",
          supportCta: {
            title: "Still have questions?",
            description:
              "Can't find what you're looking for? Reach out to our dedicated support engineering team.",
            link: { label: "Contact support", href: "/contact" },
          },
          items: [
            {
              question: "How does the onboarding and deployment process work?",
              answer:
                "Once you choose your package, you will get instant access to your dedicated dashboard. We provision your staging environments within 24 hours and begin collaboration directly via Slack or email.",
              category: "Onboarding",
              badge: "Popular",
              isOpenDefault: true,
            },
            {
              question:
                "Can I upgrade, downgrade, or cancel my subscription at any time?",
              answer:
                "Yes, absolutely. There are no lock-in contracts. You can change plans or cancel anytime directly from your account settings with a single click.",
              category: "Billing",
            },
            {
              question:
                "Is custom domain integration and SSL certificate included?",
              answer:
                "Yes. Every published website receives automatic SSL encryption with global edge CDN distribution for sub-second page loads worldwide.",
              category: "Security",
            },
            {
              question:
                "Do you support custom integrations with CRMs and webhooks?",
              answer:
                "Yes, our system supports turnkey integrations with HubSpot, Salesforce, Zapier, and custom HTTP webhooks for automated lead routing.",
              category: "Integrations",
            },
          ],
        },
      }),
  },
  {
    key: "faq-grid",
    type: "faq",
    label: "FAQ · 2-Column Matrix",
    category: "FAQ",
    description:
      "Spacious two-column grid matrix for dense, well-organized documentation and support.",
    create: () =>
      createSection("faq", {
        data: {
          variant: "two-column-grid",
          eyebrow: "HELP CENTER",
          heading: "Answers to common questions",
          intro:
            "Quickly browse our most frequent questions across product, engineering, and account management.",
          items: [
            {
              question: "What web frameworks and technologies are supported?",
              answer:
                "We support React, Next.js, and static vanilla HTML/CSS exports with zero vendor lock-in.",
              category: "Engineering",
            },
            {
              question:
                "How are software updates and security patches handled?",
              answer:
                "All core libraries and security patches are automatically updated in the cloud with zero downtime.",
              category: "Security",
            },
            {
              question: "Can multiple team members collaborate simultaneously?",
              answer:
                "Yes. Role-based permissions allow designers, copywriters, and developers to work seamlessly together.",
              category: "Collaboration",
            },
            {
              question: "What payment methods do you accept?",
              answer:
                "We accept all major credit cards, Stripe, Apple Pay, Google Pay, and bank wire transfers for enterprise tiers.",
              category: "Billing",
            },
          ],
        },
      }),
  },
  {
    key: "faq-split",
    type: "faq",
    label: "FAQ · Sticky Sidebar + Stack",
    category: "FAQ",
    description:
      "Asymmetric split layout with sticky sidebar heading, contact CTA, and clean accordion stack.",
    create: () =>
      createSection("faq", {
        data: {
          variant: "split-sidebar",
          eyebrow: "SUPPORT & FAQS",
          heading: "Got questions? We've got answers.",
          intro:
            "Find clear answers to standard questions, or get in touch with our team for personalized assistance.",
          supportCta: {
            title: "Need custom advisory?",
            description: "Speak with a solutions architect today.",
            link: { label: "Schedule a Call", href: "/contact" },
          },
          items: [
            {
              question:
                "What is your typical turnaround time for custom setups?",
              answer:
                "Standard deployments are live within 48 to 72 hours. Enterprise custom builds typically take 2 to 3 weeks depending on scope.",
              isOpenDefault: true,
            },
            {
              question: "Do you provide dedicated post-launch maintenance?",
              answer:
                "Yes, every engagement includes at least 30 days of warranty support with optional continuous retainer bandwidth.",
            },
            {
              question: "How does the SEO and page speed optimization work?",
              answer:
                "We implement automated OpenGraph meta tags, clean semantic HTML5, and asset minification to ensure 95+ Google Lighthouse scores.",
            },
            {
              question: "Where is our site data hosted and backed up?",
              answer:
                "Data is hosted on enterprise cloud infrastructure with automated daily snapshots and 99.99% guaranteed uptime.",
            },
          ],
        },
      }),
  },
  {
    key: "faq-minimal",
    type: "faq",
    label: "FAQ · Swiss Architectural",
    category: "FAQ",
    description:
      "Minimalist editorial layout with hairline dividers, numbered indices (01, 02), and bold typography.",
    create: () =>
      createSection("faq", {
        data: {
          variant: "minimal-numbered",
          eyebrow: "TRANSPARENCY",
          heading: "Questions & Insights",
          intro:
            "A clear overview of our operational standards, agreements, and execution.",
          items: [
            {
              question: "What makes your architectural approach different?",
              answer:
                "We prioritize ultra-clean codebases, zero bloated dependencies, and pixel-perfect design craftsmanship that performs at scale.",
              isOpenDefault: true,
            },
            {
              question: "How are project milestones and revisions structured?",
              answer:
                "Each project follows structured 2-week sprints with transparent milestone reviews and unlimited revision rounds within scope.",
            },
            {
              question: "Do I own 100% of the Intellectual Property and code?",
              answer:
                "Yes. Upon final delivery, all intellectual property, source code, designs, and assets belong entirely to you.",
            },
            {
              question:
                "What SLA guarantees are provided for production outages?",
              answer:
                "Enterprise tiers include 99.99% uptime SLAs with a guaranteed 1-hour critical response window 24/7.",
            },
          ],
        },
      }),
  },
  {
    key: "faq-cards",
    type: "faq",
    label: "FAQ · Categorized Boxed Modules",
    category: "FAQ",
    description:
      "Boxed 3-column surface cards with category tags, clean question headers, and direct answers.",
    create: () =>
      createSection("faq", {
        data: {
          variant: "categorized-cards",
          eyebrow: "KNOWLEDGE BASE",
          heading: "Essential information",
          intro: "Explore modular answers categorized for quick discovery.",
          items: [
            {
              question: "How secure is data transmission?",
              answer:
                "All communications are encrypted end-to-end using TLS 1.3 with AES-256 bit encryption at rest.",
              category: "Security",
            },
            {
              question: "Can I export my data at any time?",
              answer:
                "Yes. You can export all content, media, and site structures into standard JSON or zip archives anytime.",
              category: "Data Portability",
            },
            {
              question: "What level of support is included?",
              answer:
                "All plans include priority email support with standard 4-hour turnaround during business days.",
              category: "Support",
            },
          ],
        },
      }),
  },
  {
    key: "faq",
    type: "faq",
    label: "FAQ · 2 Questions (Simple)",
    category: "FAQ",
    description: "Questions that open to show the answer.",
    create: () => createSection("faq"),
  },
  {
    key: "cta-centered",
    type: "cta",
    label: "CTA · Centered Executive Banner",
    category: "CTA",
    description:
      "Centered high-impact callout with live pulse dot, dual actions, and trust checklist.",
    create: () =>
      createSection("cta", {
        data: {
          variant: "centered-card",
          eyebrow: "READY TO ACCELERATE",
          heading: "Build something extraordinary today",
          text: "Join thousands of product teams shipping delightful, high-converting digital experiences with our modern platform.",
          button: { label: "Get Started Free", href: "/contact" },
          secondaryButton: { label: "Book a Demo", href: "/contact" },
          trustBadges: [
            "No credit card required",
            "Instant 2-minute setup",
            "Cancel anytime",
          ],
        },
      }),
  },
  {
    key: "cta-split",
    type: "cta",
    label: "CTA · Split Metric Showcase",
    category: "CTA",
    description:
      "Asymmetric split layout pairing a strong pitch with an architectural live metric card.",
    create: () =>
      createSection("cta", {
        data: {
          variant: "split-visual",
          eyebrow: "ENTERPRISE PERFORMANCE",
          heading: "Scale your workflow with zero infrastructure overhead",
          text: "Deploy production-grade experiences backed by automated global CDN routing and sovereign cloud encryption.",
          button: { label: "Start Free Trial", href: "/contact" },
          secondaryButton: { label: "Explore Platform", href: "/about" },
          trustBadges: [
            "SOC2 Type II certified",
            "99.99% SLA guarantee",
            "Dedicated Slack channel",
          ],
          highlightMetric: {
            value: "99.99%",
            label: "Enterprise Uptime SLA",
            subtext: "Monitored across 34 global availability zones 24/7.",
          },
        },
      }),
  },
  {
    key: "cta-floating",
    type: "cta",
    label: "CTA · Floating Ambient Card",
    category: "CTA",
    description:
      "Framed ambient glassmorphism card with prominent typography and dual action cluster.",
    create: () =>
      createSection("cta", {
        data: {
          variant: "floating-card",
          cardStyle: "glass",
          eyebrow: "GET IN TOUCH",
          heading: "Let’s create your next breakthrough project",
          text: "Have a new concept or need dedicated engineering bandwidth? Our design engineers are ready to collaborate.",
          button: { label: "Schedule Discovery Call", href: "/contact" },
          secondaryButton: { label: "View Portfolio", href: "/work" },
          trustBadges: ["14-day warranty", "Direct team access"],
        },
      }),
  },
  {
    key: "cta-editorial",
    type: "cta",
    label: "CTA · Swiss Architectural Line",
    category: "CTA",
    description:
      "Stark editorial callout with top/bottom hairline borders and high-contrast typography.",
    create: () =>
      createSection("cta", {
        data: {
          variant: "minimal-editorial",
          eyebrow: "NEXT STEPS",
          heading: "Take the next step in your digital journey.",
          text: "Direct advisory and end-to-end execution for founders who value precision craftsmanship.",
          button: { label: "Begin Engagement", href: "/contact" },
          secondaryButton: { label: "Read Case Studies", href: "/about" },
          trustBadges: ["Fixed sprint scopes", "100% IP ownership"],
        },
      }),
  },
  {
    key: "cta-banner",
    type: "cta",
    label: "Call to action · banner",
    category: "CTA",
    description: "One clear next step on your primary colour.",
    create: () => createSection("cta", { settings: { background: "primary" } }),
  },
  {
    key: "cta-light",
    type: "cta",
    label: "Call to action · light",
    category: "CTA",
    description: "Subtle call to action on a tinted background.",
    create: () => createSection("cta", { settings: { background: "surface" } }),
  },
  {
    key: "contact-split",
    type: "contact",
    label: "Contact · Asymmetric Split Screen",
    category: "Contact",
    description:
      "Modern split layout with live response badges, direct links, and inquiry form.",
    create: () =>
      createSection("contact", {
        data: {
          variant: "split-form",
          eyebrow: "GET IN TOUCH • FAST RESPONSE",
          heading: "Let's build something exceptional together.",
          text: "Have a project in mind or need expert consultation? Reach out and our team will get back to you promptly.",
          responseTime: "Average response: < 2 hours",
          officeHours: "Mon – Fri: 9:00 AM – 6:00 PM EST",
          email: "hello@example.com",
          phone: "+1 (555) 234-5678",
          address: "100 Innovation Blvd, Suite 400, New York, NY",
          showForm: true,
          formHeading: "Send a direct inquiry",
          submitLabel: "Send Message",
          serviceOptions: [
            "Web Development",
            "UI/UX Design",
            "Cloud Infrastructure",
            "Consulting",
          ],
        },
      }),
  },
  {
    key: "contact-clapper-slate",
    type: "contact",
    label: "Contact · 35mm Clapperboard Slate (Vintage Reels)",
    category: "Contact",
    description:
      "Cinematic 35mm film clapper slate form with live timecode, REC indicator, and production details.",
    create: () =>
      createSection("contact", {
        data: {
          variant: "clapper-slate",
          eyebrow: "CONTACT",
          heading: "ROLL CAMERA",
          solidHeading: "ROLL",
          outlineHeading: "CAMERA",
          text: "Tell us about your project. We reply within 24 hours with ideas, timing and a quote.",
          recText: "REC · TAKE 01",
          timecode: "00:00:25:10",
          timecodeMode: "live",
          email: "hello@vintagereels.com",
          phone: "+91 98201 44520",
          address: "14 Film City Rd, Goregaon East, Mumbai 400065",
          officeHours: "Mon–Sat, 10:00–19:00",
          socialLinksText: "Instagram · YouTube · Vimeo",
          serviceOptions: [
            "MUSIC VIDEO",
            "BRAND FILM",
            "WEDDING / EVENT",
            "SHORT FILM",
            "DOCUMENTARY",
            "POST-PRODUCTION",
          ],
          budgetOptions: [
            "Choose a range",
            "Under $5,000",
            "$5,000 – $15,000",
            "$15,000 – $30,000",
            "$30,000+",
          ],
          sceneTakeLabel: "SCENE 01 · TAKE 01",
          submitLabel: "SEND IT ●",
          showForm: true,
        },
        settings: { background: "dark" },
      }),
  },
  {
    key: "contact-hub",
    type: "contact",
    label: "Contact · Multi-Channel Hub Cards",
    category: "Contact",
    description:
      "Dedicated cards for Sales, Support, Press, and Office locations.",
    create: () =>
      createSection("contact", {
        data: {
          variant: "cards-hub",
          eyebrow: "DIRECT COMMUNICATION CHANNELS",
          heading: "Connect with the right team directly.",
          text: "Choose the dedicated channel best suited for your inquiry to get fastest resolution.",
          responseTime: "Active triage Mon-Fri",
          showForm: true,
          formHeading: "Or send a general message",
          submitLabel: "Submit Request",
          channels: [
            {
              label: "Sales & Inquiries",
              description:
                "Talk to our product specialists about custom solutions.",
              value: "sales@example.com",
              icon: "mail",
            },
            {
              label: "Customer Support",
              description:
                "24/7 dedicated technical assistance for existing users.",
              value: "+1 (800) 555-0199",
              icon: "phone",
            },
            {
              label: "Direct Advisory & Chat",
              description: "Speak directly with our senior system architects.",
              value: "advisory@example.com",
              icon: "chat",
            },
          ],
        },
      }),
  },
  {
    key: "contact-editorial",
    type: "contact",
    label: "Contact · Minimal Architectural Editorial",
    category: "Contact",
    description:
      "Swiss architectural minimalist layout with clean hairline dividers.",
    create: () =>
      createSection("contact", {
        data: {
          variant: "minimal-editorial",
          eyebrow: "INQUIRIES & ADVISORY",
          heading: "Start a conversation.",
          text: "We partner with ambitious teams worldwide. Tell us about your objectives.",
          responseTime: "Direct partner response",
          email: "contact@studio.example",
          phone: "+1 (555) 890-1234",
          address: "500 Madison Avenue, 18th Floor, New York, NY",
          showForm: true,
          formHeading: "Project details",
          submitLabel: "Request Consultation",
          serviceOptions: [
            "Brand Strategy",
            "Digital Products",
            "Architecture",
          ],
        },
      }),
  },
  {
    key: "contact-glass",
    type: "contact",
    label: "Contact · Floating Framed Glass",
    category: "Contact",
    description:
      "Ambient frosted glass card with glowing backdrop and pill selectors.",
    create: () =>
      createSection("contact", {
        settings: { background: "surface" },
        data: {
          variant: "floating-glass",
          eyebrow: "COLLABORATE WITH US",
          heading: "We're ready when you are.",
          text: "Drop us a line and let's discuss how we can accelerate your roadmap.",
          responseTime: "⚡ Reply guaranteed within 24h",
          email: "team@company.example",
          phone: "+1 (555) 777-8899",
          address: "Silicon Valley Tech Campus, San Jose, CA",
          showForm: true,
          submitLabel: "Send Message",
          serviceOptions: [
            "Full-Stack",
            "Mobile App",
            "AI & ML",
            "Design System",
          ],
        },
      }),
  },
  {
    key: "contact-builder",
    type: "contact",
    label: "Contact · Custom Builder (drag & drop)",
    category: "Contact",
    description:
      "Form card beside detail cards and a map. Rearrange columns, blocks and form fields freely.",
    create: () =>
      createSection("contact", {
        data: {
          variant: "custom",
          heading: "Contact us",
          text: "Have a question or a project in mind? Send us a message and we will get back to you.",
          showHeader: true,
          showForm: true,
          submitLabel: "Send Message",
          layout: {
            gap: "lg",
            align: "start",
            columns: [
              {
                id: "col-form",
                width: 8,
                boxed: true,
                blocks: [
                  { id: "block-form-heading", type: "heading", text: "Send us a Message", level: 3 },
                  { id: "block-form", type: "form" },
                ],
              },
              {
                id: "col-details",
                width: 4,
                blocks: [
                  { id: "block-location", type: "info", kind: "address", label: "Our Location", value: "100 Main Street, Kochi, Kerala", boxed: true },
                  { id: "block-phone", type: "info", kind: "phone", label: "Phone", value: "+91 98765 43210", boxed: true },
                  { id: "block-whatsapp", type: "button", label: "Chat on WhatsApp", href: "https://wa.me/919876543210", tone: "secondary" },
                  { id: "block-email", type: "info", kind: "email", label: "Email", value: "hello@example.com", boxed: true },
                  { id: "block-hours", type: "info", kind: "hours", label: "Business Hours", value: "Mon - Sat: 9:00 AM - 6:00 PM\nSunday: Closed", boxed: true },
                  { id: "block-map", type: "map", query: "Kochi, Kerala", height: "sm" },
                ],
              },
            ],
          },
          formFields: [
            { id: "name", type: "text", label: "Full Name", placeholder: "John Doe", required: true, width: "half" },
            { id: "phone", type: "tel", label: "Phone Number", placeholder: "+91 98765 43210", width: "half" },
            { id: "email", type: "email", label: "Email Address", placeholder: "john@example.com", required: true, width: "full" },
            { id: "subject", type: "text", label: "Subject", placeholder: "Inquiry about our products", width: "full" },
            { id: "message", type: "textarea", label: "Message", placeholder: "Tell us more about your requirements...", required: true, width: "full" },
          ],
        },
      }),
  },
  {
    key: "contact-form",
    type: "contact",
    label: "Contact · Simple Form + Info",
    category: "Contact",
    description: "Email, phone and address with an enquiry form.",
    create: () => createSection("contact"),
  },
  {
    key: "contact-details",
    type: "contact",
    label: "Contact · Details only",
    category: "Contact",
    description: "Just your contact details, no form.",
    create: () => createSection("contact", { data: { showForm: false } }),
  },
  {
    key: "text",
    type: "text",
    label: "Text + heading",
    category: "Content",
    description: "A heading and paragraphs, e.g. your story.",
    create: () => createSection("text"),
  },
  {
    key: "text-pull-quote",
    type: "text",
    label: "Pull quote · Vintage editorial",
    category: "Content",
    description: "Centered large italic editorial quote on paper background.",
    create: () =>
      createSection("text", {
        data: {
          variant: "pull-quote",
          heading: "",
          body: "“Every frame should feel like a memory you haven't had yet.”",
        },
        settings: { align: "center" },
      }),
  },
  {
    key: "gallery-3",
    type: "gallery",
    label: "Gallery · 3 columns",
    category: "Portfolio",
    description: "Grid of photos or work samples.",
    create: () => createSection("gallery"),
  },
  {
    key: "gallery-4",
    type: "gallery",
    label: "Gallery · 4 columns",
    category: "Portfolio",
    description: "Denser photo grid, 2 per row on mobile.",
    create: () =>
      createSection("gallery", {
        data: {
          eyebrow: "PORTFOLIO",
          heading: "Our work gallery",
          intro: "Explore our latest projects, design prints, and brand showcases.",
          columns: 4,
          mobileColumns: 2,
          images: [
            ...DEFAULT_GALLERY_IMAGES,
            {
              url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
              alt: "Stickers & die-cut labels",
              name: "Stickers & die-cut labels",
              badge: "MERCH",
              description: "Waterproof vinyl stickers for brand packaging.",
            },
            {
              url: "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1200&q=80",
              alt: "Promotional flyers",
              name: "Promotional flyers",
              badge: "PROMO",
              description: "High-volume offset color flyers on recycled gloss.",
            },
          ],
          cta: { label: "Browse full gallery", href: "/contact" },
        },
      }),
  },
  {
    key: "logos",
    type: "logos",
    label: "Logo cloud",
    category: "Social proof",
    description: "Customer logos in a calm grayscale row.",
    create: () => createSection("logos", { settings: { spacing: "compact" } }),
  },
  {
    key: "stats",
    type: "stats",
    label: "Statistics",
    category: "Social proof",
    description: "Three headline numbers.",
    create: () =>
      createSection("stats", { settings: { background: "surface" } }),
  },
  {
    key: "split-right",
    type: "split",
    label: "Split · image right",
    category: "Content",
    description: "Text and bullets, image on the right.",
    create: () => createSection("split"),
  },
  {
    key: "split-left",
    type: "split",
    label: "Split · image left",
    category: "Content",
    description: "Image on the left, text on the right.",
    create: () => createSection("split", { data: { imagePosition: "left" } }),
  },
  {
    key: "pricing-cards",
    type: "pricing",
    label: "Pricing · 3 Executive tiers",
    category: "Pricing",
    description:
      "Executive 3-tier card grid with annual discount pill and featured recommendation.",
    create: () =>
      createSection("pricing", {
        data: {
          variant: "cards-grid",
          eyebrow: "PRICING PLANS",
          heading: "Predictable plans for growing teams",
          intro:
            "Scale with confidence. Change or cancel your plan at any time with no lock-in.",
          billingCycleLabel: "Billed annually",
          discountBadge: "Save 20%",
          footerNote:
            "All plans include 14-day money-back guarantee • No credit card required to start",
          columns: 3,
          plans: [
            {
              name: "Starter",
              price: "$29",
              period: "/ month",
              originalPrice: "$39",
              badge: "Individual",
              description:
                "Essential toolset for solo creators and early prototypes.",
              features: [
                "Up to 3 active projects",
                "Community & email support",
                "Standard analytics dashboard",
                "1 GB cloud storage",
              ],
              excludedFeatures: [
                "Custom domain SSL",
                "Dedicated account manager",
              ],
              cta: { label: "Start Free Trial", href: "/contact" },
              featured: false,
              highlightNote: "Free 14-day trial",
            },
            {
              name: "Professional",
              price: "$79",
              period: "/ month",
              originalPrice: "$99",
              badge: "Most Popular",
              description:
                "Advanced capabilities designed for scaling businesses and agencies.",
              features: [
                "Unlimited active projects",
                "Priority 24/7 Slack support",
                "Advanced real-time analytics",
                "Custom domain & automated SSL",
                "Team collaboration (up to 10 seats)",
                "50 GB high-speed cloud storage",
              ],
              cta: { label: "Get Professional", href: "/contact" },
              featured: true,
              highlightNote: "Most popular choice for teams",
            },
            {
              name: "Enterprise",
              price: "$199",
              period: "/ month",
              badge: "Scale",
              description:
                "Custom security, dedicated infrastructure, and tailored SLAs.",
              features: [
                "Unlimited seats & workspaces",
                "Dedicated technical account manager",
                "Custom SSO / SAML integration",
                "99.99% uptime SLA guarantee",
                "Custom data retention policies",
              ],
              cta: { label: "Contact Sales", href: "/contact" },
              featured: false,
              highlightNote: "Tailored contract & invoice billing",
            },
          ],
        },
      }),
  },
  {
    key: "pricing-minimal",
    type: "pricing",
    label: "Pricing · Swiss architectural",
    category: "Pricing",
    description:
      "Stark, ultra-clean editorial layout with subtle hairline accents and numbered tiers.",
    create: () =>
      createSection("pricing", {
        data: {
          variant: "minimal-monochrome",
          eyebrow: "TRANSPARENT VALUE",
          heading: "Straightforward investment",
          intro:
            "No hidden fees, no opaque addons. Clear deliverables for every stage.",
          footerNote:
            "Custom billing cycles and multi-year discounts available upon request.",
          columns: 3,
          plans: [
            {
              name: "Foundational",
              price: "$1,200",
              period: "one-time",
              description:
                "Core setup and brand alignment for focused product launches.",
              features: [
                "Design system specification",
                "Mobile & desktop responsiveness",
                "Technical SEO audit & setup",
                "Standard CMS integration",
              ],
              cta: { label: "Select Foundation", href: "/contact" },
              featured: false,
            },
            {
              name: "Growth Studio",
              price: "$3,400",
              period: "one-time",
              badge: "Recommended",
              description:
                "Full-scale custom digital experience with bespoke micro-interactions.",
              features: [
                "Custom architectural design",
                "Interactive motion guidelines",
                "Complete headless CMS setup",
                "Performance optimization (95+ score)",
                "30 days dedicated warranty",
              ],
              cta: { label: "Book Growth Studio", href: "/contact" },
              featured: true,
              highlightNote: "Estimated 2-3 weeks delivery",
            },
            {
              name: "Retainer Partnership",
              price: "$2,800",
              period: "/ month",
              description:
                "Ongoing engineering and product design bandwidth on demand.",
              features: [
                "40 hours dedicated bandwidth",
                "Direct Slack & weekly syncs",
                "A/B experimentation & updates",
                "Cancel anytime with 14 days notice",
              ],
              cta: { label: "Begin Retainer", href: "/contact" },
              featured: false,
            },
          ],
        },
      }),
  },
  {
    key: "pricing-spotlight",
    type: "pricing",
    label: "Pricing · Asymmetric spotlight",
    category: "Pricing",
    description:
      "High-contrast layout where the primary tier takes center stage with a subtle ambient focus.",
    create: () =>
      createSection("pricing", {
        data: {
          variant: "spotlight-tier",
          eyebrow: "MEMBERSHIP",
          heading: "Select your tier",
          intro: "Pick the membership level that matches your team velocity.",
          billingCycleLabel: "Annual membership",
          discountBadge: "2 Months Free",
          columns: 3,
          plans: [
            {
              name: "Basic Access",
              price: "$49",
              period: "/ mo",
              description: "Standard access to platform primitives and docs.",
              features: [
                "Single workspace",
                "Export to HTML/React",
                "Community forums",
              ],
              cta: { label: "Get Basic", href: "/contact" },
              featured: false,
            },
            {
              name: "Pro Accelerator",
              price: "$119",
              period: "/ mo",
              badge: "RECOMMENDED",
              description:
                "Complete unconstrained access with prioritized deployment pipelines.",
              features: [
                "Unlimited workspaces",
                "Full component source access",
                "Automated CI/CD hooks",
                "Priority support response (< 2h)",
                "Commercial client licensing",
              ],
              cta: { label: "Join Pro", href: "/contact" },
              featured: true,
              highlightNote: "Best value for production studios",
            },
            {
              name: "Custom Enterprise",
              price: "Custom",
              period: "billed yearly",
              description:
                "Dedicated cluster provisioning with sovereign security controls.",
              features: [
                "Private VPC hosting",
                "Custom integration engineering",
                "Executive technical review",
                "Custom Master Service Agreement",
              ],
              cta: { label: "Inquire Now", href: "/contact" },
              featured: false,
            },
          ],
        },
      }),
  },
  {
    key: "pricing-enterprise",
    type: "pricing",
    label: "Pricing · Detailed enterprise rows",
    category: "Pricing",
    description:
      "Stacked horizontal cards with side-by-side feature columns, ideal for consultative pricing.",
    create: () =>
      createSection("pricing", {
        data: {
          variant: "horizontal-rows",
          eyebrow: "CONSULTING PACKAGES",
          heading: "Engagement models built for clarity",
          intro:
            "Explore our fixed-scope packages and continuous retainer solutions.",
          columns: 1,
          plans: [
            {
              name: "Sprint Advisory",
              price: "$4,500",
              period: "per sprint",
              badge: "2-Week Sprint",
              description:
                "Rapid architectural review, design audit, and performance roadmap.",
              features: [
                "Comprehensive code & system audit",
                "Design system UI kit",
                "Full actionable refactor plan",
                "Executive briefing & workshop",
              ],
              cta: { label: "Book Sprint", href: "/contact" },
              featured: false,
            },
            {
              name: "Full Execution & Build",
              price: "$12,000",
              period: "fixed price",
              badge: "Turnkey",
              description:
                "End-to-end design, custom engineering, CMS configuration, and launch management.",
              features: [
                "Custom bespoke UI & animations",
                "Production headless CMS",
                "Automated CI/CD & preview envs",
                "Full SEO & schema optimization",
                "Comprehensive handover docs",
                "60 days warranty & maintenance",
              ],
              cta: { label: "Schedule Project", href: "/contact" },
              featured: true,
              highlightNote: "Includes 60-day post-launch warranty",
            },
          ],
        },
      }),
  },
  {
    key: "pricing",
    type: "pricing",
    label: "Pricing · 2 plans (Simple)",
    category: "Pricing",
    description: "Two plans with the recommended one highlighted.",
    create: () => createSection("pricing"),
  },
  {
    key: "media-image",
    type: "media",
    label: "Large image",
    category: "Media",
    description: "One wide image with an optional caption.",
    create: () => createSection("media"),
  },
  {
    key: "media-video",
    type: "media",
    label: "Video",
    category: "Media",
    description: "A YouTube or Vimeo video.",
    create: () => createSection("media", { data: { kind: "video" } }),
  },
  {
    key: "team-cards",
    type: "team",
    label: "Team · Executive Cards Grid",
    category: "Team",
    description:
      "Modern cards grid with department badges, credentials tags, location, and social links.",
    create: () =>
      createSection("team", {
        data: {
          variant: "grid-cards",
          eyebrow: "WORLD-CLASS LEADERSHIP",
          heading: "The minds shaping our vision.",
          intro:
            "Meet our multidisciplinary team of engineers, designers, and strategists.",
          badge: "40+ Specialists Worldwide",
          columns: 3,
          mobileColumns: 1,
          members: [
            {
              name: "Elena Rostova",
              role: "Chief Executive Officer",
              department: "Executive",
              location: "San Francisco, CA",
              bio: "Former VP of Product with 15+ years scaling enterprise systems and developer platforms.",
              tags: ["Co-Founder", "Stanford MBA"],
              socialLinks: [
                { platform: "linkedin", url: "https://linkedin.com/" },
                { platform: "twitter", url: "https://twitter.com/" },
              ],
            },
            {
              name: "Marcus Vance",
              role: "Head of Design & Product",
              department: "Design",
              location: "London, UK",
              bio: "Pioneering design systems and immersive user interfaces for world-leading brands.",
              tags: ["Design Lead", "Ex-Apple"],
              socialLinks: [
                { platform: "linkedin", url: "https://linkedin.com/" },
                { platform: "github", url: "https://github.com/" },
              ],
            },
            {
              name: "Dr. Aris Thorne",
              role: "Chief Technology Officer",
              department: "Engineering",
              location: "Zurich, CH",
              bio: "Specialist in distributed consensus algorithms, high-throughput cloud architectures, and ML.",
              tags: ["PhD CS ETH", "Open Source"],
              socialLinks: [
                { platform: "github", url: "https://github.com/" },
                { platform: "email", url: "mailto:aris@example.com" },
              ],
            },
          ],
        },
      }),
  },
  {
    key: "team-spotlight",
    type: "team",
    label: "Team · Leader Spotlight + Roster",
    category: "Team",
    description:
      "Prominent executive leader spotlight paired with a secondary leadership roster grid.",
    create: () =>
      createSection("team", {
        data: {
          variant: "spotlight-featured",
          eyebrow: "OUR LEADERSHIP",
          heading: "Driven by principles, guided by experience.",
          intro:
            "Direct stewardship from our founding partners and domain experts.",
          badge: "Founder-Led Organization",
          columns: 3,
          mobileColumns: 1,
          members: [
            {
              name: "Alexandra Sterling",
              role: "Founding Partner & Managing Director",
              department: "Global Leadership",
              location: "New York, NY",
              bio: "Over two decades directing capital allocation, digital transformation, and organizational strategy across Fortune 500 enterprises.",
              tags: ["Founding Partner", "Harvard Law", "Board Advisor"],
              socialLinks: [
                { platform: "linkedin", url: "https://linkedin.com/" },
                { platform: "email", url: "mailto:alexandra@example.com" },
              ],
            },
            {
              name: "Julian Chen",
              role: "Partner, Infrastructure",
              department: "Engineering",
              location: "Singapore",
              bio: "Directing global cloud scaling and cybersecurity frameworks.",
              socialLinks: [
                { platform: "linkedin", url: "https://linkedin.com/" },
              ],
            },
            {
              name: "Sofia Morales",
              role: "Partner, Creative Direction",
              department: "Design Studio",
              location: "Madrid, ES",
              bio: "Leading award-winning brand transformations and identity systems.",
              socialLinks: [
                { platform: "twitter", url: "https://twitter.com/" },
              ],
            },
            {
              name: "Liam O'Connor",
              role: "Partner, Client Solutions",
              department: "Advisory",
              location: "Dublin, IE",
              bio: "Overseeing enterprise delivery and strategic client roadmaps.",
              socialLinks: [
                { platform: "linkedin", url: "https://linkedin.com/" },
              ],
            },
          ],
        },
      }),
  },
  {
    key: "team-editorial",
    type: "team",
    label: "Team · Minimal Architectural Roster",
    category: "Team",
    description:
      "Swiss architectural minimalist roster with indexed rows and smooth hover animations.",
    create: () =>
      createSection("team", {
        data: {
          variant: "minimal-editorial",
          eyebrow: "STUDIO ROSTER",
          heading: "Architects of the modern web.",
          intro: "An agile collective of specialized craftspeople.",
          badge: "Global Studio",
          columns: 3,
          mobileColumns: 1,
          members: [
            {
              name: "David Kim",
              role: "Principal Systems Architect",
              department: "Core Systems",
              location: "Seoul / Remote",
              bio: "Designing resilient backend engines and ultra-low latency streaming APIs.",
              tags: ["Rust", "Distributed DB"],
              socialLinks: [{ platform: "github", url: "https://github.com/" }],
            },
            {
              name: "Camille Dubois",
              role: "Creative Technologist",
              department: "Interactive",
              location: "Paris, FR",
              bio: "Crafting WebGL shaders, micro-animations, and fluid interactive 3D spaces.",
              tags: ["Three.js", "Creative Dev"],
              socialLinks: [
                { platform: "twitter", url: "https://twitter.com/" },
              ],
            },
            {
              name: "Mateo Rossi",
              role: "Lead Product Designer",
              department: "UI / UX",
              location: "Milan, IT",
              bio: "Shaping intuitive workflows for complex data dashboards and analytical tools.",
              tags: ["Design Systems"],
              socialLinks: [
                { platform: "linkedin", url: "https://linkedin.com/" },
              ],
            },
          ],
        },
      }),
  },
  {
    key: "team-glass",
    type: "team",
    label: "Team · Cinematic Glass Overlay",
    category: "Team",
    description:
      "Cinematic portrait cards with glowing gradient vignettes and frosted glass slide-up sheets.",
    create: () =>
      createSection("team", {
        settings: { background: "surface" },
        data: {
          variant: "glass-overlay",
          eyebrow: "SPECIALIZED TALENT",
          heading: "Passionate creators and deep domain experts.",
          intro:
            "Hover over any team member to explore their background, focus, and channels.",
          badge: "Full-Stack Excellence",
          columns: 3,
          mobileColumns: 1,
          members: [
            {
              name: "Dr. Maya Patel",
              role: "Head of Artificial Intelligence",
              department: "Research & AI",
              location: "Boston, MA",
              bio: "Leading frontier model fine-tuning, agentic workflows, and semantic search.",
              tags: ["PhD MIT", "NeurIPS Author"],
              socialLinks: [
                { platform: "linkedin", url: "https://linkedin.com/" },
                { platform: "github", url: "https://github.com/" },
              ],
            },
            {
              name: "Oliver Wright",
              role: "VP of Product Strategy",
              department: "Product",
              location: "Austin, TX",
              bio: "Translating customer pain points into high-velocity product execution roadmaps.",
              tags: ["Ex-Stripe", "Y Combinator Alum"],
              socialLinks: [
                { platform: "linkedin", url: "https://linkedin.com/" },
                { platform: "twitter", url: "https://twitter.com/" },
              ],
            },
            {
              name: "Hana Takahashi",
              role: "Director of Brand Design",
              department: "Brand & Motion",
              location: "Tokyo, JP",
              bio: "Elevating brand experiences through kinetic typography and thoughtful minimalism.",
              tags: ["Tokyo TDC Winner", "Brand Lead"],
              socialLinks: [
                { platform: "twitter", url: "https://twitter.com/" },
                { platform: "linkedin", url: "https://linkedin.com/" },
              ],
            },
          ],
        },
      }),
  },
  {
    key: "team",
    type: "team",
    label: "Team · Simple 3 Columns",
    category: "Team",
    description: "Classic 3 people cards with role and photo.",
    create: () => createSection("team"),
  },
  {
    key: "carousel-cards",
    type: "carousel",
    label: "Carousel · Multi-Cards Slider",
    category: "Carousel",
    description:
      "Interactive slider with card elevation, dot indicators, and chevron navigation.",
    create: () =>
      createSection("carousel", {
        data: {
          variant: "cards",
          eyebrow: "OUR CAPABILITIES",
          heading: "Engineered for excellence.",
          intro:
            "Explore what makes our platform and services the industry benchmark.",
          badge: "Interactive Slider",
          autoPlay: false,
          interval: 5,
          showArrows: true,
          showDots: true,
          slides: [
            {
              title: "Autonomous Agentic Pipelines",
              subtitle: "Artificial Intelligence",
              description:
                "Self-healing workflows that execute complex tasks reliably in enterprise environments.",
              badge: "ENTERPRISE",
              button: { label: "Explore Platform", href: "/services" },
            },
            {
              title: "Microsecond Edge Computing",
              subtitle: "Infrastructure",
              description:
                "Deploy globally distributed logic within 50ms of your end users with zero cold starts.",
              badge: "INFRASTRUCTURE",
              button: { label: "View Architecture", href: "/services" },
            },
            {
              title: "Fluid Design Systems",
              subtitle: "User Interface",
              description:
                "Harmonious token architecture supporting dynamic dark modes and micro-interactions.",
              badge: "DESIGN",
              button: { label: "Design Guide", href: "/portfolio" },
            },
          ],
        },
      }),
  },
  {
    key: "carousel-hero",
    type: "carousel",
    label: "Carousel · Cinematic Hero Slider",
    category: "Carousel",
    description:
      "Full-width hero banner slider with rich dark overlays and call-to-actions.",
    create: () =>
      createSection("carousel", {
        data: {
          variant: "hero-slider",
          autoPlay: true,
          interval: 6,
          showArrows: true,
          showDots: true,
          pauseOnHover: true,
          slides: [
            {
              title: "Crafting digital experiences that transform industries.",
              subtitle: "Global Product Studio",
              description:
                "We partner with visionary founders and global enterprises to design, build, and scale world-class software.",
              badge: "2026 BENCHMARK",
              image: {
                url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1800&auto=format&fit=crop&q=80",
                alt: "Global digital technology studio and innovation lab",
              },
              button: { label: "Start a Project", href: "/contact" },
              secondaryButton: { label: "Our Portfolio", href: "/portfolio" },
            },
            {
              title: "High-throughput cloud systems built for resilience.",
              subtitle: "Infrastructure Excellence",
              description:
                "Architecting cloud foundations that withstand mission-critical scale with zero downtime.",
              badge: "CLOUD PLATFORMS",
              image: {
                url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1800&auto=format&fit=crop&q=80",
                alt: "Cloud infrastructure and data network",
              },
              button: { label: "Explore Solutions", href: "/services" },
              secondaryButton: {
                label: "Read Case Studies",
                href: "/portfolio",
              },
            },
            {
              title: "Autonomous AI agents architected for enterprise scale.",
              subtitle: "Next-Gen Intelligence",
              description:
                "Harness modern foundation models to automate intricate enterprise workflows with continuous evaluation.",
              badge: "AI PLATFORM",
              image: {
                url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1800&auto=format&fit=crop&q=80",
                alt: "Futuristic digital intelligence architecture",
              },
              button: { label: "Discover AI Stack", href: "/services" },
              secondaryButton: { label: "Documentation", href: "/portfolio" },
            },
          ],
        },
      }),
  },
  {
    key: "carousel-showcase",
    type: "carousel",
    label: "Carousel · 3D Showcase Focus",
    category: "Carousel",
    description:
      "Perspective 3D active focus card showcase with counter and navigation.",
    create: () =>
      createSection("carousel", {
        data: {
          variant: "showcase",
          eyebrow: "FEATURED WORK",
          heading: "Spotlight on Innovation",
          intro:
            "Click or swipe through our marquee case studies and products.",
          slides: [
            {
              title: "Aether AI Analytics",
              badge: "FINTECH",
              description:
                "Real-time semantic risk analysis for institutional portfolio managers.",
              button: { label: "Case Study", href: "/portfolio" },
            },
            {
              title: "Vanguard Design System",
              badge: "DESIGN SYSTEM",
              description:
                "140+ accessible UI components powering 8 product verticals.",
              button: { label: "View System", href: "/portfolio" },
            },
            {
              title: "Krypton Cloud Engine",
              badge: "INFRASTRUCTURE",
              description:
                "Distributed message broker handling 40M requests/sec.",
              button: { label: "Deep Dive", href: "/portfolio" },
            },
          ],
        },
      }),
  },
  {
    key: "carousel-editorial",
    type: "carousel",
    label: "Carousel · Minimal Editorial Slide Deck",
    category: "Carousel",
    description:
      "Swiss split editorial slide deck with active slide lines and prominent typography.",
    create: () =>
      createSection("carousel", {
        data: {
          variant: "minimal-editorial",
          eyebrow: "STRATEGIC PILLARS",
          slides: [
            {
              title: "Precision in every interaction and pixel.",
              subtitle: "Pillar 01 — Quality",
              badge: "CRAFT",
              description:
                "We don't settle for minimum viable. We build software that feels intuitive, robust, and delightful.",
              button: { label: "Our Philosophy", href: "/about" },
            },
            {
              title: "Speed without sacrificing architectural integrity.",
              subtitle: "Pillar 02 — Velocity",
              badge: "EXECUTION",
              description:
                "Continuous deployment and automated testing pipelines to ship value rapidly and safely.",
              button: { label: "Our Process", href: "/about" },
            },
            {
              title: "Long-term partnership and dedicated ownership.",
              subtitle: "Pillar 03 — Stewardship",
              badge: "PARTNERSHIP",
              description:
                "We work alongside your leadership team as embedded architects, not disconnected vendors.",
              button: { label: "Contact Partners", href: "/contact" },
            },
          ],
        },
      }),
  },
  {
    key: "carousel-image-gallery",
    type: "carousel",
    label: "Images Carousel · Full Visual Gallery",
    category: "Carousel",
    description:
      "Cinematic full-frame photo showcase with thumbnail navigation bar and overlay captions.",
    create: () =>
      createSection("carousel", {
        data: {
          variant: "image-gallery",
          eyebrow: "VISUAL PORTFOLIO",
          heading: "Captured in Precision",
          intro:
            "Explore our latest flagship spatial architecture and product releases.",
          imageAspect: "16:9",
          showThumbnails: true,
          showArrows: true,
          showDots: false,
          autoPlay: true,
          interval: 6,
          slides: [
            {
              title: "Nordic Minimalist Headquarters",
              caption:
                "Architectural design with floor-to-ceiling glass and sustainably harvested Scandinavian timber.",
              badge: "ARCHITECTURE",
              image: {
                url: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&auto=format&fit=crop&q=80",
                alt: "Modern minimalist workspace",
              },
              button: { label: "View Case Study", href: "/work" },
            },
            {
              title: "Next-Gen Quantum Hardware Lab",
              caption:
                "Sub-Kelvin cryogenic compute testing facilities operating at high coherence thresholds.",
              badge: "DEEP TECH",
              image: {
                url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1600&auto=format&fit=crop&q=80",
                alt: "Quantum hardware laboratory",
              },
              button: { label: "Lab Overview", href: "/work" },
            },
            {
              title: "Spatial Interactive Experiences",
              caption:
                "Zero-latency multi-user interactive canvas designed for precision engineering teams.",
              badge: "INTERFACE",
              image: {
                url: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1600&auto=format&fit=crop&q=80",
                alt: "Cybernetic high-tech display",
              },
              button: { label: "Explore Interface", href: "/work" },
            },
            {
              title: "Sustainable Urban Ecosystems",
              caption:
                "Carbon-negative commercial campus powered by geothermal and photovoltaic arrays.",
              badge: "ENERGY",
              image: {
                url: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=1600&auto=format&fit=crop&q=80",
                alt: "Green modern architecture",
              },
              button: { label: "Sustainability Report", href: "/work" },
            },
          ],
        },
      }),
  },
  {
    key: "carousel-image-strip",
    type: "carousel",
    label: "Images Carousel · Multi-Image Filmstrip",
    category: "Carousel",
    description:
      "Continuous multi-column photography filmstrip reel for project works and showcases.",
    create: () =>
      createSection("carousel", {
        data: {
          variant: "image-strip",
          eyebrow: "FEATURED WORK",
          heading: "Crafted for global visionaries",
          columns: 3,
          imageAspect: "4:3",
          showArrows: true,
          showDots: true,
          slides: [
            {
              title: "Autonomous Fleet OS",
              subtitle: "01 / Mobility",
              caption: "Real-time edge compute telemetry and mission control.",
              badge: "AUTONOMOUS",
              image: {
                url: "https://images.unsplash.com/photo-1508974239320-0a029497e820?w=1000&auto=format&fit=crop&q=80",
                alt: "Autonomous tech system",
              },
            },
            {
              title: "Fintech Core Engine",
              subtitle: "02 / Platform",
              caption:
                "High-frequency global settlement ledger processing 100k TPS.",
              badge: "FINANCE",
              image: {
                url: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=1000&auto=format&fit=crop&q=80",
                alt: "Fintech analytics",
              },
            },
            {
              title: "Biotech Genomics Suite",
              subtitle: "03 / Research",
              caption: "AI-accelerated protein folding simulations.",
              badge: "GENOMICS",
              image: {
                url: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1000&auto=format&fit=crop&q=80",
                alt: "Biotech research suite",
              },
            },
            {
              title: "Satellite Orbit Mesh",
              subtitle: "04 / Aerospace",
              caption: "Laser inter-satellite communication constellations.",
              badge: "AEROSPACE",
              image: {
                url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1000&auto=format&fit=crop&q=80",
                alt: "Satellite orbit network",
              },
            },
          ],
        },
      }),
  },
  {
    key: "carousel-image-coverflow",
    type: "carousel",
    label: "Images Carousel · 3D Coverflow Reel",
    category: "Carousel",
    description:
      "3D perspective coverflow deck focusing on high-impact visual artwork and photography.",
    create: () =>
      createSection("carousel", {
        data: {
          variant: "image-coverflow",
          eyebrow: "GALLERY PERSPECTIVE",
          heading: "Spatial 3D Gallery",
          imageAspect: "16:9",
          slides: [
            {
              title: "Spatial Compute Studio",
              subtitle: "Tokyo, Japan",
              badge: "STUDIO",
              image: {
                url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80",
                alt: "Atmospheric landscape and studio",
              },
            },
            {
              title: "Modernist Monolith",
              subtitle: "Reykjavik, Iceland",
              badge: "ARCHITECTURE",
              image: {
                url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&auto=format&fit=crop&q=80",
                alt: "Modernist architecture",
              },
            },
            {
              title: "Design Laboratory",
              subtitle: "Zurich, Switzerland",
              badge: "RESEARCH",
              image: {
                url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1200&auto=format&fit=crop&q=80",
                alt: "Design laboratory",
              },
            },
          ],
        },
      }),
  },
  {
    key: "marquee-ticker",
    type: "marquee",
    label: "Marquee · Bold Infinite Ticker",
    category: "Marquee",
    description:
      "Continuous typographic scroll with star separators and speed controls.",
    create: () =>
      createSection("marquee", {
        data: {
          variant: "ticker-text",
          speed: "normal",
          direction: "left",
          pauseOnHover: true,
          gradientFades: true,
          fontSize: "large",
          items: [
            { text: "GLOBAL RESILIENCE", badge: "99.999%" },
            { text: "ENTERPRISE SECURITY", badge: "SOC2" },
            { text: "AI & ML PLATFORMS" },
            { text: "ZERO COLD STARTS", badge: "EDGE" },
            { text: "24/7 DEDICATED SUPPORT" },
          ],
        },
      }),
  },
  {
    key: "marquee-cards",
    type: "marquee",
    label: "Marquee · Streaming Feature Cards",
    category: "Marquee",
    description:
      "Streaming continuous stream of feature cards and capability pills.",
    create: () =>
      createSection("marquee", {
        data: {
          variant: "cards-stream",
          eyebrow: "LIVE CAPABILITIES",
          heading: "Continuously streaming infrastructure",
          speed: "normal",
          direction: "left",
          pauseOnHover: true,
          gradientFades: true,
          items: [
            {
              text: "Cloud Automation",
              subtext: "Self-healing Kubernetes clusters",
              badge: "INFRA",
              icon: "cloud",
            },
            {
              text: "Frontier AI Models",
              subtext: "Low-latency streaming inferences",
              badge: "INTELLIGENCE",
              icon: "sparkles",
            },
            {
              text: "Design Token System",
              subtext: "Unified multi-platform consistency",
              badge: "UX",
              icon: "tools",
            },
            {
              text: "High-Throughput APIs",
              subtext: "< 5ms response time globally",
              badge: "SCALE",
              icon: "bolt",
            },
          ],
        },
      }),
  },
  {
    key: "marquee-pills",
    type: "marquee",
    label: "Marquee · Glowing Capability Badges",
    category: "Marquee",
    description:
      "Streaming badge pills for tech stack, certifications, and capabilities.",
    create: () =>
      createSection("marquee", {
        data: {
          variant: "pill-badges",
          speed: "slow",
          direction: "left",
          pauseOnHover: true,
          gradientFades: true,
          items: [
            { text: "TypeScript / Node.js", icon: "code" },
            { text: "React & Next.js", icon: "layers" },
            { text: "Kubernetes & Docker", icon: "cloud" },
            { text: "PostgreSQL & Redis", icon: "box" },
            { text: "GraphQL & REST", icon: "cloud" },
            { text: "Tailwind & Design Tokens", icon: "tools" },
            {
              text: "SOC2 & GDPR Compliant",
              badge: "CERTIFIED",
              icon: "shield",
            },
          ],
        },
      }),
  },
  {
    key: "marquee-dual",
    type: "marquee",
    label: "Marquee · Dual Opposite Streams",
    category: "Marquee",
    description:
      "Two stacked opposite-direction streaming tracks for dynamic layered movement.",
    create: () =>
      createSection("marquee", {
        data: {
          variant: "dual-directional",
          speed: "normal",
          direction: "left",
          pauseOnHover: true,
          gradientFades: true,
          fontSize: "medium",
          items: [
            { text: "PRECISION CRAFT", badge: "DESIGN" },
            { text: "ZERO DOWNTIME", badge: "RELIABILITY" },
            { text: "INSTANT SCALING", badge: "CLOUD" },
            { text: "WORLD-CLASS TALENT", badge: "TEAM" },
          ],
          secondaryItems: [
            { text: "AI & ML WORKFLOWS", badge: "AUTOMATION" },
            { text: "GLOBAL NETWORK", badge: "EDGE" },
            { text: "CLIENT-FIRST PHILOSOPHY", badge: "TRUST" },
            { text: "CONTINUOUS INNOVATION", badge: "FUTURE" },
          ],
        },
      }),
  },
  ...CONTACT_HEADER_PRESETS.map((preset): SectionPreset => ({
    key: preset.key,
    type: "header",
    label: preset.label,
    category: "Header",
    description: preset.description,
    create: () => createSection("header", { data: preset.data() }),
  })),
  ...CARDS_PRESETS.map((preset): SectionPreset => ({
    key: preset.key,
    type: "cards",
    label: preset.label,
    category: "Cards",
    description: preset.description,
    create: () => createSection("cards", { data: preset.data() }),
  })),
  ...HERO_SLIDER_PRESETS.map((preset): SectionPreset => ({
    key: preset.key,
    type: "hero",
    label: preset.label,
    category: "Hero",
    description: preset.description,
    create: () => createSection("hero", { data: preset.data() }),
  })),
  ...GALLERY_PRESETS.map((preset): SectionPreset => ({
    key: preset.key,
    type: "gallery",
    label: preset.label,
    category: "Portfolio",
    description: preset.description,
    create: () => createSection("gallery", { data: preset.data() }),
  })),
  ...SHOWCASE_PRESETS.map((preset): SectionPreset => ({
    key: preset.key,
    type: "showcase",
    label: preset.label,
    category: "Showcase",
    description: preset.description,
    create: () => createSection("showcase", { data: preset.data() }),
  })),
  ...AUTH_PRESETS.map((preset): SectionPreset => ({
    key: preset.key,
    type: "auth",
    label: preset.label,
    category: "Auth",
    description: preset.description,
    create: () =>
      createSection("auth", {
        data: preset.data(),
        settings: { spacing: "none", ...preset.settings },
      }),
  })),
  ...SUPPORT_TICKETS_PRESETS.map((preset): SectionPreset => ({
    key: preset.key,
    type: "support_tickets",
    label: preset.label,
    category: "Support",
    description: preset.description,
    create: () => createSection("support_tickets", { data: { ...SUPPORT_TICKETS_DEFAULTS, ...preset.data, variant: preset.variant } }),
  })),
  ...SUPPORT_PORTAL_PRESETS.map((preset): SectionPreset => ({
    key: preset.key,
    type: "support_portal",
    label: preset.label,
    category: "Support",
    description: preset.description,
    create: () => createSection("support_portal", { data: { ...SUPPORT_PORTAL_DEFAULTS, variant: preset.variant } }),
  })),
  {
    key: "booking-split",
    type: "booking",
    label: "Booking calendar: side by side",
    category: "Appointments",
    description: "Month calendar beside the open times. Visitors sign in only to book.",
    create: () => createSection("booking", { data: { ...BOOKING_DEFAULTS } }),
  },
  {
    key: "booking-stacked",
    type: "booking",
    label: "Booking calendar: stacked",
    category: "Appointments",
    description: "Calendar above the times in one narrow column.",
    create: () => createSection("booking", { data: { ...BOOKING_DEFAULTS, variant: "stacked" } }),
  },
  {
    key: "rooms-cards",
    type: "rooms",
    label: "Room booking: cards",
    category: "Rooms",
    description: "Dates and guests on top, then a card for each room type with photo, facilities and prices.",
    create: () => createSection("rooms", { data: { ...ROOMS_DEFAULTS } }),
  },
  {
    key: "rooms-rows",
    type: "rooms",
    label: "Room booking: wide rows",
    category: "Rooms",
    description: "One wide row per room type, photo on the left and prices on the right.",
    create: () => createSection("rooms", { data: { ...ROOMS_DEFAULTS, variant: "rows" } }),
  },  {
    key: "rooms-gallery",
    type: "rooms",
    label: "Room booking: photo gallery",
    category: "Rooms",
    description: "Big room photos with arrows and a price badge on each photo. Good for resorts.",
    create: () => createSection("rooms", { data: { ...ROOMS_DEFAULTS, variant: "gallery" } }),
  },
  {
    key: "rooms-compact",
    type: "rooms",
    label: "Room booking: compact list",
    category: "Rooms",
    description: "One slim line per room with both prices and the + and − buttons. Quick to scan.",
    create: () => createSection("rooms", { data: { ...ROOMS_DEFAULTS, variant: "compact" } }),
  },
  {
    key: "rooms-engine",
    type: "rooms",
    label: "Room booking: booking engine",
    category: "Rooms",
    description: "Rooms on the left and a summary box on the right that stays in view, like big booking sites.",
    create: () => createSection("rooms", { data: { ...ROOMS_DEFAULTS, variant: "engine", filterPosition: "top" } }),
  },
  {
    key: "rooms-luxury",
    type: "rooms",
    label: "Room booking: luxury",
    category: "Rooms",
    description: "Large photos alternating left and right, with elegant headings. For premium hotels.",
    create: () => createSection("rooms", { data: { ...ROOMS_DEFAULTS, variant: "luxury", heading: "Our rooms & suites" } }),
  },
  {
    key: "rooms-dark",
    type: "rooms",
    label: "Room booking: dark elegant",
    category: "Rooms",
    description: "Dark background with gold details, for a boutique or night feel.",
    create: () => createSection("rooms", { data: { ...ROOMS_DEFAULTS, variant: "dark" } }),
  },

  {
    key: "room-search-bar",
    type: "room_search",
    label: "Room search bar: plain",
    category: "Rooms",
    description: "Check-in, check-out, guests and a button in a bar. Opens the Room booking page.",
    create: () => createSection("room_search", { data: { ...ROOM_SEARCH_DEFAULTS } }),
  },
  {
    key: "room-search-card",
    type: "room_search",
    label: "Room search bar: card",
    category: "Rooms",
    description: "The same search in a card with a heading, for a page band.",
    create: () => createSection("room_search", { data: { ...ROOM_SEARCH_DEFAULTS, variant: "card", text: "Best rates when you book here." } }),
  },  {
    key: "room-search-photo",
    type: "room_search",
    label: "Room search bar: on a photo",
    category: "Rooms",
    description: "A big hotel photo with the heading and the search box on top, like a hero.",
    create: () =>
      createSection("room_search", {
        data: {
          ...ROOM_SEARCH_DEFAULTS,
          variant: "photo",
          heading: "Your stay starts here",
          text: "Pick your dates to see free rooms and today's prices.",
          backgroundImage: { url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600&auto=format&fit=crop&q=80", alt: "Hotel with a pool" },
        },
      }),
  },
  {
    key: "room-search-slim",
    type: "room_search",
    label: "Room search bar: slim one line",
    category: "Rooms",
    description: "A single thin search line, for just under the header.",
    create: () => createSection("room_search", { data: { ...ROOM_SEARCH_DEFAULTS, variant: "slim", heading: "" } }),
  },

  {
    key: "language-switcher-dropdown",
    type: "language_switcher",
    label: "Language switcher: dropdown",
    category: "Languages",
    description: "A 🌐 English ▾ button that opens the list of languages.",
    create: () => createSection("language_switcher", { data: { ...LANGUAGE_SWITCHER_DEFAULTS } }),
  },
  {
    key: "language-switcher-inline",
    type: "language_switcher",
    label: "Language switcher: side by side",
    category: "Languages",
    description: "Every language in a row: English | हिन्दी | മലയാളം.",
    create: () => createSection("language_switcher", { data: { ...LANGUAGE_SWITCHER_DEFAULTS, variant: "inline" } }),
  },
  {
    key: "support-track-light",
    type: "support_track",
    label: "Track my tickets: light",
    category: "Support",
    description: "\"Already raised a ticket?\" with a button to My tickets.",
    create: () => createSection("support_track", { data: { ...SUPPORT_TRACK_DEFAULTS } }),
  },
  {
    key: "support-track-brand",
    type: "support_track",
    label: "Track my tickets: brand colour",
    category: "Support",
    description: "The same band in your brand colour.",
    create: () => createSection("support_track", { data: { ...SUPPORT_TRACK_DEFAULTS, variant: "brand" } }),
  },
  ...ACCOUNT_PRESETS.map((preset): SectionPreset => ({
    key: preset.key,
    type: "account",
    label: preset.label,
    category: "Account",
    description: preset.description,
    create: () => createSection("account", { data: accountData(preset.variant, preset.overrides) }),
  })),
  {
    key: "blog-vintage-journal",
    type: "blog",
    label: "Blog · Vintage Journal (Cutting Room)",
    category: "Blog",
    description:
      "Editorial cinema journal with featured widescreen hero post, 3-column articles grid, and inbox newsletter strip.",
    create: () =>
      createSection("blog", {
        data: {
          variant: "vintage-journal",
          eyebrow: "THE VINTAGE REELS BLOG",
          title: "Notes from the cutting room",
          italicTitle: "cutting room",
          categories: ["ALL", "TRENDS", "GUIDES", "CRAFT"],
          showNewsletterCard: true,
          newsletterTitle: "Get new articles in your inbox",
          newsletterPlaceholder: "Your email address",
          newsletterButtonText: "SUBSCRIBE",
          posts: [
            {
              id: "post-1",
              title: "Why vintage looks are back in music videos",
              slug: "/blog/why-vintage-looks-are-back",
              excerpt: "The resurgence of warm halation, 16mm grain, and authentic analog lenses in modern chart-topping visuals.",
              coverImage: {
                url: "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1200&q=80",
                alt: "Concert stage lights with audience",
              },
              category: "TRENDS",
              authorName: "Vintage Reels",
              date: "Spring 2026",
              readTime: "4 MIN READ",
              featured: true,
            },
            {
              id: "post-2",
              title: "How to plan a brand film in five steps",
              slug: "/blog/how-to-plan-a-brand-film",
              excerpt: "A simple plan that keeps your shoot on time and on budget.",
              coverImage: {
                url: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80",
                alt: "Artisanal espresso coffee cup",
              },
              category: "GUIDE",
              authorName: "Vintage Reels",
              date: "Spring 2026",
              readTime: "5 MIN",
            },
            {
              id: "post-3",
              title: "Getting the film look with digital cameras",
              slug: "/blog/getting-the-film-look",
              excerpt: "Lenses, light and grading choices that make digital feel like film.",
              coverImage: {
                url: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=80",
                alt: "Cinema theatre projector light",
              },
              category: "CRAFT",
              authorName: "Vintage Reels",
              date: "Spring 2026",
              readTime: "6 MIN",
            },
            {
              id: "post-4",
              title: "Seven questions to ask your wedding filmmaker",
              slug: "/blog/seven-questions-wedding-filmmaker",
              excerpt: "What to check before you book, from style to delivery time.",
              coverImage: {
                url: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80",
                alt: "Sunlit meadow and pine trees",
              },
              category: "GUIDE",
              authorName: "Vintage Reels",
              date: "Spring 2026",
              readTime: "4 MIN",
            },
            {
              id: "post-5",
              title: "Why vintage looks are back in music videos",
              slug: "/blog/why-vintage-looks-are-back",
              excerpt: "Grain, light leaks and 4:3 frames are everywhere again.",
              coverImage: {
                url: "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1000&q=80",
                alt: "Music video stage lighting",
              },
              category: "TRENDS",
              authorName: "Vintage Reels",
              date: "Spring 2026",
              readTime: "4 MIN",
            },
            {
              id: "post-6",
              title: "Inside our colour suite",
              slug: "/blog/inside-our-colour-suite",
              excerpt: "How one grade turns everyday footage into a memory. [Article to write.]",
              coverImage: {
                url: "https://images.unsplash.com/photo-1495578942200-c5f5d2137def?auto=format&fit=crop&w=1000&q=80",
                alt: "Studio brick wall texture",
              },
              category: "CRAFT",
              authorName: "Vintage Reels",
              date: "Spring 2026",
              readTime: "3 MIN",
            },
            {
              id: "post-7",
              title: "Short-form films that feel like cinema",
              slug: "/blog/short-form-films-cinema",
              excerpt: "Making reels and shorts with a big-screen look. [Article to write.]",
              coverImage: {
                url: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1000&q=80",
                alt: "Director with vintage camera on tripod",
              },
              category: "TRENDS",
              authorName: "Vintage Reels",
              date: "Spring 2026",
              readTime: "5 MIN",
            },
          ],
        },
      }),
  },
  {
    key: "blog-cards-grid",
    type: "blog",
    label: "Blog Cards Grid",
    category: "Blog",
    description:
      "Responsive 3-column blog card grid with category pills, cover media, and read time.",
    create: () => createSection("blog"),
  },
  {
    key: "blog-inset-cards",
    type: "blog",
    label: "Blog · Inset cards",
    category: "Blog",
    description: "Soft cards with an inset photo, coloured category, bold title, short excerpt and a Read article link.",
    create: () => createSection("blog", { data: insetBlogData() }),
  },
  {
    key: "shop-product-list",
    type: "products",
    label: "Product list · Classic grid",
    category: "Shop",
    description: "Balanced cards with rounded images, search, and category filters.",
    create: () => createSection("products", { data: { cartLoginPromptVariant: "soft-card" } }),
  },
  {
    key: "shop-product-list-editorial",
    type: "products",
    label: "Product list · Filter sidebar",
    category: "Shop",
    description: "A catalogue with search, categories, and sorting in a dedicated sidebar.",
    create: () => createSection("products", { data: { design: "editorial", layout: "grid-2", cartLoginPromptVariant: "minimal" } }),
  },
  {
    key: "shop-product-list-compact",
    type: "products",
    label: "Product list · Compact",
    category: "Shop",
    description: "A denser catalogue that fits more products on screen.",
    create: () => createSection("products", { data: { design: "compact", layout: "grid-3", cartLoginPromptVariant: "glass" } }),
  },
  {
    key: "shop-product-list-showcase",
    type: "products",
    label: "Product list · Marketplace",
    category: "Shop",
    description: "A storefront toolbar above modern image-led product cards.",
    create: () => createSection("products", { data: { design: "showcase", layout: "grid-3", cartLoginPromptVariant: "split" } }),
  },
  {
    key: "shop-product-list-rows",
    type: "products",
    label: "Product list · Photo rows",
    category: "Shop",
    description: "One product per row: photo on the left, name and description, price and buttons on the right. Products without a photo show a plain row.",
    create: () =>
      createSection("products", {
        data: { design: "rows", title: "Our offerings", subtitle: "Choose an item and add it to your cart.", showSort: false, cartLoginPromptVariant: "soft-card" },
      }),
  },
  {
    key: "shop-product-list-booking",
    type: "products",
    label: "Product list · Booking list",
    category: "Shop",
    description: "Rows with a photo, price and Book button beside a booking form (name, birth star, date, count, Add to cart), like a pooja page.",
    create: () =>
      createSection("products", {
        // The form words are stored, so the Languages page translates them with the rest of the page.
        data: { design: "booking", eyebrow: "", title: "Poojas & offerings", subtitle: "Choose an offering and book it in your name and star.", booking: { ...BOOKING_FORM_DEFAULTS } },
      }),
  },
  {
    key: "shop-product-list-menu",
    type: "products",
    label: "Product list · Price menu",
    category: "Shop",
    description: "A price list: small round photo, name, dotted line and price, with a short description under each item.",
    create: () =>
      createSection("products", {
        data: { design: "menu", title: "Price list", subtitle: "", showSearch: false, showSort: false, cartLoginPromptVariant: "minimal" },
      }),
  },
  {
    key: "shop-product-detail",
    type: "product_detail",
    label: "Product detail · Split",
    category: "Shop",
    description: "A familiar two-column product page with gallery and purchase choices.",
    create: () => createSection("product_detail"),
  },
  {
    key: "shop-product-detail-gallery",
    type: "product_detail",
    label: "Product detail · Thumbnail rail",
    category: "Shop",
    description: "Vertical thumbnails, a large photo, and a sticky purchase card.",
    create: () => createSection("product_detail", { data: { design: "gallery-focus" } }),
  },
  {
    key: "shop-product-detail-editorial",
    type: "product_detail",
    label: "Product detail · Centered showcase",
    category: "Shop",
    description: "A centred title and price, a wide photo, then options and description in cards.",
    create: () => createSection("product_detail", { data: { design: "editorial" } }),
  },
  {
    key: "shop-product-detail-compact",
    type: "product_detail",
    label: "Product detail · Quick view card",
    category: "Shop",
    description: "Everything in one compact card: photo on the left, choices on the right.",
    create: () => createSection("product_detail", { data: { design: "compact" } }),
  },
  {
    key: "shop-product-detail-accordion",
    type: "product_detail",
    label: "Product detail · Folding details",
    category: "Shop",
    description: "Photos with thumbnails, a sticky buying column, and description and policies in folding rows.",
    create: () => createSection("product_detail", { data: { design: "accordion" } }),
  },
  {
    key: "shop-product-detail-showroom",
    type: "product_detail",
    label: "Product detail · Showroom",
    category: "Shop",
    description: "A tall photo, bold buy panel, shop promises band, and buy buttons that stay on screen on phones.",
    create: () => createSection("product_detail", { data: { design: "showroom" } }),
  },
  {
    key: "shop-product-detail-boutique",
    type: "product_detail",
    label: "Product detail · Boutique",
    category: "Shop",
    description: "Quiet and spacious: a large display title, underlined options, square buttons and folding details.",
    create: () => createSection("product_detail", { data: { design: "boutique" } }),
  },
  {
    key: "blog-detail-minimalist-editorial",
    type: "blog_detail",
    label: "Blog Detail · Minimalist Editorial",
    category: "Blog",
    description:
      "Centered modern header, large rounded hero image, sticky social share, clean typography.",
    create: () =>
      createSection("blog_detail", {
        data: {
          design: "minimalist-editorial",
          title: "The influence of modern architecture",
          subtitle:
            "An exploration into how minimalist silhouettes and brutalist honesty redefine contemporary spaces.",
          category: "Design",
          date: "July 21, 2024",
          authorName: "Jakob Gronberg",
          authorRole: "Lead Architectural Designer",
          readTime: "12 Min",
          coverImage: {
            url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=80",
            alt: "Modern architecture skyscrapers",
          },
        },
      }),
  },
  {
    key: "blog-detail-split-hero",
    type: "blog_detail",
    label: "Blog Detail · Split Hero Banner",
    category: "Blog",
    description:
      "Dual-column hero header with title and author on left and featured image frame on right.",
    create: () =>
      createSection("blog_detail", {
        data: {
          design: "split-hero",
          title: "Crafting scalable design systems for modern teams",
          subtitle:
            "How consistent tokens, modular architecture, and documentation transform product velocity.",
          category: "Systems",
          date: "August 10, 2024",
          authorName: "Maya Lin",
          authorRole: "Head of Design",
          readTime: "9 Min",
          coverImage: {
            url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
            alt: "Design work",
          },
        },
      }),
  },
  {
    key: "blog-detail-immersive-dark",
    type: "blog_detail",
    label: "Blog Detail · Immersive Dark Mode",
    category: "Blog",
    description:
      "Dramatic full-width dark hero with atmospheric ambient glow, contrast typography, and reading column.",
    create: () =>
      createSection("blog_detail", {
        data: {
          design: "immersive-dark",
          title: "Building next-generation distributed systems",
          subtitle:
            "A deep dive into latency mitigation, consensus algorithms, and zero-downtime deployments.",
          category: "Engineering",
          date: "September 04, 2024",
          authorName: "Marcus Vance",
          authorRole: "Principal Systems Architect",
          readTime: "14 Min",
          coverImage: {
            url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80",
            alt: "Hardware circuit tech",
          },
        },
      }),
  },
  {
    key: "blog-detail-magazine-classic",
    type: "blog_detail",
    label: "Blog Detail · Magazine Classic Gazette",
    category: "Blog",
    description:
      "Refined serif print editorial aesthetic with author sidebar and structured two-column layout.",
    create: () =>
      createSection("blog_detail", {
        data: {
          design: "magazine-classic",
          title: "The vanishing art of contemplative long-form journalism",
          subtitle:
            "Why depth, pacing, and editorial integrity matter more than ever in an era of micro-attention.",
          category: "Journalism",
          date: "October 02, 2024",
          authorName: "Clara Kensington",
          authorRole: "Senior Editor",
          readTime: "16 Min",
          coverImage: {
            url: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80",
            alt: "Vintage printing and reading",
          },
        },
      }),
  },
  {
    key: "blog-detail-newsletter-tech",
    type: "blog_detail",
    label: "Blog Detail · Substack / Newsletter Style",
    category: "Blog",
    description:
      "Creator profile header, read time, callout boxes, and bottom newsletter subscribe box.",
    create: () =>
      createSection("blog_detail", {
        data: {
          design: "newsletter-tech",
          title: "The founder's playbook for zero-to-one product growth",
          subtitle:
            "The metrics that actually matter before product-market fit, and the vanity metrics to ignore.",
          category: "Startups",
          date: "September 18, 2024",
          authorName: "Alex Rivera",
          authorRole: "Product Strategist",
          readTime: "7 Min",
          coverImage: {
            url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
            alt: "Analytics and strategy",
          },
        },
      }),
  },
  {
    key: "blog-detail-floating-card",
    type: "blog_detail",
    label: "Blog Detail · Modernist Floating Card",
    category: "Blog",
    description:
      "Wide cover image hero with the article header card floating and overlapping upward.",
    create: () =>
      createSection("blog_detail", {
        data: {
          design: "floating-card",
          title: "Urban sanctuaries: Reclaiming quiet in dense metropolises",
          subtitle:
            "How biophilic architecture and sound dampening materials create mental breathing room.",
          category: "Urbanism",
          date: "August 28, 2024",
          authorName: "Elena Rostova",
          authorRole: "Urban Researcher",
          readTime: "11 Min",
          coverImage: {
            url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80",
            alt: "Urban landscape",
          },
        },
      }),
  },
  {
    key: "blog-detail-sticky-sidebar",
    type: "blog_detail",
    label: "Blog Detail · Sticky Table of Contents",
    category: "Blog",
    description:
      "Modern publication layout with sticky outline TOC, author bio widget, and share widget.",
    create: () =>
      createSection("blog_detail", {
        data: {
          design: "sticky-sidebar",
          title: "Comprehensive guide to sustainable web performance",
          subtitle:
            "Optimizing bundle budgets, server response latency, and carbon footprint for modern web apps.",
          category: "Engineering",
          date: "July 30, 2024",
          authorName: "David Zhao",
          authorRole: "Frontend Architect",
          readTime: "13 Min",
          coverImage: {
            url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
            alt: "Code and performance",
          },
        },
      }),
  },
  {
    key: "blog-detail-swiss-brutalist",
    type: "blog_detail",
    label: "Blog Detail · Swiss Brutalist Grid",
    category: "Blog",
    description:
      "High-contrast 1px border grid, tabular metadata, clean typography, and numbered blocks.",
    create: () =>
      createSection("blog_detail", {
        data: {
          design: "swiss-brutalist",
          title: "OBJECTIVE FORM: THE SWISS TYPOGRAPHIC LEGACY",
          subtitle:
            "ANALYZING MAX BILL, JOSEF MÜLLER-BROCKMANN, AND THE MATHEMATICAL FOUNDATIONS OF GRID SYSTEMS.",
          category: "TYPOGRAPHY",
          date: "JUNE 22, 2024",
          authorName: "HANS WEBER",
          authorRole: "GRAPHIC THEORIST",
          readTime: "10 MIN",
          coverImage: {
            url: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80",
            alt: "Geometric graphic art",
          },
        },
      }),
  },
  {
    key: "blog-detail-visual-story",
    type: "blog_detail",
    label: "Blog Detail · Cinematic Photo Essay",
    category: "Blog",
    description:
      "Panoramic media hero with overlay, oversized statement quotes, and storytelling rhythm.",
    create: () =>
      createSection("blog_detail", {
        data: {
          design: "visual-story",
          title: "Chasing the midnight sun across the Arctic archipelago",
          subtitle:
            "When the horizon never sleeps, time bends into an endless golden hour of light, ice, and silence.",
          category: "Expeditions",
          date: "August 14, 2024",
          authorName: "Soren Lindqvist",
          authorRole: "Documentary Photographer",
          readTime: "8 Min",
          coverImage: {
            url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80",
            alt: "Nordic coast landscape",
          },
        },
      }),
  },
  {
    key: "blog-detail-glassmorphism-deck",
    type: "blog_detail",
    label: "Blog Detail · Glassmorphism Card Deck",
    category: "Blog",
    description:
      "Translucent frosted glass card container with subtle ambient glow and sleek floating elements.",
    create: () =>
      createSection("blog_detail", {
        data: {
          design: "glassmorphism-deck",
          title: "Spatial interfaces and the future of human computing",
          subtitle:
            "How depth, physics, and ambient illumination are replacing traditional flat UI paradigms.",
          category: "Future Tech",
          date: "September 29, 2024",
          authorName: "Aria Thorne",
          authorRole: "Spatial Designer",
          readTime: "9 Min",
          coverImage: {
            url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
            alt: "Abstract glass and light",
          },
        },
      }),
  },
];
