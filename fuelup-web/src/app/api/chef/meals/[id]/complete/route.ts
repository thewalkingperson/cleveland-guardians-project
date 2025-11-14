import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "CHEF") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check if the meal exists
    const meal = await prisma.mealSubmission.findUnique({
      where: { id },
    });

    if (!meal) {
      return NextResponse.json(
        { error: "Meal submission not found" },
        { status: 404 }
      );
    }

    // Update meal status to COMPLETED
    const updatedMeal = await prisma.mealSubmission.update({
      where: { id },
      data: {
        status: "COMPLETED",
      },
    });

    console.log(`[Chef] Marked meal ${id} as COMPLETED`);

    return NextResponse.json({
      message: "Meal marked as completed",
      meal: updatedMeal,
    });
  } catch (error) {
    console.error("Error marking meal as completed:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

