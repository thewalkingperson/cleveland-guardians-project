"use client";

import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { format } from "date-fns";
import { getMealReferenceId } from "@/lib/meal-utils";

async function fetchSubmission(id: string) {
  const res = await fetch(`/api/nutritionist/submissions/${id}`);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

async function updateSubmissionStatus(
  id: string,
  status: string,
  notes: string
) {
  const res = await fetch(`/api/nutritionist/submissions/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, notes }),
  });
  if (!res.ok) throw new Error("Failed to update");
  return res.json();
}

export default function ReviewSubmissionPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const { data: submission, isLoading, error: fetchError } = useQuery({
    queryKey: ["submission", params.id],
    queryFn: () => fetchSubmission(params.id as string),
    retry: 1,
  });

  const updateMutation = useMutation({
    mutationFn: ({ status, notes }: { status: string; notes: string }) =>
      updateSubmissionStatus(params.id as string, status, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["submissions"] });
      queryClient.invalidateQueries({ queryKey: ["submission", params.id] });
      router.push("/dashboard/nutritionist/review");
    },
    onError: (error) => {
      console.error("Update error:", error);
      setLoading(false);
    },
  });

  const handleApprove = () => {
    setLoading(true);
    updateMutation.mutate({ status: "APPROVED", notes });
  };

  const handleReject = () => {
    setLoading(true);
    updateMutation.mutate({ status: "REJECTED", notes });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-600">Loading submission...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (fetchError || !submission) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-4xl space-y-6">
          <Button variant="outline" onClick={() => router.back()}>
            ← Back
          </Button>
          <Card>
            <CardContent className="py-12 text-center">
              <div className="text-red-600 mb-2">Error loading submission</div>
              <p className="text-sm text-gray-600">
                {fetchError ? "Failed to fetch submission" : "Submission not found"}
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => router.push("/dashboard/nutritionist/review")}
              >
                Return to Reviews
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  // Safely parse ingredients
  let ingredients: string[] = [];
  try {
    if (submission.ingredients) {
      if (typeof submission.ingredients === 'string') {
        ingredients = JSON.parse(submission.ingredients);
      } else if (Array.isArray(submission.ingredients)) {
        ingredients = submission.ingredients;
      }
    }
  } catch (e) {
    console.error("Error parsing ingredients:", e);
    ingredients = [];
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <Button variant="outline" onClick={() => router.back()}>
            ← Back
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CardTitle>{submission.mealName}</CardTitle>
              <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-mono font-semibold text-blue-700">
                {getMealReferenceId(submission.id)}
              </span>
            </div>
            <CardDescription className="mt-2">
              Submitted by {submission.submittedBy.name} ({submission.submittedBy.role}) on{" "}
              {format(new Date(submission.createdAt), "MMM d, yyyy 'at' h:mm a")}
              {submission.submittedBy.role === "PARENT" && (
                <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                  Parent Recipe
                </span>
              )}
            </CardDescription>
            {submission.submittedBy.role === "PARENT" && (
              <div className="mt-3 rounded-lg bg-purple-50 border-2 border-purple-200 p-3">
                <p className="text-sm text-purple-800">
                  <span className="font-semibold">Note:</span> This is a parent recipe. When approved, it will appear in the linked player's "Approved Recipes from Your Parents" section. Players can then use these approved recipes to submit meal requests that will be auto-approved and sent to the chef.
                </p>
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {submission.description && (
              <div>
                <Label>Description</Label>
                <p className="mt-1 text-sm text-gray-900">{submission.description}</p>
              </div>
            )}

            <div>
              <Label>Ingredients</Label>
              <ul className="mt-1 list-disc pl-5 text-sm text-gray-900">
                {ingredients.map((ing: string, idx: number) => (
                  <li key={idx}>{ing}</li>
                ))}
              </ul>
            </div>

            {submission.recipe && (
              <div>
                <Label>Recipe</Label>
                <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
                  {submission.recipe}
                </p>
              </div>
            )}

            {submission.cookingInstructions && (
              <div>
                <Label>Cooking Instructions</Label>
                <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
                  {submission.cookingInstructions}
                </p>
              </div>
            )}

            {submission.calories && (
              <div className="rounded-md border p-4">
                <Label className="mb-2 block text-gray-900">Nutrition Information</Label>
                <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                  <div>
                    <div className="font-medium text-gray-700">Calories</div>
                    <div className="text-gray-900 font-semibold">{submission.calories.toFixed(0)}</div>
                  </div>
                  <div>
                    <div className="font-medium text-gray-700">Protein</div>
                    <div className="text-gray-900 font-semibold">{submission.protein?.toFixed(0) || "N/A"}g</div>
                  </div>
                  <div>
                    <div className="font-medium text-gray-700">Carbs</div>
                    <div className="text-gray-900 font-semibold">{submission.carbs?.toFixed(0) || "N/A"}g</div>
                  </div>
                  <div>
                    <div className="font-medium text-gray-700">Fat</div>
                    <div className="text-gray-900 font-semibold">{submission.fat?.toFixed(0) || "N/A"}g</div>
                  </div>
                </div>
              </div>
            )}

            <div>
              <Label htmlFor="notes">Notes / Comments</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any notes or comments about this submission..."
                rows={4}
                className="mt-1"
              />
            </div>

            <div className="flex gap-4">
              <Button
                onClick={handleApprove}
                disabled={loading}
                className="flex-1"
              >
                Approve
              </Button>
              <Button
                onClick={handleReject}
                variant="destructive"
                disabled={loading}
                className="flex-1"
              >
                Reject
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

