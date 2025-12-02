// Anonymous alias generator for La Chusma responses
// Maintains a counter to generate unique Anon1, Anon2, Anon3... aliases

let aliasCounter = 0;

/**
 * Generate a random anonymous alias in format Anon1, Anon2, etc.
 * Each call increments the counter to ensure unique sequential aliases
 */
export function generateAnonymousAlias(): string {
  aliasCounter++;
  return `Anon${aliasCounter}`;
}
