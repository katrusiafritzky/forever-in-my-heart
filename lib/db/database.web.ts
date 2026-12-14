/** Web builds use AsyncStorage-backed voice metadata — not SQLite. */
export async function getDatabase(): Promise<never> {
  throw new Error('SQLite is not available on web in this app build.');
}