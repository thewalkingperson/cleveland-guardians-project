"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getMealReferenceId } from "@/lib/meal-utils";

async function fetchParentRecipes(userId: string) {
  const res = await fetch(`/api/parent/recipes?userId=${userId}`);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

async function deleteRecipe(recipeId: string) {
  const res = await fetch(`/api/meals/${recipeId}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || "Failed to delete recipe");
  }
  return res.json();
}

export default function ParentRecipesPage() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: recipes, isLoading } = useQuery({
    queryKey: ["parentRecipes", userId],
    queryFn: () => fetchParentRecipes(userId!),
    enabled: !!userId,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteRecipe,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["parentRecipes", userId] });
      setDeletingId(null);
    },
    onError: (error: Error) => {
      alert(error.message || "Failed to delete recipe");
      setDeletingId(null);
    },
  });

  const handleDelete = async (recipeId: string) => {
    if (!confirm("Are you sure you want to delete this recipe? This action cannot be undone.")) {
      return;
    }
    setDeletingId(recipeId);
    deleteMutation.mutate(recipeId);
  };

  const pendingCount = recipes?.filter((r: any) => r.status === "PENDING").length || 0;
  const approvedCount = recipes?.filter((r: any) => r.status === "APPROVED").length || 0;
  const rejectedCount = recipes?.filter((r: any) => r.status === "REJECTED").length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Your Recipes</h1>
            <p className="mt-2 text-lg text-gray-600">
              View all your submitted recipes and their approval status
            </p>
          </div>
          <Link href="/dashboard/parent/submit">
            <Button size="lg">Submit New Recipe</Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid gap-6 sm:grid-cols-4">
          <Card className="border-l-4 border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Pending</CardTitle>
                <span className="text-2xl">⏳</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-600">{pendingCount}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Approved</CardTitle>
                <span className="text-2xl">✅</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{approvedCount}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500 bg-gradient-to-br from-red-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Rejected</CardTitle>
                <span className="text-2xl">❌</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">{rejectedCount}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Total Recipes</CardTitle>
                <span className="text-2xl">📊</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{recipes?.length || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Recipes List */}
        {isLoading ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              Loading your recipes...
            </CardContent>
          </Card>
        ) : recipes?.length > 0 ? (
          <div className="space-y-4">
            {recipes.map((recipe: any) => {
              const ingredients = JSON.parse(recipe.ingredients || "[]");
              return (
                <Card
                  key={recipe.id}
                  className={`border-l-4 transition-all hover:shadow-lg ${
                    recipe.status === "APPROVED"
                      ? "border-l-green-500 bg-gradient-to-br from-green-50 to-white"
                      : recipe.status === "PENDING"
                      ? "border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-white"
                      : "border-l-red-500 bg-gradient-to-br from-red-50 to-white"
                  }`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">👨‍🍳</span>
                          <div>
                            <div className="flex items-center gap-2">
                              <CardTitle className="text-xl">{recipe.mealName}</CardTitle>
                              <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-mono font-semibold text-gray-700">
                                {getMealReferenceId(recipe.id)}
                              </span>
                            </div>
                            <CardDescription className="mt-1">
                              Submitted on {format(new Date(recipe.createdAt), "MMM d, yyyy 'at' h:mm a")}
                            </CardDescription>
                          </div>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-4 py-2 text-sm font-medium ${
                          recipe.status === "APPROVED"
                            ? "bg-green-100 text-green-800"
                            : recipe.status === "PENDING"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {recipe.status}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {recipe.description && (
                      <div>
                        <div className="mb-1 text-sm font-medium text-gray-900">Description</div>
                        <p className="text-sm text-gray-700">{recipe.description}</p>
                      </div>
                    )}

                    <div>
                      <div className="mb-2 text-sm font-medium text-gray-900">
                        Ingredients ({ingredients.length})
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {ingredients.map((ing: string, idx: number) => (
                          <span
                            key={idx}
                            className="rounded-full bg-white px-3 py-1 text-xs font-medium text-gray-700 shadow-sm"
                          >
                            {ing}
                          </span>
                        ))}
                      </div>
                    </div>

                    {recipe.recipe && (
                      <div>
                        <div className="mb-1 text-sm font-medium text-gray-900">Full Recipe</div>
                        <p className="whitespace-pre-wrap text-sm text-gray-700 line-clamp-4">
                          {recipe.recipe}
                        </p>
                      </div>
                    )}

                    {recipe.cookingInstructions && (
                      <div>
                        <div className="mb-1 text-sm font-medium text-gray-900">Cooking Instructions</div>
                        <p className="whitespace-pre-wrap text-sm text-gray-700 line-clamp-3">
                          {recipe.cookingInstructions}
                        </p>
                      </div>
                    )}

                    {recipe.calories && (
                      <div className="grid grid-cols-4 gap-3 rounded-lg bg-white p-4 shadow-sm">
                        <div className="text-center">
                          <div className="text-lg font-bold text-blue-600">
                            {recipe.calories.toFixed(0)}
                          </div>
                          <div className="text-xs text-gray-600">Calories</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-green-600">
                            {recipe.protein?.toFixed(0) || "N/A"}g
                          </div>
                          <div className="text-xs text-gray-600">Protein</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-orange-600">
                            {recipe.carbs?.toFixed(0) || "N/A"}g
                          </div>
                          <div className="text-xs text-gray-600">Carbs</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-purple-600">
                            {recipe.fat?.toFixed(0) || "N/A"}g
                          </div>
                          <div className="text-xs text-gray-600">Fat</div>
                        </div>
                      </div>
                    )}

                    {recipe.nutritionistNotes && (
                      <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
                        <div className="mb-1 text-sm font-medium text-blue-900">
                          💡 Nutritionist Feedback
                        </div>
                        <div className="text-sm text-blue-800">{recipe.nutritionistNotes}</div>
                      </div>
                    )}

                    <div className="flex justify-end pt-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(recipe.id)}
                        disabled={deletingId === recipe.id}
                      >
                        {deletingId === recipe.id ? "Deleting..." : "Delete"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <span className="text-5xl mb-3 block">👨‍🍳</span>
              <p className="text-lg font-medium text-gray-900">No recipes submitted yet</p>
              <p className="mt-2 text-sm text-gray-600">
                Share your favorite family recipes with your player!
              </p>
              <Link href="/dashboard/parent/submit" className="mt-4 inline-block">
                <Button>Submit Your First Recipe</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

