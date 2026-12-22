import { LanguageMenuPreview, useSiteLanguagesPreview } from "../language-preview.tsx";
import { SectionShell } from "../primitives.tsx";
import type { SectionOf } from "../types.ts";

const CSS = `
.wb-lang-block { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; }
.wb-lang-block.is-left { justify-content: flex-start; }
.wb-lang-block.is-center { justify-content: center; }
.wb-lang-block.is-right { justify-content: flex-end; }
.wb-lang-block-heading { margin: 0; font-size: .95rem; font-weight: 600; opacity: .8; }
.wb-lang-block-hint { margin: 0; font-size: .85rem; opacity: .6; }
.wb-section:has(.wb-lang-slot:empty) { display: none; }
`;

/**
 * "Language switcher" block. On the live site the page's language script fills the empty slot
 * (live-language-switcher.ts); without extra languages the slot stays empty and the block hides itself.
 * The editor draws a preview from the site's languages instead.
 */
export default function LanguageSwitcherSection({ section }: { section: SectionOf<"language_switcher"> }) {
  const data = section.data;
  const languages = useSiteLanguagesPreview();
  const variant = data.variant === "inline" ? "inline" : "dropdown";
  const label = data.label === "code" ? "code" : "name";
  const icon = data.icon !== false;
  const align = data.align ?? "center";
  return (
    <SectionShell sectionId={section.id} settings={section.settings} className="wb-language-switcher" label={data.heading || "Language"}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className={`wb-lang-block is-${align}`}>
        {data.heading && <p className="wb-lang-block-heading">{data.heading}</p>}
        <div className="wb-lang-slot" data-wb-lang-slot="" data-variant={variant} data-label={label} data-icon={icon ? "1" : "0"}>
          {languages && languages.length > 0 && (
            <LanguageMenuPreview languages={languages} variant={variant} label={label} icon={icon} />
          )}
          {languages && languages.length === 0 && (
            <p className="wb-lang-block-hint">Language menu: shows once your website has extra languages (Website → Languages).</p>
          )}
        </div>
      </div>
    </SectionShell>
  );
}
