/** Formats a duration as `m:ss`, e.g. `75` → `1:15`. */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

const SIZE_UNITS = ['B', 'KB', 'MB', 'GB'] as const;

/** Formats a byte count with a binary unit, e.g. `15660` → `15 KB`, `1572864` → `1.5 MB`. */
export function formatFileSize(bytes: number): string {
  let size = Math.max(0, bytes);
  let unit = 0;
  while (size >= 1024 && unit < SIZE_UNITS.length - 1) {
    size /= 1024;
    unit++;
  }
  const rounded = size >= 10 || unit === 0 ? Math.round(size) : Math.round(size * 10) / 10;
  return `${rounded} ${SIZE_UNITS[unit]}`;
}

/** Upper-case file extension without the dot, e.g. `report.pdf` → `PDF`. Empty if there is none. */
export function fileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  return dot > 0 ? fileName.slice(dot + 1).toUpperCase() : '';
}
