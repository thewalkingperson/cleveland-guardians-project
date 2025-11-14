"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQuery } from "@tanstack/react-query";
import { getMealReferenceId } from "@/lib/meal-utils";
import { format } from "date-fns";

async function fetchParentRecipes() {
  const res = await fetch("/api/player/parent-recipes");
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

export default function RequestMealPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [formData, setFormData] = useState({
    mealName: "",
    description: "",
    ingredients: "",
    recipe: "",
    cookingInstructions: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { data: parentRecipes = [], isLoading: recipesLoading } = useQuery({
    queryKey: ["parent-recipes"],
    queryFn: fetchParentRecipes,
  });

  const handleUseRecipe = async (recipe: any) => {
    if (!confirm(`Submit "${recipe.mealName}" directly to the chef? This meal will be auto-approved since it matches an approved parent recipe.`)) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const ingredients = JSON.parse(recipe.ingredients || "[]");
      
      const response = await fetch("/api/meals/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mealName: recipe.mealName,
          description: recipe.description || "",
          ingredients: ingredients,
          recipe: recipe.recipe || "",
          cookingInstructions: recipe.cookingInstructions || "",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to submit meal");
        setLoading(false);
        return;
      }

      // Show success message
      if (data.autoApproved) {
        alert("Meal submitted and auto-approved! It has been sent directly to the chef.");
      } else {
        alert("Meal submitted successfully! It will be reviewed by a nutritionist.");
      }

      // Redirect to dashboard
      router.push("/dashboard/player?submitted=true");
    } catch (err) {
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const ingredientsArray = formData.ingredients
        .split(",")
        .map((ing) => ing.trim())
        .filter(Boolean);

      const response = await fetch("/api/meals/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          ingredients: ingredientsArray,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to submit meal");
        setLoading(false);
        return;
      }

      // Show success message with auto-approval info
      if (data.autoApproved) {
        alert("Meal submitted and auto-approved! This meal matches an approved recipe from your linked parent, so it has been automatically approved and sent to the chef.");
      }

      router.push("/dashboard/player?submitted=true");
    } catch (err) {
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-gray-900">Request a Meal</h1>
          <p className="mt-2 text-lg text-gray-600">
            Submit a new meal request or use an approved recipe from your parents
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left Side: Approved Recipes from Parents */}
          <div>
            {parentRecipes.length > 0 ? (
              <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white">
                <CardHeader className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-t-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">👨‍👩‍👧</span>
                    <div>
                      <CardTitle className="text-white">Approved Recipes from Your Parents</CardTitle>
                      <CardDescription className="text-purple-100">
                        Select a recipe to submit directly to the chef (auto-approved)
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  {recipesLoading ? (
                    <div className="text-center text-gray-600 py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-2"></div>
                      Loading recipes...
                    </div>
                  ) : (
                    <div className="space-y-4 max-h-[calc(100vh-300px)] overflow-y-auto pr-2">
                      {parentRecipes.map((recipe: any) => {
                        const ingredients = JSON.parse(recipe.ingredients || "[]");
                        return (
                          <Card key={recipe.id} className="border-2 border-purple-200 bg-white shadow-md hover:shadow-lg transition-all">
                            <CardHeader className="pb-3">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <CardTitle className="text-xl">{recipe.mealName}</CardTitle>
                                    <span className="rounded-md bg-blue-100 border-2 border-blue-300 px-2 py-0.5 text-xs font-mono font-bold text-blue-700">
                                      {getMealReferenceId(recipe.id)}
                                    </span>
                                  </div>
                                  <CardDescription className="text-sm">
                                    👤 From {recipe.submittedBy.name} • 📅 {format(new Date(recipe.createdAt), "MMM d, yyyy")}
                                  </CardDescription>
                                </div>
                                <span className="rounded-full bg-green-100 border-2 border-green-300 px-3 py-1 text-xs font-semibold text-green-800">
                                  ✅ APPROVED
                                </span>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              {recipe.description && (
                                <div>
                                  <div className="mb-1 text-xs font-semibold text-gray-700">Description</div>
                                  <p className="text-sm text-gray-800 leading-relaxed">{recipe.description}</p>
                                </div>
                              )}
                              <div>
                                <div className="mb-2 text-xs font-semibold text-gray-700">Ingredients ({ingredients.length})</div>
                                <div className="flex flex-wrap gap-2">
                                  {ingredients.slice(0, 5).map((ing: string, idx: number) => (
                                    <span
                                      key={idx}
                                      className="rounded-full bg-purple-100 border border-purple-200 px-2.5 py-1 text-xs font-medium text-purple-800"
                                    >
                                      {ing}
                                    </span>
                                  ))}
                                  {ingredients.length > 5 && (
                                    <span className="rounded-full bg-gray-100 border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-700">
                                      +{ingredients.length - 5} more
                                    </span>
                                  )}
                                </div>
                              </div>
                              {recipe.calories && (
                                <div className="grid grid-cols-3 gap-2 rounded-lg bg-gradient-to-br from-green-50 to-green-100 p-3 border border-green-200">
                                  <div className="text-center">
                                    <div className="text-lg font-bold text-green-700">
                                      {recipe.calories.toFixed(0)}
                                    </div>
                                    <div className="text-xs text-gray-600">Calories</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-lg font-bold text-green-700">
                                      {recipe.protein?.toFixed(0) || "N/A"}g
                                    </div>
                                    <div className="text-xs text-gray-600">Protein</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-lg font-bold text-green-700">
                                      {recipe.carbs?.toFixed(0) || "N/A"}g
                                    </div>
                                    <div className="text-xs text-gray-600">Carbs</div>
                                  </div>
                                </div>
                              )}
                              <div className="pt-2 border-t border-gray-200">
                                <div className="mb-2 text-xs text-gray-500">
                                  Meal ID: <span className="font-mono font-semibold text-gray-700">{getMealReferenceId(recipe.id)}</span>
                                </div>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleUseRecipe(recipe)}
                                  disabled={loading}
                                  className="w-full border-2 border-purple-300 text-purple-700 hover:bg-purple-100 font-semibold"
                                >
                                  {loading ? "Submitting..." : "✅ Submit This Recipe (Auto-Approved)"}
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="border-2 border-gray-200">
                <CardHeader className="bg-gradient-to-r from-gray-100 to-gray-50">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">👨‍👩‍👧</span>
                    <div>
                      <CardTitle>Approved Recipes from Your Parents</CardTitle>
                      <CardDescription>
                        No approved recipes available from your linked parents
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="py-8">
                  <div className="text-center">
                    <span className="text-5xl mb-3 block">📭</span>
                    <p className="text-sm text-gray-600">
                      Once your parents submit recipes and they are approved, they will appear here.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Side: Request a Meal Form */}
          <div>
            <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
              <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-t-lg">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🍽️</span>
                  <div>
                    <CardTitle className="text-white">Create New Meal Request</CardTitle>
                    <CardDescription className="text-blue-100">
                      Submit a meal request or suggest a recipe
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="mealName" className="text-base font-semibold text-gray-900">
                      Meal Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="mealName"
                      value={formData.mealName}
                      onChange={(e) =>
                        setFormData({ ...formData, mealName: e.target.value })
                      }
                      placeholder="e.g., Grilled Chicken with Quinoa"
                      required
                      className="border-2"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-base font-semibold text-gray-900">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      placeholder="Brief description of the meal (e.g., High-protein meal perfect for game day)"
                      className="border-2"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ingredients" className="text-base font-semibold text-gray-900">
                      Ingredients (comma-separated) <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="ingredients"
                      value={formData.ingredients}
                      onChange={(e) =>
                        setFormData({ ...formData, ingredients: e.target.value })
                      }
                      placeholder="chicken breast, quinoa, olive oil, vegetables"
                      required
                      className="border-2"
                      rows={3}
                    />
                    <p className="text-xs text-gray-600 bg-blue-50 p-2 rounded border border-blue-200">
                      💡 Separate ingredients with commas. Nutrition data will be fetched automatically from our nutrition API.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="recipe" className="text-base font-semibold text-gray-900">
                      Full Recipe (Optional)
                    </Label>
                    <Textarea
                      id="recipe"
                      value={formData.recipe}
                      onChange={(e) =>
                        setFormData({ ...formData, recipe: e.target.value })
                      }
                      placeholder="Detailed recipe instructions..."
                      className="border-2"
                      rows={6}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cookingInstructions" className="text-base font-semibold text-gray-900">
                      Cooking Instructions (Optional)
                    </Label>
                    <Textarea
                      id="cookingInstructions"
                      value={formData.cookingInstructions}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          cookingInstructions: e.target.value,
                        })
                      }
                      placeholder="Step-by-step cooking instructions..."
                      className="border-2"
                      rows={4}
                    />
                  </div>

                  {error && (
                    <div className="rounded-md bg-red-50 border-2 border-red-200 p-4 text-sm text-red-700 font-medium">
                      ⚠️ {error}
                    </div>
                  )}

                  <div className="flex gap-4 pt-2">
                    <Button type="submit" disabled={loading} size="lg" className="flex-1">
                      {loading ? (
                        <>
                          <span className="animate-spin mr-2">⏳</span> Submitting...
                        </>
                      ) : (
                        <>
                          <span className="mr-2">📤</span> Submit Request
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.back()}
                      size="lg"
                      className="border-2"
                    >
                      Cancel
                    </Button>
                  </div>

                  <div className="rounded-lg bg-yellow-50 border-2 border-yellow-200 p-3">
                    <p className="text-xs text-yellow-800">
                      <span className="font-semibold">Note:</span> Your meal request will be reviewed by a nutritionist. If it matches an approved recipe from your linked parent, it will be auto-approved and sent directly to the chef.
                    </p>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

