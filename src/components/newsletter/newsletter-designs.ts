import type { CampaignContent, NewsletterDesign } from "../../api/newsletter.ts";

export type DesignInfo = {
  id: NewsletterDesign;
  label: string;
  description: string;
  /** Sample text a new newsletter in this design starts with. */
  starter: CampaignContent;
};

const blank: CampaignContent = {
  design: "newsletter",
  subject: "",
  heading: "",
  body: "",
  imageUrl: null,
  buttonLabel: "",
  buttonUrl: "",
  couponCode: "",
  eventDetails: "",
  customHtml: "",
};

/** The custom HTML example links here; starting from it swaps in the website's own address. */
export const STARTER_LINK = "https://your-website.example";

const CUSTOM_STARTER = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f4f4f5;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:8px;">
          <tr><td style="padding:32px;">
            <h1 style="margin:0 0 16px;font-size:24px;color:#111827;">Your heading</h1>
            <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#374151;">Paste your own email HTML here, or edit this example. The preview shows exactly what subscribers get.</p>
            <a href="${STARTER_LINK}" style="display:inline-block;padding:12px 24px;background:#111827;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:bold;">Visit our website</a>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>
`;

export const EMPTY_CONTENT = blank;

export const DESIGNS: DesignInfo[] = [
  {
    id: "newsletter",
    label: "Newsletter",
    description: "Heading, picture, your news and a button.",
    starter: {
      ...blank,
      subject: "What's new this month",
      heading: "Here's what's new",
      body: "Hi there,\n\nThanks for being part of our community. Here's what we've been working on this month.\n\nWrite your news here. Leave an empty line between paragraphs.",
      buttonLabel: "Visit our website",
    },
  },
  {
    id: "personal",
    label: "Personal letter",
    description: "Looks like a normal email from you: just text and a link. More likely to reach the main inbox.",
    starter: {
      ...blank,
      design: "personal",
      subject: "A quick note from us",
      body: "Hi,\n\nJust wanted to share a quick update with you.\n\nWrite your message here, the way you'd write to a friend or regular customer. Leave an empty line between paragraphs.",
      buttonLabel: "See what's new",
    },
  },
  {
    id: "promotion",
    label: "Promotion / offer",
    description: "A big offer line, a coupon code box and a Shop now button.",
    starter: {
      ...blank,
      design: "promotion",
      subject: "A special offer just for you",
      heading: "Flat 20% off this weekend",
      body: "As a thank-you for subscribing, enjoy 20% off everything in our store. Hurry, the offer ends Sunday night.",
      couponCode: "SAVE20",
      buttonLabel: "Shop now",
    },
  },
  {
    id: "announcement",
    label: "Announcement",
    description: "A short notice with the heading in a highlighted band.",
    starter: {
      ...blank,
      design: "announcement",
      subject: "An update from us",
      heading: "We have new opening hours",
      body: "From next Monday we're open 9 am to 8 pm, every day of the week.\n\nThank you for your support. We look forward to seeing you.",
    },
  },
  {
    id: "event",
    label: "Event / festival greeting",
    description: "A picture, the greeting, a date-and-place line and your message.",
    starter: {
      ...blank,
      design: "event",
      subject: "You're invited",
      heading: "Happy Onam from all of us!",
      body: "Wishing you and your family a joyful Onam. Drop by our store to celebrate with us.",
      eventDetails: "Sat, 6 Sep · 10 am to 6 pm · Our store",
      buttonLabel: "Get directions",
    },
  },
  {
    id: "custom",
    label: "Custom HTML",
    description: "Paste or upload your own email HTML. We add the unsubscribe link and remove anything unsafe.",
    starter: { ...blank, design: "custom", subject: "", customHtml: CUSTOM_STARTER },
  },
];

export function designLabel(design: string): string {
  return DESIGNS.find((item) => item.id === design)?.label ?? "Newsletter";
}

/** Just the email's content from a newsletter or template, with empty text for blanks (for the editor's inputs). */
export function contentOf(source: CampaignContent): CampaignContent {
  return {
    design: source.design ?? "newsletter",
    subject: source.subject,
    heading: source.heading ?? "",
    body: source.body,
    imageUrl: source.imageUrl,
    buttonLabel: source.buttonLabel ?? "",
    buttonUrl: source.buttonUrl ?? "",
    couponCode: source.couponCode ?? "",
    eventDetails: source.eventDetails ?? "",
    customHtml: source.customHtml ?? "",
  };
}
