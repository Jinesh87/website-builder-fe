/** Icons of the help centre category tiles (support tickets section). */
const ICON = (path: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;

/** Help centre tile icons, picked from the category name. SUPPORT_TICKETS_SCRIPT draws live tiles from this table. */
export const TILE_ICONS: { words: string; svg: string }[] = [
  { words: "bill|pay|invoice|refund|price|charge|fee", svg: ICON('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>') },
  { words: "tech|bug|error|login|app|site|website|account", svg: ICON('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>') },
  { words: "deliver|ship|order|track|courier|dispatch", svg: ICON('<path d="M1 3h15v13H1zM16 8h4l3 3v5h-7z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>') },
  { words: "return|exchange|replace|warranty|repair", svg: ICON('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>') },
  { words: "book|appoint|schedule|slot", svg: ICON('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>') },
];
export const OTHER_TILE_ICON = ICON('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>');

export function tileIcon(name: string): string {
  const lower = name.toLowerCase();
  return TILE_ICONS.find((icon) => new RegExp(icon.words).test(lower))?.svg ?? OTHER_TILE_ICON;
}
