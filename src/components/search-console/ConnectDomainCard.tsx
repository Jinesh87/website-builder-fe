import { useState } from "react";
import { Check, Clock, Copy, ExternalLink, Link2 } from "lucide-react";
import { searchConsoleApi } from "../../api/search-console.ts";

const CONSOLE_URL = "https://search.google.com/search-console";

type Props = { websiteId: string; domain: string; connectEmail: string; onConnected: () => void };

/**
 * For a website on its own domain: the owner verifies the domain in their own Google Search Console and adds
 * our reporting email as a user. No password or key is shared; they can remove access any time.
 */
export default function ConnectDomainCard({ websiteId, domain, connectEmail, onConnected }: Props) {
  const [copied, setCopied] = useState(false);
  const [checking, setChecking] = useState(false);
  const bare = domain.replace(/^www\./, "");

  const copy = () =>
    navigator.clipboard.writeText(connectEmail).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });

  const check = () => {
    setChecking(true);
    searchConsoleApi
      .recheck(websiteId)
      .then(onConnected)
      .finally(() => setChecking(false));
  };

  const steps = [
    <>
      Open{" "}
      <a href={CONSOLE_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
        Google Search Console <ExternalLink className="size-3" aria-hidden />
      </a>{" "}
      with your Google account and click <b>Add property</b>.
    </>,
    <>
      Choose <b>Domain</b>, type <b>{bare}</b>, and add the TXT record Google shows you in your domain's DNS (where you bought the
      domain). Then click <b>Verify</b>.
    </>,
    <>
      Go to <b>Settings → Users and permissions → Add user</b>, paste the email below, choose <b>Full</b> and click <b>Add</b>.
    </>,
    <>Come back here and click <b>I've connected it</b>. Google's numbers can take 2–3 days to appear.</>,
  ];

  return (
    <section className="rounded-xl border border-brand/30 bg-surface p-5 shadow-xs">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
        <Link2 className="size-4 text-brand" aria-hidden /> Connect {bare} to see its Google numbers
      </h3>
      <p className="mt-1 text-sm text-ink-body">
        Your website uses its own domain, so Google keeps its numbers in your own Search Console. Give us read access once, and
        they show here automatically. No password or key needed, and you can remove access any time.
      </p>
      <ol className="mt-4 flex flex-col gap-2.5 text-sm text-ink-body">
        {steps.map((step, index) => (
          <li key={index} className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-semibold text-brand">{index + 1}</span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 flex gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
        <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          <b>Please note:</b> even after you connect, Google takes <b>2–3 days</b> to send the first numbers, and they are always 2–3 days
          behind. A new website may show 0 for a while until people start finding it on Google.
        </span>
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-line bg-canvas px-3 py-2">
        <code className="min-w-0 flex-1 break-all text-xs text-ink">{connectEmail}</code>
        <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:bg-canvas">
          {copied ? <Check className="size-3.5 text-green-600" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          {copied ? "Copied" : "Copy email"}
        </button>
      </div>
      <button
        type="button"
        onClick={check}
        disabled={checking}
        className="mt-4 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
      >
        {checking ? "Checking…" : "I've connected it"}
      </button>
    </section>
  );
}
