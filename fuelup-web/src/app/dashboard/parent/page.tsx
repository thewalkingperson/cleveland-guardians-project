"use client";

import { useSession } from "next-auth/react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

async function fetchParentData(userId: string) {
  const res = await fetch(`/api/parent/data?userId=${userId}`);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

export default function ParentDashboard() {
  const { data: session } = useSession();
  const userId = session?.user?.id;

  const { data, isLoading } = useQuery({
    queryKey: ["parentData", userId],
    queryFn: () => fetchParentData(userId!),
    enabled: !!userId,
  });

  const approvedCount = data?.submissions?.filter((s: any) => s.status === "APPROVED").length || 0;
  const pendingCount = data?.submissions?.filter((s: any) => s.status === "PENDING").length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Parent Dashboard</h1>
            <p className="mt-2 text-lg text-gray-600">
              Submit recipes and stay connected with your player's nutrition
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Linked Players</CardTitle>
                <span className="text-2xl">👨‍👩‍👧</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {data?.linkedPlayers?.length || 0}
              </div>
              <p className="mt-1 text-xs text-gray-600">Connected</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Approved Recipes</CardTitle>
                <span className="text-2xl">✅</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{approvedCount}</div>
              <p className="mt-1 text-xs text-gray-600">Accepted</p>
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

          <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 to-white">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-gray-600">Total Submissions</CardTitle>
                <span className="text-2xl">📝</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">
                {data?.submissions?.length || 0}
              </div>
              <p className="mt-1 text-xs text-gray-600">All recipes</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="overflow-hidden border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-white transition-all hover:shadow-lg">
            <CardHeader className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
              <div className="flex items-center gap-3">
                <span className="text-3xl">👨‍🍳</span>
                <div>
                  <CardTitle className="text-white">Submit Recipe</CardTitle>
                  <CardDescription className="text-orange-100">
                    Share a family recipe with your player
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="mb-4 text-sm text-gray-700">
                Have a favorite family recipe? Submit it here and our nutritionist will review it for your player.
              </p>
              <Link href="/dashboard/parent/submit">
                <Button className="w-full" size="lg">
                  Submit Recipe Now
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white transition-all hover:shadow-lg">
            <CardHeader className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
              <div className="flex items-center gap-3">
                <span className="text-3xl">📚</span>
                <div>
                  <CardTitle className="text-white">Your Recipes</CardTitle>
                  <CardDescription className="text-purple-100">
                    View all your submitted recipes
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="mb-4 text-sm text-gray-700">
                See all the recipes you've submitted, track their approval status, and view nutrition information.
              </p>
              <Link href="/dashboard/parent/recipes">
                <Button variant="outline" className="w-full border-purple-300 text-purple-700 hover:bg-purple-100" size="lg">
                  View Your Recipes
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white transition-all hover:shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <div className="flex items-center gap-3">
                <span className="text-3xl">👥</span>
                <div>
                  <CardTitle className="text-white">Linked Players</CardTitle>
                  <CardDescription className="text-blue-100">
                    Players you're connected to
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {isLoading ? (
                <div className="py-8 text-center text-gray-500">Loading...</div>
              ) : data?.linkedPlayers?.length > 0 ? (
                <div className="space-y-3">
                  {data.linkedPlayers.map((link: any) => (
                    <div
                      key={link.id}
                      className="rounded-lg border border-blue-200 bg-white p-4 transition-all hover:border-blue-300 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                            <span className="text-lg">👤</span>
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900">{link.player.name}</div>
                            <div className="text-xs text-gray-600">{link.player.email}</div>
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            link.status === "ACCEPTED"
                              ? "bg-green-100 text-green-800"
                              : link.status === "PENDING"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {link.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <span className="text-4xl mb-2 block">🔗</span>
                  <p className="text-sm text-gray-600">No linked players yet</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Players can send you an invitation to connect
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </DashboardLayout>
  );
}
