"use client";

import { useSession } from "next-auth/react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

async function fetchPlayerData(userId: string) {
  const res = await fetch(`/api/player/plans?userId=${userId}`);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

export default function PlayerDashboard() {
  const { data: session } = useSession();
  const userId = session?.user?.id;

  const { data: plans, isLoading } = useQuery({
    queryKey: ["playerPlans", userId],
    queryFn: () => fetchPlayerData(userId!),
    enabled: !!userId,
  });

  const activePlans = plans?.filter((plan: any) => {
    const now = new Date();
    const start = new Date(plan.startDate);
    const end = new Date(plan.endDate);
    return now >= start && now <= end;
  }).length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Welcome back, {session?.user?.name?.split(' ')[0]}!</h1>
            <p className="mt-2 text-lg text-gray-600">
              Manage your nutrition and meal plans
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Active Plans</CardTitle>
                <span className="text-2xl">📋</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{activePlans}</div>
              <p className="mt-1 text-xs text-gray-600">Currently active</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Total Plans</CardTitle>
                <span className="text-2xl">📊</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{plans?.length || 0}</div>
              <p className="mt-1 text-xs text-gray-600">All time</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">This Week</CardTitle>
                <span className="text-2xl">📅</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">
                {plans?.filter((p: any) => {
                  const weekStart = new Date();
                  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
                  return new Date(p.createdAt) >= weekStart;
                }).length || 0}
              </div>
              <p className="mt-1 text-xs text-gray-600">New this week</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Quick Action</CardTitle>
                <span className="text-2xl">⚡</span>
              </div>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/player/request">
                <Button className="w-full" size="sm">Request Meal</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="overflow-hidden border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white transition-all hover:shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🍽️</span>
                <div>
                  <CardTitle className="text-white">Request a Meal</CardTitle>
                  <CardDescription className="text-blue-100">
                    Submit a meal request or dietary preference
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="mb-4 text-sm text-gray-700">
                Need a specific meal? Request it here and our nutritionist will review it for you.
              </p>
              <Link href="/dashboard/player/request">
                <Button className="w-full" size="lg">
                  Request Meal Now
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white transition-all hover:shadow-lg">
            <CardHeader className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
              <div className="flex items-center gap-3">
                <span className="text-3xl">📝</span>
                <div>
                  <CardTitle className="text-white">My Meals</CardTitle>
                  <CardDescription className="text-purple-100">
                    View all your meal requests and their status
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="mb-4 text-sm text-gray-700">
                See all the meals you've requested, track their approval status, and view nutrition information.
              </p>
              <Link href="/dashboard/player/meals">
                <Button variant="outline" className="w-full border-purple-300 text-purple-700 hover:bg-purple-100" size="lg">
                  View My Meals
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-2 border-green-200 bg-gradient-to-br from-green-50 to-white transition-all hover:shadow-lg">
            <CardHeader className="bg-gradient-to-r from-green-500 to-green-600 text-white">
              <div className="flex items-center gap-3">
                <span className="text-3xl">👨‍👩‍👧</span>
                <div>
                  <CardTitle className="text-white">Manage Parents</CardTitle>
                  <CardDescription className="text-green-100">
                    Add parents by username to link them to your account
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="mb-4 text-sm text-gray-700">
                Link parent accounts so they can view your meal plans and submit recipes for you.
              </p>
              <Link href="/dashboard/player/parents">
                <Button variant="outline" className="w-full border-green-300 text-green-700 hover:bg-green-100" size="lg">
                  Manage Parents
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-2 border-green-200 bg-gradient-to-br from-green-50 to-white transition-all hover:shadow-lg">
            <CardHeader className="bg-gradient-to-r from-green-500 to-green-600 text-white">
              <div className="flex items-center gap-3">
                <span className="text-3xl">📋</span>
                <div>
                  <CardTitle className="text-white">My Meal Plans</CardTitle>
                  <CardDescription className="text-green-100">
                    View your approved meal plans
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {isLoading ? (
                <div className="py-8 text-center text-gray-500">Loading plans...</div>
              ) : plans?.length > 0 ? (
                <div className="space-y-3">
                  {plans.slice(0, 3).map((plan: any) => (
                    <div
                      key={plan.id}
                      className="rounded-lg border border-green-200 bg-white p-4 transition-all hover:border-green-300 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900">{plan.name}</div>
                          <div className="mt-1 text-sm text-gray-600">
                            {format(new Date(plan.startDate), "MMM d")} -{" "}
                            {format(new Date(plan.endDate), "MMM d, yyyy")}
                          </div>
                          {plan.description && (
                            <div className="mt-1 text-xs text-gray-500 line-clamp-1">
                              {plan.description}
                            </div>
                          )}
                        </div>
                        <span className="ml-2 text-xl">
                          {new Date(plan.endDate) >= new Date() ? "✅" : "📄"}
                        </span>
                      </div>
                    </div>
                  ))}
                  {plans.length > 3 && (
                    <p className="text-center text-sm text-gray-600">
                      +{plans.length - 3} more plans
                    </p>
                  )}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <span className="text-4xl mb-2 block">📭</span>
                  <p className="text-sm text-gray-600">No meal plans yet</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Your nutritionist will create plans for you
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Nutrition Summary */}
        <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white">
          <CardHeader className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <div className="flex items-center gap-3">
              <span className="text-3xl">📊</span>
              <div>
                <CardTitle className="text-white">Nutrition Summary</CardTitle>
                <CardDescription className="text-purple-100">
                  Your current nutrition targets and progress
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-lg bg-white p-4 text-center shadow-sm">
                <div className="text-2xl font-bold text-blue-600">2,500</div>
                <div className="text-xs text-gray-600">Target Calories</div>
              </div>
              <div className="rounded-lg bg-white p-4 text-center shadow-sm">
                <div className="text-2xl font-bold text-green-600">150g</div>
                <div className="text-xs text-gray-600">Target Protein</div>
              </div>
              <div className="rounded-lg bg-white p-4 text-center shadow-sm">
                <div className="text-2xl font-bold text-orange-600">300g</div>
                <div className="text-xs text-gray-600">Target Carbs</div>
              </div>
            </div>
            <div className="mt-4">
              <Link href="/dashboard/player/nutrition">
                <Button variant="outline" className="w-full">
                  View Detailed Nutrition Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
