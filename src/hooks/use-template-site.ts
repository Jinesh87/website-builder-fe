import { useEffect, useMemo, useState } from "react";
import { loadTemplateImageReplacements, type TemplateImageReplacements } from "../api/template-images.ts";
import { replaceImageUrls } from "../site-kit/template-image-replace.ts";
import { getTemplateKey, getTemplateSite } from "../site-kit/templates/index.ts";
import type { SiteData } from "../site-kit/types.ts";

/**
 * A built-in template's site from code, with the pictures Super Admin replaced. Until the replacements
 * load (or if they can't), the code's own pictures are shown. Null id or unknown template: null.
 */
export function useTemplateSite(templateIdOrKey: string | null): SiteData | null {
  const [replacements, setReplacements] = useState<TemplateImageReplacements | null>(null);
  useEffect(() => {
    if (!templateIdOrKey) return;
    let cancelled = false;
    loadTemplateImageReplacements()
      .then((next) => !cancelled && setReplacements(next))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [templateIdOrKey]);

  return useMemo(() => {
    const site = templateIdOrKey ? getTemplateSite(templateIdOrKey) : null;
    const key = templateIdOrKey ? getTemplateKey(templateIdOrKey) : null;
    const forTemplate = key ? replacements?.[key] : undefined;
    return site && forTemplate ? replaceImageUrls(site, forTemplate) : site;
  }, [templateIdOrKey, replacements]);
}
