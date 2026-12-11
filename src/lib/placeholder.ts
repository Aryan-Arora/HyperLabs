/** True for unfilled content values written as `{{TODO: ...}}` (see AGENTS.md). */
export const isPlaceholder = (value: string | null | undefined): boolean =>
  !value || value.trim().startsWith('{{TODO');
