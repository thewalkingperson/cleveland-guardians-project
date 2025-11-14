import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Get the meal submission
    const submission = await prisma.mealSubmission.findUnique({
      where: { id },
      include: {
        planItems: true,
      },
    });

    if (!submission) {
      return NextResponse.json(
        { error: "Meal submission not found" },
        { status: 404 }
      );
    }

    // Check if user owns this submission (only players and parents can delete their own)
    if (submission.submittedById !== session.user.id) {
      return NextResponse.json(
        { error: "You can only delete your own meal submissions" },
        { status: 403 }
      );
    }

    // Check if the meal is part of any meal plans
    if (submission.planItems && submission.planItems.length > 0) {
      return NextResponse.json(
        {
          error:
            "Cannot delete this meal. It is currently part of a meal plan. Please remove it from the plan first.",
        },
        { status: 400 }
      );
    }

    // Delete approval logs first (due to foreign key constraint)
    await prisma.approvalLog.deleteMany({
      where: { mealSubmissionId: id },
    });

    // Delete the meal submission
    await prisma.mealSubmission.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Meal submission deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting meal submission:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

