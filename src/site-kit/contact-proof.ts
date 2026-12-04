// Same anti-bot check as the published site: loads window.wbContactProof (a no-op on the server).
import "../features/site-export/contact-guard-runtime.js";

type ContactProofApi = { prime: (url: string) => void; take: (url: string) => Promise<string | null> };

function guard(): ContactProofApi | null {
  return typeof window === "undefined" ? null : ((window as unknown as { wbContactProof?: ContactProofApi }).wbContactProof ?? null);
}

/** Starts the check early, when someone begins filling the form. */
export function primeContactProof(url: string | null): void {
  if (url) guard()?.prime(url);
}

/** The payload with the solved check added as `_wb_pow`, when it could run. */
export async function withContactProof<T extends object>(url: string, payload: T): Promise<T & { _wb_pow?: string }> {
  const proof = (await guard()?.take(url)) ?? null;
  return proof ? { ...payload, _wb_pow: proof } : payload;
}
