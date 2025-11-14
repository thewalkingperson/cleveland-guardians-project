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

    // Get all linked parents for this player
    const parentLinks = await prisma.parentLink.findMany({
      where: {
        playerId: session.user.id,
        status: "ACCEPTED",
      },
      include: {
        parent: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
      },
    });

    if (parentLinks.length === 0) {
      return NextResponse.json([]);
    }

    // Get all parent IDs
    const parentIds = parentLinks.map((link) => link.parentId);

    // Fetch approved recipes from all linked parents
    const recipes = await prisma.mealSubmission.findMany({
      where: {
        submittedById: { in: parentIds },
        status: "APPROVED",
      },
      include: {
        submittedBy: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(recipes);
  } catch (error) {
    console.error("Error fetching parent recipes:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

