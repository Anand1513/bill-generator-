/**
 * Formats a date string (YYYY-MM-DD or any ISO string) into "12 August 2026"
 */
export function formatLongDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    // If already formatted like "12 August 2026", return as is
    if (/^\d{1,2}\s+[A-Za-z]+\s+\d{4}$/.test(dateStr.trim())) {
      return dateStr.trim();
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
      return dateStr;
    }
    const day = d.getDate();
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  } catch {
    return dateStr;
  }
}
