interface NutritionData {
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
  allergens?: string[];
}

export async function fetchNutritionData(
  ingredients: string[]
): Promise<NutritionData | null> {
  const apiId = process.env.NUTRITION_API_ID;
  const apiKey = process.env.NUTRITION_API_KEY;
  const apiUrl = process.env.NUTRITION_API_URL;

  if (!apiId || !apiKey || !apiUrl) {
    console.warn("Nutrition API credentials not configured");
    return null;
  }

  try {
    // Format ingredients for Edamam API
    const response = await fetch(
      `${apiUrl}?app_id=${apiId}&app_key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: "Meal",
          ingr: ingredients,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    // Extract nutrition data from Edamam response
    const nutrition = data.totalNutrients || {};
    
    return {
      calories: nutrition.ENERC_KCAL?.quantity || 0,
      protein: nutrition.PROCNT?.quantity || 0,
      carbs: nutrition.CHOCDF?.quantity || 0,
      fat: nutrition.FAT?.quantity || 0,
      fiber: nutrition.FIBTG?.quantity || 0,
      sugar: nutrition.SUGAR?.quantity || 0,
      sodium: nutrition.NA?.quantity || 0,
      allergens: data.allergies || [],
    };
  } catch (error) {
    console.error("Error fetching nutrition data:", error);
    return null;
  }
}

