/** White-label brand — never surface upstream provider names in the UI. */
export const BRAND = {
  name: (import.meta.env.VITE_BRAND_NAME as string | undefined)?.trim() || 'CFA Forge',
  short: (import.meta.env.VITE_BRAND_SHORT as string | undefined)?.trim() || 'Forge',
  tagline: (import.meta.env.VITE_BRAND_TAGLINE as string | undefined)?.trim() || 'CFA Workspace',
  /** User-facing name for live curriculum sync */
  cloudLabel:
    (import.meta.env.VITE_CLOUD_LABEL as string | undefined)?.trim() || 'Cloud curriculum',
  supportEmail: (import.meta.env.VITE_SUPPORT_EMAIL as string | undefined)?.trim() || '',
};

export function documentTitle(page?: string) {
  return page ? `${page} · ${BRAND.name}` : BRAND.name;
}
