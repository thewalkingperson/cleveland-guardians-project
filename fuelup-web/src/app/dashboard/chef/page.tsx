"use client";

import { useSession } from "next-auth/react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getMealReferenceId } from "@/lib/meal-utils";
import { useState } from "react";

async function fetchRequestedMeals() {
  const res = await fetch("/api/chef/approved-meals");
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

async function markMealAsCompleted(mealId: string) {
  const res = await fetch(`/api/chef/meals/${mealId}/complete`, {
    method: "PATCH",
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || "Failed to mark meal as completed");
  }
  return res.json();
}

export default function ChefDashboard() {
  const queryClient = useQueryClient();
  const [completingId, setCompletingId] = useState<string | null>(null);

  const { data: meals, isLoading } = useQuery({
    queryKey: ["chefMeals"],
    queryFn: fetchRequestedMeals,
  });

  const completeMutation = useMutation({
    mutationFn: markMealAsCompleted,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chefMeals"] });
      setCompletingId(null);
    },
    onError: (error: Error) => {
      alert(error.message || "Failed to mark meal as completed");
      setCompletingId(null);
    },
  });

  const handleMarkAsCompleted = async (mealId: string) => {
    if (!confirm("Mark this meal as completed?")) {
      return;
    }
    setCompletingId(mealId);
    completeMutation.mutate(mealId);
  };

  // Filter out completed meals from active meals
  const activeMeals = meals?.filter((m: any) => m.status !== "COMPLETED") || [];
  const totalCount = activeMeals.length;
  const approvedCount = activeMeals.filter((m: any) => m.status === "APPROVED").length || 0;
  const pendingCount = activeMeals.filter((m: any) => m.status === "PENDING").length || 0;
  const completedCount = meals?.filter((m: any) => m.status === "COMPLETED").length || 0;
  const todayCount = meals?.filter((meal: any) => {
    const today = new Date();
    const mealDate = new Date(meal.updatedAt);
    return mealDate.toDateString() === today.toDateString();
  }).length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Chef Dashboard</h1>
            <p className="mt-2 text-lg text-gray-600">
              View all player meal requests with detailed nutrition breakdowns and cooking instructions. Parent recipes are reviewed by nutritionists first and appear here only after players submit them.
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Total Requests</CardTitle>
                <span className="text-2xl">🍽️</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{totalCount}</div>
              <p className="mt-1 text-xs text-gray-600">All meal requests</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Pending Review</CardTitle>
                <span className="text-2xl">⏳</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-600">{pendingCount}</div>
              <p className="mt-1 text-xs text-gray-600">Awaiting approval</p>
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
                  <p className="mt-1 text-xs text-gray-600">Ready to prepare</p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 to-white">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-gray-600">Completed</CardTitle>
                    <span className="text-2xl">🎉</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-600">{completedCount}</div>
                  <p className="mt-1 text-xs text-gray-600">Finished meals</p>
                </CardContent>
              </Card>

            </div>

        {/* Meal Requests */}
        <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🍽️</span>
                <div>
                  <CardTitle className="text-white">Meal Requests ({totalCount})</CardTitle>
                  <CardDescription className="text-blue-100">
                    All meal requests from players (parent recipes are reviewed by nutritionists first)
                  </CardDescription>
                </div>
              </div>
              <Link href="/dashboard/chef/approved">
                <Button variant="outline" size="sm" className="bg-white/20 text-white hover:bg-white/30">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="py-8 text-center text-gray-500">Loading meals...</div>
            ) : activeMeals?.length > 0 ? (
              <div className="space-y-4">
                {activeMeals.slice(0, 3).map((meal: any) => {
                  const ingredients = JSON.parse(meal.ingredients || "[]");
                  const statusColors = {
                    APPROVED: "border-l-green-500 bg-green-50",
                    PENDING: "border-l-yellow-500 bg-yellow-50",
                    MODIFIED: "border-l-blue-500 bg-blue-50",
                    REJECTED: "border-l-red-500 bg-red-50",
                    COMPLETED: "border-l-purple-500 bg-purple-50",
                  };
                  const statusBadgeColors = {
                    APPROVED: "bg-green-100 text-green-800",
                    PENDING: "bg-yellow-100 text-yellow-800",
                    MODIFIED: "bg-blue-100 text-blue-800",
                    REJECTED: "bg-red-100 text-red-800",
                    COMPLETED: "bg-purple-100 text-purple-800",
                  };
                  return (
                    <Card key={meal.id} className={`border-l-4 ${statusColors[meal.status as keyof typeof statusColors] || "border-l-gray-500"} bg-white shadow-sm transition-all hover:shadow-md`}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-2xl">🍽️</span>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <CardTitle className="text-lg">{meal.mealName}</CardTitle>
                                  <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-mono font-semibold text-gray-700">
                                    {getMealReferenceId(meal.id)}
                                  </span>
                                </div>
                                <CardDescription className="mt-1">
                                  Requested on {format(new Date(meal.createdAt), "MMM d, yyyy 'at' h:mm a")} • From {meal.submittedBy.name} ({meal.submittedBy.role})
                                </CardDescription>
                              </div>
                            </div>
                          </div>
                          <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusBadgeColors[meal.status as keyof typeof statusBadgeColors] || "bg-gray-100 text-gray-800"}`}>
                            {meal.status}
                          </span>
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
                          <div className="mb-2 text-sm font-medium text-gray-900">Ingredients ({ingredients.length})</div>
                          <div className="flex flex-wrap gap-2">
                            {ingredients.slice(0, 6).map((ing: string, idx: number) => (
                              <span
                                key={idx}
                                className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700"
                              >
                                {ing}
                              </span>
                            ))}
                            {ingredients.length > 6 && (
                              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                                +{ingredients.length - 6} more
                              </span>
                            )}
                          </div>
                        </div>

                        {meal.calories && (
                          <div className="grid grid-cols-4 gap-3 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 p-4">
                            <div className="text-center">
                              <div className="text-lg font-bold text-blue-600">
                                {meal.calories.toFixed(0)}
                              </div>
                              <div className="text-xs text-gray-600">Calories</div>
                            </div>
                            <div className="text-center">
                              <div className="text-lg font-bold text-green-600">
                                {meal.protein?.toFixed(0) || "N/A"}g
                              </div>
                              <div className="text-xs text-gray-600">Protein</div>
                            </div>
                            <div className="text-center">
                              <div className="text-lg font-bold text-orange-600">
                                {meal.carbs?.toFixed(0) || "N/A"}g
                              </div>
                              <div className="text-xs text-gray-600">Carbs</div>
                            </div>
                            <div className="text-center">
                              <div className="text-lg font-bold text-purple-600">
                                {meal.fat?.toFixed(0) || "N/A"}g
                              </div>
                              <div className="text-xs text-gray-600">Fat</div>
                            </div>
                          </div>
                        )}

                        {meal.cookingInstructions && (
                          <div>
                            <div className="mb-1 text-sm font-medium text-gray-900">Cooking Instructions</div>
                            <p className="whitespace-pre-wrap text-sm text-gray-700 line-clamp-3">
                              {meal.cookingInstructions}
                            </p>
                          </div>
                        )}

                        {meal.nutritionistNotes && (
                          <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
                            <div className="mb-1 text-sm font-medium text-blue-900">
                              💡 Nutritionist Notes
                            </div>
                            <div className="text-sm text-blue-800">{meal.nutritionistNotes}</div>
                          </div>
                        )}

                        {meal.status !== "COMPLETED" && (
                          <div className="flex justify-end pt-2 border-t border-gray-200">
                            <Button
                              onClick={() => handleMarkAsCompleted(meal.id)}
                              disabled={completingId === meal.id}
                              className="bg-purple-600 hover:bg-purple-700 text-white"
                            >
                              {completingId === meal.id ? (
                                <>⏳ Marking...</>
                              ) : (
                                <>✅ Mark as Completed</>
                              )}
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
                {activeMeals.length > 3 && (
                  <div className="pt-2 text-center">
                    <Link href="/dashboard/chef/approved">
                      <Button variant="outline" className="w-full">
                        View All {activeMeals.length} Meal Requests
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-12 text-center">
                <span className="text-5xl mb-3 block">👨‍🍳</span>
                <p className="text-lg font-medium text-gray-900">No meal requests yet</p>
                <p className="mt-2 text-sm text-gray-600">
                  Meal requests from players and parents will appear here
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
