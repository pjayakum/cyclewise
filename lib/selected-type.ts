/**
 * The user's PCOS type, remembered in this browser. Set by the quiz result
 * and by the type cards on /types.
 */
export const SELECTED_TYPE_STORAGE_KEY = "cyclewise:pcos-type";

export function saveSelectedType(id: string) {
  try {
    localStorage.setItem(SELECTED_TYPE_STORAGE_KEY, id);
  } catch {
    // Storage can be unavailable, e.g. blocked or full. Nothing else depends on it.
  }
}
