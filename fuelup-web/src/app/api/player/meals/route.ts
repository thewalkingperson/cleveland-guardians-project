import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "PLAYER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || session.user.id;

    const meals = await prisma.mealSubmission.findMany({
      where: { submittedById: userId },
      orderBy: { createdAt: "desc" },
    });

    console.log(`[Player Meals] Fetched ${meals.length} meals for user ${userId}`);
    return NextResponse.json(meals);
  } catch (error) {
    console.error("Error fetching player meals:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

