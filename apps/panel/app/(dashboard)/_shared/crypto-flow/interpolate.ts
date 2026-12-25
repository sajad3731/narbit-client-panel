/**
 * Fills `{{name}}` placeholders in an i18n template. Unknown keys are left
 * verbatim so a missing param is visible instead of silently blank.
 */
export function interpolate(
  template: string,
  params: Record<string, string | number>
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    return params[key]?.toString() ?? `{{${key}}}`;
  });
}
