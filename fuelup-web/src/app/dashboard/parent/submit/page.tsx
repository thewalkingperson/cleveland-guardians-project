"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function SubmitRecipePage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    mealName: "",
    description: "",
    ingredients: "",
    recipe: "",
    cookingInstructions: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const ingredientsArray = formData.ingredients
        .split(",")
        .map((ing) => ing.trim())
        .filter(Boolean);

      const response = await fetch("/api/meals/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          ingredients: ingredientsArray,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to submit recipe");
        setLoading(false);
        return;
      }

      router.push("/dashboard/parent?submitted=true");
    } catch (err) {
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Submit Recipe</CardTitle>
            <CardDescription>
              Suggest a meal or recipe for your player
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="mealName">Meal Name</Label>
                <Input
                  id="mealName"
                  value={formData.mealName}
                  onChange={(e) =>
                    setFormData({ ...formData, mealName: e.target.value })
                  }
                  placeholder="e.g., Homemade Protein Smoothie"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Brief description of the meal"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ingredients">
                  Ingredients (comma-separated)
                </Label>
                <Textarea
                  id="ingredients"
                  value={formData.ingredients}
                  onChange={(e) =>
                    setFormData({ ...formData, ingredients: e.target.value })
                  }
                  placeholder="banana, protein powder, almond milk, spinach"
                  required
                />
                <p className="text-xs text-gray-600">
                  Separate ingredients with commas. Nutrition data will be fetched automatically.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="recipe">Full Recipe</Label>
                <Textarea
                  id="recipe"
                  value={formData.recipe}
                  onChange={(e) =>
                    setFormData({ ...formData, recipe: e.target.value })
                  }
                  placeholder="Detailed recipe instructions..."
                  rows={6}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cookingInstructions">
                  Cooking Instructions
                </Label>
                <Textarea
                  id="cookingInstructions"
                  value={formData.cookingInstructions}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      cookingInstructions: e.target.value,
                    })
                  }
                  placeholder="Step-by-step cooking instructions..."
                  rows={4}
                />
              </div>

              {error && (
                <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="flex gap-4">
                <Button type="submit" disabled={loading}>
                  {loading ? "Submitting..." : "Submit Recipe"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

