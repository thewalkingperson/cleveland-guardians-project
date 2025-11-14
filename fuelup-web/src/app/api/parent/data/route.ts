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

    // Get linked players
    const parentLinks = await prisma.parentLink.findMany({
      where: { parentId: userId },
      include: {
        player: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // Get meal submissions
    const submissions = await prisma.mealSubmission.findMany({
      where: { submittedById: userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      linkedPlayers: parentLinks,
      submissions,
    });
  } catch (error) {
    console.error("Error fetching parent data:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

