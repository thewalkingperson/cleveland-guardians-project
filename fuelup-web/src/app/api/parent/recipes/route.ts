import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "PARENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || session.user.id;

    const recipes = await prisma.mealSubmission.findMany({
      where: { submittedById: userId },
      orderBy: { createdAt: "desc" },
    });

    console.log(`[Parent Recipes] Fetched ${recipes.length} recipes for user ${userId}`);
    return NextResponse.json(recipes);
  } catch (error) {
    console.error("Error fetching parent recipes:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

