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

async function fetchPlayerMeals(userId: string) {
  const res = await fetch(`/api/player/meals?userId=${userId}`);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

async function deleteMeal(mealId: string) {
  const res = await fetch(`/api/meals/${mealId}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || "Failed to delete meal");
  }
  return res.json();
}

export default function PlayerMealsPage() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: meals, isLoading } = useQuery({
    queryKey: ["playerMeals", userId],
    queryFn: () => fetchPlayerMeals(userId!),
    enabled: !!userId,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMeal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["playerMeals", userId] });
      setDeletingId(null);
    },
    onError: (error: Error) => {
      alert(error.message || "Failed to delete meal");
      setDeletingId(null);
    },
  });

  const handleDelete = async (mealId: string) => {
    if (!confirm("Are you sure you want to delete this meal? This action cannot be undone.")) {
      return;
    }
    setDeletingId(mealId);
    deleteMutation.mutate(mealId);
  };

  const pendingCount = meals?.filter((m: any) => m.status === "PENDING").length || 0;
  const approvedCount = meals?.filter((m: any) => m.status === "APPROVED").length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">My Meals</h1>
            <p className="mt-2 text-lg text-gray-600">
              View all your meal requests and their status
            </p>
          </div>
          <Link href="/dashboard/player/request">
            <Button size="lg">Request New Meal</Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid gap-6 sm:grid-cols-3">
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

          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Total Meals</CardTitle>
                <span className="text-2xl">📊</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{meals?.length || 0}</div>
            </CardContent>
          </Card>
        </div>

        {/* Meals List */}
        {isLoading ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              Loading your meals...
            </CardContent>
          </Card>
        ) : meals?.length > 0 ? (
          <div className="space-y-4">
            {meals.map((meal: any) => {
              const ingredients = JSON.parse(meal.ingredients || "[]");
              return (
                <Card
                  key={meal.id}
                  className={`border-l-4 transition-all hover:shadow-lg ${
                    meal.status === "APPROVED"
                      ? "border-l-green-500 bg-gradient-to-br from-green-50 to-white"
                      : meal.status === "PENDING"
                      ? "border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-white"
                      : "border-l-red-500 bg-gradient-to-br from-red-50 to-white"
                  }`}
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-start gap-3">
                          <span className="text-4xl">🍽️</span>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <CardTitle className="text-2xl">{meal.mealName}</CardTitle>
                              <span className="rounded-md bg-blue-100 border-2 border-blue-300 px-3 py-1 text-sm font-mono font-bold text-blue-700 shadow-sm">
                                {getMealReferenceId(meal.id)}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span>📅 Submitted on {format(new Date(meal.createdAt), "MMM d, yyyy 'at' h:mm a")}</span>
                              {meal.status === "APPROVED" && meal.updatedAt && (
                                <span>✅ Approved on {format(new Date(meal.updatedAt), "MMM d, yyyy")}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span
                          className={`rounded-full px-4 py-2 text-sm font-semibold ${
                            meal.status === "APPROVED"
                              ? "bg-green-100 text-green-800 border-2 border-green-300"
                              : meal.status === "PENDING"
                              ? "bg-yellow-100 text-yellow-800 border-2 border-yellow-300"
                              : "bg-red-100 text-red-800 border-2 border-red-300"
                          }`}
                        >
                          {meal.status}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {meal.description && (
                      <div>
                        <div className="mb-1 text-sm font-medium text-gray-900">Description</div>
                        <p className="text-sm text-gray-700">{meal.description}</p>
                      </div>
                    )}

                    <div>
                      <div className="mb-3 text-sm font-semibold text-gray-900">
                        Ingredients ({ingredients.length})
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {ingredients.map((ing: string, idx: number) => (
                          <span
                            key={idx}
                            className="rounded-full bg-white border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-800 shadow-sm hover:shadow-md transition-shadow"
                          >
                            {ing}
                          </span>
                        ))}
                      </div>
                    </div>

                    {meal.recipe && (
                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                        <div className="mb-2 text-sm font-semibold text-gray-900">📝 Full Recipe</div>
                        <p className="whitespace-pre-wrap text-sm text-gray-800 leading-relaxed">
                          {meal.recipe}
                        </p>
                      </div>
                    )}

                    {meal.cookingInstructions && (
                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                        <div className="mb-2 text-sm font-semibold text-gray-900">👨‍🍳 Cooking Instructions</div>
                        <p className="whitespace-pre-wrap text-sm text-gray-800 leading-relaxed">
                          {meal.cookingInstructions}
                        </p>
                      </div>
                    )}

                    {meal.calories && (
                      <div className="grid grid-cols-4 gap-3 rounded-lg bg-gradient-to-br from-gray-50 to-white p-5 shadow-md border border-gray-200">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {meal.calories.toFixed(0)}
                          </div>
                          <div className="text-xs font-medium text-gray-700 mt-1">Calories</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">
                            {meal.protein?.toFixed(0) || "N/A"}g
                          </div>
                          <div className="text-xs font-medium text-gray-700 mt-1">Protein</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-orange-600">
                            {meal.carbs?.toFixed(0) || "N/A"}g
                          </div>
                          <div className="text-xs font-medium text-gray-700 mt-1">Carbs</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-600">
                            {meal.fat?.toFixed(0) || "N/A"}g
                          </div>
                          <div className="text-xs font-medium text-gray-700 mt-1">Fat</div>
                        </div>
                      </div>
                    )}

                    {meal.nutritionistNotes && (
                      <div className="rounded-lg border-2 border-blue-300 bg-gradient-to-br from-blue-50 to-blue-100 p-4 shadow-sm">
                        <div className="mb-2 text-sm font-semibold text-blue-900">
                          💡 Nutritionist Notes
                        </div>
                        <div className="text-sm text-blue-800 leading-relaxed">{meal.nutritionistNotes}</div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div className="text-xs text-gray-500">
                        Meal ID: <span className="font-mono font-semibold text-gray-700">{getMealReferenceId(meal.id)}</span>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(meal.id)}
                        disabled={deletingId === meal.id}
                      >
                        {deletingId === meal.id ? "Deleting..." : "Delete Meal"}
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
              <span className="text-5xl mb-3 block">📭</span>
              <p className="text-lg font-medium text-gray-900">No meals submitted yet</p>
              <p className="mt-2 text-sm text-gray-600">
                Start by requesting your first meal!
              </p>
              <Link href="/dashboard/player/request" className="mt-4 inline-block">
                <Button>Request Your First Meal</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

