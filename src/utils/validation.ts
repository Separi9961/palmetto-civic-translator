const CONTROL_CHARS_RE = /[\u0000-\u001f\u007f]/;
const STRICT_EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

/**
 * Validates and returns a strict https:// URL, or '' if the input uses
 * any other scheme (http:, javascript:, data:, etc.), embeds credentials,
 * contains control characters, or is malformed.
 */
export function sanitizeHttpsUrl(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || CONTROL_CHARS_RE.test(trimmed)) {
    return '';
  }

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol !== 'https:' ||
      !parsed.hostname ||
      parsed.username ||
      parsed.password
    ) {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

/**
 * Validates a plain email address for safe use in a mailto: link.
 * Rejects control characters, query-injection delimiters, and malformed values.
 */
export function sanitizeEmailAddress(raw: string | undefined): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || trimmed.length > 254 || CONTROL_CHARS_RE.test(trimmed)) {
    return '';
  }

  if (!STRICT_EMAIL_RE.test(trimmed)) {
    return '';
  }

  const [local, domain] = trimmed.split('@');
  if (
    !local ||
    !domain ||
    local.startsWith('.') ||
    local.endsWith('.') ||
    local.includes('..') ||
    domain.startsWith('.') ||
    domain.endsWith('.') ||
    domain.includes('..')
  ) {
    return '';
  }

  return trimmed;
}

/**
 * Sanitizes the contact_email column, allowing either a strict https://
 * web comment portal URL or a valid email address.
 */
export function sanitizeContactField(raw: string | undefined): string {
  const httpsUrl = sanitizeHttpsUrl(raw);
  if (httpsUrl) {
    return httpsUrl;
  }
  return sanitizeEmailAddress(raw);
}
