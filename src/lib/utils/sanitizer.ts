import DOMPurify from 'dompurify';

/**
 * Sanitiza entradas de HTML/Texto contra ataques de XSS (Cybersecurity Directive)
 */
export function sanitizeContent(htmlContent: string): string {
  if (!htmlContent) return '';
  if (typeof window === 'undefined') {
    // Server-side fallback safe escape
    return htmlContent
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
  return DOMPurify.sanitize(htmlContent, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'code', 'span', 'mark', 'del', 'ins'],
    ALLOWED_ATTR: ['href', 'target', 'class', 'style', 'rel']
  });
}
