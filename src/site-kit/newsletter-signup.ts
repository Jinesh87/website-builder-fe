/**
 * Marks a newsletter signup form. On a published site the runtime (static-runtime.js) posts forms
 * with this attribute to the website's newsletter endpoint; its value says which box it came from.
 */
export type NewsletterSource = "footer" | "section" | "blog";

export function newsletterFormProps(source: NewsletterSource): { "data-wb-newsletter": NewsletterSource } {
  return { "data-wb-newsletter": source };
}
