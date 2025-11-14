import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "CHEF") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all meal requests from PLAYERS only (not parents)
    // Parent recipes go to nutritionist first, then show up in player's approved recipes
    // Only player meal requests should appear in chef dashboard
    // Include COMPLETED meals so we can count them
    const meals = await prisma.mealSubmission.findMany({
      where: {
        status: { in: ["PENDING", "APPROVED", "MODIFIED", "COMPLETED"] },
        submittedBy: {
          role: "PLAYER", // Only show meals submitted by players, not parents
        },
      },
      include: {
        submittedBy: {
          select: { name: true, email: true, role: true },
        },
        approvalLogs: {
          include: {
            nutritionist: {
              select: { name: true },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
    });

    console.log(`[Chef Meals] Fetched ${meals.length} meal requests`);
    return NextResponse.json(meals);
  } catch (error) {
    console.error("Error fetching meal requests:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

