/**
 * Generates a unique ID using crypto.randomUUID() with a fallback
 * to timestamp + random string for environments where crypto is unavailable.
 *
 * @returns {string} A unique identifier string
 */
export function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
