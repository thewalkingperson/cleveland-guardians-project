"use client";

import { useSession } from "next-auth/react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import Link from "next/link";
import { getMealReferenceId } from "@/lib/meal-utils";

async function fetchSubmissions() {
  const res = await fetch("/api/nutritionist/submissions");
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

export default function ReviewSubmissionsPage() {
  const { data: submissions, isLoading } = useQuery({
    queryKey: ["submissions"],
    queryFn: fetchSubmissions,
  });

  const pendingSubmissions = submissions?.filter(
    (s: any) => s.status === "PENDING"
  ) || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Review Meal Submissions
          </h1>
          <p className="mt-2 text-gray-600">
            Review and approve meal requests from players and recipes from parents. Approved parent recipes will appear in the player's approved recipes list.
          </p>
        </div>

        {isLoading ? (
          <div>Loading...</div>
        ) : pendingSubmissions.length > 0 ? (
          <div className="space-y-4">
            {pendingSubmissions.map((submission: any) => (
              <Card key={submission.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle>{submission.mealName}</CardTitle>
                        <span className="rounded bg-yellow-100 px-2 py-0.5 text-xs font-mono font-semibold text-yellow-700">
                          {getMealReferenceId(submission.id)}
                        </span>
                      </div>
                      <CardDescription className="mt-1">
                        Submitted by {submission.submittedBy.name} ({submission.submittedBy.role}) on{" "}
                        {format(new Date(submission.createdAt), "MMM d, yyyy")}
                        {submission.submittedBy.role === "PARENT" && (
                          <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                            Parent Recipe
                          </span>
                        )}
                      </CardDescription>
                    </div>
                    <Link href={`/dashboard/nutritionist/review/${submission.id}`}>
                      <Button>Review</Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  {submission.description && (
                    <p className="mb-2 text-sm text-gray-900">{submission.description}</p>
                  )}
                  {submission.calories && (
                    <div className="mt-2 text-sm text-gray-700">
                      Calories: {submission.calories.toFixed(0)} | Protein:{" "}
                      {submission.protein?.toFixed(0) || "N/A"}g | Carbs:{" "}
                      {submission.carbs?.toFixed(0) || "N/A"}g
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-8 text-center text-gray-600">
              No pending submissions to review
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

