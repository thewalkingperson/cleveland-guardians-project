"use client";

import { useSession } from "next-auth/react";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { format } from "date-fns";

async function fetchParentLinks(userId: string) {
  const res = await fetch(`/api/player/parents?userId=${userId}`);
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

async function addParentByUsername(userId: string, username: string) {
  const res = await fetch("/api/player/parents", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ playerId: userId, parentUsername: username }),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || "Failed to add parent");
  }
  return res.json();
}

export default function PlayerParentsPage() {
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const queryClient = useQueryClient();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { data: parentLinks, isLoading } = useQuery({
    queryKey: ["parentLinks", userId],
    queryFn: () => fetchParentLinks(userId!),
    enabled: !!userId,
  });

  const addParentMutation = useMutation({
    mutationFn: (username: string) => addParentByUsername(userId!, username),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["parentLinks", userId] });
      setUsername("");
      setError("");
    },
    onError: (err: Error) => {
      setError(err.message);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!username.trim()) {
      setError("Please enter a username");
      return;
    }

    setLoading(true);
    addParentMutation.mutate(username.toLowerCase().trim(), {
      onSettled: () => {
        setLoading(false);
      },
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-gray-900">Manage Parents</h1>
          <p className="mt-2 text-lg text-gray-600">
            Add parents by their username to allow them to view your meal plans and submit recipes
          </p>
        </div>

        {/* Add Parent Form */}
        <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <div className="flex items-center gap-3">
              <span className="text-3xl">👨‍👩‍👧</span>
              <div>
                <CardTitle className="text-white">Add Parent by Username</CardTitle>
                <CardDescription className="text-blue-100">
                  Enter the username of a parent account to link them to your profile
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Parent Username</Label>
                <div className="flex gap-2">
                  <Input
                    id="username"
                    type="text"
                    placeholder="parent_username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''));
                      setError("");
                    }}
                    required
                    pattern="[a-z0-9_]+"
                  />
                  <Button type="submit" disabled={loading || !username.trim()}>
                    {loading ? "Adding..." : "Add Parent"}
                  </Button>
                </div>
                <p className="text-xs text-gray-600">
                  Enter the exact username of the parent account (case-insensitive)
                </p>
                {error && (
                  <div className="mt-2 rounded-md bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </div>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Linked Parents */}
        <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-white">
          <CardHeader className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <div className="flex items-center gap-3">
              <span className="text-3xl">👥</span>
              <div>
                <CardTitle className="text-white">Linked Parents</CardTitle>
                <CardDescription className="text-green-100">
                  Parents who are connected to your account
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="py-8 text-center text-gray-500">Loading parents...</div>
            ) : parentLinks?.length > 0 ? (
              <div className="space-y-3">
                {parentLinks.map((link: any) => (
                  <div
                    key={link.id}
                    className="rounded-lg border border-green-200 bg-white p-4 transition-all hover:border-green-300 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600">
                          <span className="text-xl">👤</span>
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{link.parent.name}</div>
                          <div className="text-sm text-gray-600">@{link.parent.username}</div>
                          <div className="text-xs text-gray-500">
                            Linked on {format(new Date(link.createdAt), "MMM d, yyyy")}
                          </div>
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
                <p className="text-sm text-gray-600">No parents linked yet</p>
                <p className="mt-1 text-xs text-gray-500">
                  Add a parent using their username above
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

