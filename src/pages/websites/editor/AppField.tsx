import type { SiteAppSettings, ThemeSettings } from "../../../site-kit/index.ts";
import { CheckboxField, ColorField, FormGroup, ImageField, TextField } from "./fields.tsx";

type Props = { theme: ThemeSettings; onChange: (theme: ThemeSettings) => void };

/** Saves the owner's answer to "Do you also want this as a phone app?". */
export function withAppAnswer(theme: ThemeSettings, enabled: boolean): ThemeSettings {
  return { ...theme, app: { ...theme.app, enabled } };
}

/**
 * Site settings: phone app (installable PWA). Only shown for sites made from a template the Super Admin
 * marked "Offer phone app". Goes live on publish.
 */
export function AppField({ theme, onChange }: Props) {
  const app = theme.app;
  const setApp = (patch: Partial<SiteAppSettings>) => onChange({ ...theme, app: { enabled: false, ...app, ...patch } });

  if (!app) {
    return (
      <FormGroup title="Phone app" description="Customers can install this website on their phone like an app, with its own icon.">
        <p className="text-ed-sm text-ed-ink-muted">Do you also want this website as a phone app?</p>
        <div className="flex gap-2">
          <button type="button" className="h-8 rounded-ed bg-ed-accent px-3 text-ed-sm font-medium text-white" onClick={() => onChange(withAppAnswer(theme, true))}>
            Yes, make it an app
          </button>
          <button type="button" className="h-8 rounded-ed border border-ed-border px-3 text-ed-sm" onClick={() => onChange(withAppAnswer(theme, false))}>
            No
          </button>
        </div>
      </FormGroup>
    );
  }

  return (
    <FormGroup
      title="Phone app"
      description="Customers can install this website on their phone like an app. Changes show on the live site after you publish."
    >
      <CheckboxField
        label="Let customers install this website as an app"
        checked={app.enabled}
        onChange={(enabled) => setApp({ enabled })}
        hint="Android: an “Install” button. iPhone: a hint to tap Share, then “Add to Home Screen”. Needs HTTPS (subdomains have it; check custom domains)."
      />
      {app.enabled && (
        <>
          <TextField
            label="App name"
            value={app.name ?? ""}
            maxLength={45}
            placeholder="Business name"
            onChange={(name) => setApp({ name })}
            hint="Leave empty to use the business name."
          />
          <TextField
            label="Name under the icon"
            value={app.shortName ?? ""}
            maxLength={12}
            placeholder="Up to 12 letters"
            onChange={(shortName) => setApp({ shortName })}
            hint="Short name shown on the home screen. Empty uses the app name."
          />
          <ImageField
            label="App icon"
            value={app.icon?.url ? app.icon : undefined}
            optional
            onChange={(icon) => setApp({ icon: icon?.url ? { url: icon.url, alt: "" } : undefined })}
            dimensionHint="Square PNG, 512 × 512 px"
            hint="Leave empty to use the favicon, then the logo."
          />
          <ColorField
            label="App colour"
            value={app.themeColor || undefined}
            fallback={theme.colors.primary}
            onChange={(themeColor) => setApp({ themeColor })}
            hint="Colour of the phone's top bar. Empty uses the theme's main colour."
          />
          <CheckboxField
            label="Show the “Install app” button on the site"
            checked={app.installButton !== false}
            onChange={(installButton) => setApp({ installButton })}
          />
        </>
      )}
    </FormGroup>
  );
}
