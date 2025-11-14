"use client";

import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { getMealReferenceId } from "@/lib/meal-utils";
import { Button } from "@/components/ui/button";
import { useState } from "react";

async function fetchApprovedMeals() {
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

export default function ApprovedMealsPage() {
  const queryClient = useQueryClient();
  const [completingId, setCompletingId] = useState<string | null>(null);

  const { data: meals, isLoading } = useQuery({
    queryKey: ["approvedMeals"],
    queryFn: fetchApprovedMeals,
  });

  const completeMutation = useMutation({
    mutationFn: markMealAsCompleted,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["approvedMeals"] });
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">All Meal Requests</h1>
          <p className="mt-2 text-gray-600">
            View all meal requests from players with detailed nutrition information. Parent recipes are reviewed by nutritionists first and appear here only after players submit them.
          </p>
        </div>

        {isLoading ? (
          <div>Loading...</div>
        ) : meals?.length > 0 ? (
          <div className="space-y-4">
            {meals.map((meal: any) => {
              const ingredients = JSON.parse(meal.ingredients || "[]");
              const statusColors = {
                APPROVED: "border-l-green-500",
                PENDING: "border-l-yellow-500",
                MODIFIED: "border-l-blue-500",
                REJECTED: "border-l-red-500",
                COMPLETED: "border-l-purple-500",
              };
              const statusBadgeColors = {
                APPROVED: "bg-green-100 text-green-800",
                PENDING: "bg-yellow-100 text-yellow-800",
                MODIFIED: "bg-blue-100 text-blue-800",
                REJECTED: "bg-red-100 text-red-800",
                COMPLETED: "bg-purple-100 text-purple-800",
              };
              return (
                <Card key={meal.id} className={`border-l-4 ${statusColors[meal.status as keyof typeof statusColors] || "border-l-gray-500"}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <CardTitle>{meal.mealName}</CardTitle>
                          <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-mono font-semibold text-gray-700">
                            {getMealReferenceId(meal.id)}
                          </span>
                        </div>
                        <CardDescription className="mt-2 text-gray-700">
                          Requested on{" "}
                          {format(
                            new Date(meal.createdAt),
                            "MMM d, yyyy 'at' h:mm a"
                          )} • From {meal.submittedBy.name} ({meal.submittedBy.role})
                        </CardDescription>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusBadgeColors[meal.status as keyof typeof statusBadgeColors] || "bg-gray-100 text-gray-800"}`}>
                        {meal.status}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {meal.description && (
                      <div>
                        <div className="font-medium text-gray-900">Description</div>
                        <p className="text-sm text-gray-900">
                          {meal.description}
                        </p>
                      </div>
                    )}

                    <div>
                      <div className="font-medium text-gray-900">Ingredients</div>
                      <ul className="mt-1 list-disc pl-5 text-sm text-gray-900">
                        {ingredients.map((ing: string, idx: number) => (
                          <li key={idx}>{ing}</li>
                        ))}
                      </ul>
                    </div>

                    {meal.recipe && (
                      <div>
                        <div className="font-medium text-gray-900">Recipe</div>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
                          {meal.recipe}
                        </p>
                      </div>
                    )}

                    {meal.cookingInstructions && (
                      <div>
                        <div className="font-medium text-gray-900">Cooking Instructions</div>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
                          {meal.cookingInstructions}
                        </p>
                      </div>
                    )}

                    {meal.calories && (
                      <div className="rounded-md bg-gray-50 p-4">
                        <div className="mb-2 font-medium text-gray-900">
                          Nutrition Breakdown
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                          <div>
                            <div className="text-gray-700 font-medium">Calories</div>
                            <div className="font-semibold text-gray-900">
                              {meal.calories.toFixed(0)}
                            </div>
                          </div>
                          <div>
                            <div className="text-gray-700 font-medium">Protein</div>
                            <div className="font-semibold text-gray-900">
                              {meal.protein?.toFixed(0) || "N/A"}g
                            </div>
                          </div>
                          <div>
                            <div className="text-gray-700 font-medium">Carbs</div>
                            <div className="font-semibold text-gray-900">
                              {meal.carbs?.toFixed(0) || "N/A"}g
                            </div>
                          </div>
                          <div>
                            <div className="text-gray-700 font-medium">Fat</div>
                            <div className="font-semibold text-gray-900">
                              {meal.fat?.toFixed(0) || "N/A"}g
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {meal.nutritionistNotes && (
                      <div className="rounded-md bg-blue-50 p-3">
                        <div className="text-sm font-medium text-blue-900">
                          Nutritionist Notes
                        </div>
                        <div className="mt-1 text-sm text-blue-800">
                          {meal.nutritionistNotes}
                        </div>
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
          </div>
        ) : (
          <Card>
            <CardContent className="py-8 text-center text-gray-600">
              No meal requests yet. Meal requests from players and parents will appear here.
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

