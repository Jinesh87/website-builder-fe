import type { CampaignContent } from "../../api/newsletter.ts";

/** Roughly how the newsletter looks in an inbox; mirrors the backend's newsletter-emails.ts layout. */
export default function NewsletterPreview({ content, siteName }: { content: CampaignContent; siteName: string }) {
  const paragraphs = content.body
    .trim()
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  const showButton = Boolean(content.buttonLabel?.trim() && content.buttonUrl?.trim());
  return (
    <div className="rounded-xl border border-line bg-[#f3f4f6] p-4">
      <p className="mb-3 truncate text-xs text-ink-muted">
        <span className="font-medium text-ink">Subject:</span> {content.subject.trim() || "(no subject yet)"}
      </p>
      <div className="overflow-hidden rounded-lg border border-[#e3e5ea] bg-white font-sans text-[#1a1d23]">
        <p className="px-6 pt-5 text-sm font-bold">{siteName}</p>
        {content.imageUrl && <img src={content.imageUrl} alt="" className="mx-6 mt-4 block w-[calc(100%-3rem)] rounded-md" />}
        <div className="px-6 pt-4 pb-2">
          {content.heading?.trim() && <h1 className="mb-3 text-lg leading-snug font-bold text-[#111827]">{content.heading}</h1>}
          {paragraphs.length > 0 ? (
            paragraphs.map((text, index) => (
              <p key={index} className="mb-3 text-sm leading-relaxed whitespace-pre-line text-[#1f2937]">
                {text}
              </p>
            ))
          ) : (
            <p className="mb-3 text-sm text-[#9ca3af]">Your message shows here.</p>
          )}
          {showButton && (
            <span className="mt-1 mb-4 inline-block rounded-md bg-[#111827] px-5 py-2.5 text-sm font-bold text-white">
              {content.buttonLabel}
            </span>
          )}
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] leading-relaxed text-[#7a8090]">
        You're receiving this because you subscribed on {siteName}.
        <br />
        <span className="underline">Unsubscribe</span>
      </p>
    </div>
  );
}
