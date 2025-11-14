/**
 * Generate a readable meal reference ID from the database ID
 * Format: MEAL-XXXX (last 4 chars of the ID, uppercase)
 */
export function getMealReferenceId(mealId: string): string {
  // Take last 4 characters of the ID and make them uppercase
  const shortId = mealId.slice(-4).toUpperCase();
  return `MEAL-${shortId}`;
}

/**
 * Format meal ID for display
 */
export function formatMealId(mealId: string): string {
  return getMealReferenceId(mealId);
}

