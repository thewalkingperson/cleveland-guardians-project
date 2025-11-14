"use client";

import { useSession } from "next-auth/react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

async function fetchSubmissions() {
  const res = await fetch("/api/nutritionist/submissions");
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

export default function NutritionistDashboard() {
  const { data: submissions, isLoading } = useQuery({
    queryKey: ["submissions"],
    queryFn: fetchSubmissions,
  });

  const pendingCount = submissions?.filter(
    (s: any) => s.status === "PENDING"
  ).length || 0;
  const approvedCount = submissions?.filter(
    (s: any) => s.status === "APPROVED"
  ).length || 0;
  const rejectedCount = submissions?.filter(
    (s: any) => s.status === "REJECTED"
  ).length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Nutritionist Portal</h1>
            <p className="mt-2 text-lg text-gray-600">
              Review meal submissions and manage player meal plans
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-l-yellow-500 bg-gradient-to-br from-yellow-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Pending Reviews</CardTitle>
                <span className="text-2xl">⏳</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-600">{pendingCount}</div>
              <p className="mt-1 text-xs text-gray-600">Requires attention</p>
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
              <p className="mt-1 text-xs text-gray-600">Accepted meals</p>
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
              <p className="mt-1 text-xs text-gray-600">Not approved</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Total</CardTitle>
                <span className="text-2xl">📊</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {submissions?.length || 0}
              </div>
              <p className="mt-1 text-xs text-gray-600">All submissions</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Action */}
        {pendingCount > 0 && (
          <Card className="border-2 border-yellow-300 bg-gradient-to-r from-yellow-50 to-yellow-100">
            <CardContent className="flex items-center justify-between p-6">
              <div className="flex items-center gap-4">
                <span className="text-4xl">🚨</span>
                <div>
                  <div className="text-lg font-semibold text-gray-900">
                    {pendingCount} meal{pendingCount !== 1 ? 's' : ''} awaiting review
                  </div>
                  <div className="text-sm text-gray-600">
                    Review pending submissions to keep the workflow moving
                  </div>
                </div>
              </div>
              <Link href="/dashboard/nutritionist/review">
                <Button size="lg" className="bg-yellow-500 hover:bg-yellow-600">
                  Review Now
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Recent Submissions */}
        <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">📋</span>
                <div>
                  <CardTitle className="text-white">Recent Submissions</CardTitle>
                  <CardDescription className="text-blue-100">
                    Latest meal submissions from players and parents
                  </CardDescription>
                </div>
              </div>
              <Link href="/dashboard/nutritionist/review">
                <Button variant="outline" size="sm" className="bg-white/20 text-white hover:bg-white/30">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="py-8 text-center text-gray-500">Loading submissions...</div>
            ) : submissions?.length > 0 ? (
              <div className="space-y-3">
                {submissions.slice(0, 5).map((submission: any) => (
                  <div
                    key={submission.id}
                    className="group rounded-lg border border-blue-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">🍽️</span>
                          <div className="font-semibold text-gray-900">{submission.mealName}</div>
                        </div>
                        <div className="mt-2 flex items-center gap-4 text-xs text-gray-600">
                          <span>👤 {submission.submittedBy.name}</span>
                          <span>•</span>
                          <span>📅 {format(new Date(submission.createdAt), "MMM d, yyyy")}</span>
                          {submission.calories && (
                            <>
                              <span>•</span>
                              <span>🔥 {submission.calories.toFixed(0)} cal</span>
                            </>
                          )}
                        </div>
                        {submission.description && (
                          <div className="mt-2 text-sm text-gray-700 line-clamp-1">
                            {submission.description}
                          </div>
                        )}
                      </div>
                      <div className="ml-4 flex items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            submission.status === "PENDING"
                              ? "bg-yellow-100 text-yellow-800"
                              : submission.status === "APPROVED"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {submission.status}
                        </span>
                      <Link href={`/dashboard/nutritionist/review/${submission.id}`}>
                        <Button size="sm" variant="outline">
                          Review
                        </Button>
                      </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <span className="text-4xl mb-2 block">📭</span>
                <p className="text-sm text-gray-600">No submissions yet</p>
                <p className="mt-1 text-xs text-gray-500">
                  Submissions from players and parents will appear here
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
