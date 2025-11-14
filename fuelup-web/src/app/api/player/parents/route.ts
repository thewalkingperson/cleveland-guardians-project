import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

// GET - Fetch parent links for a player
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "PLAYER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId") || session.user.id;

    const parentLinks = await prisma.parentLink.findMany({
      where: { playerId: userId },
      include: {
        parent: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(parentLinks);
  } catch (error) {
    console.error("Error fetching parent links:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - Add parent by username
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "PLAYER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { playerId, parentUsername } = await request.json();

    if (!playerId || !parentUsername) {
      return NextResponse.json(
        { error: "Player ID and parent username are required" },
        { status: 400 }
      );
    }

    // Verify the player making the request owns this playerId
    if (playerId !== session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Find parent by username
    const parent = await prisma.user.findUnique({
      where: { username: parentUsername.toLowerCase().trim() },
    });

    if (!parent) {
      return NextResponse.json(
        { error: "Parent with that username not found" },
        { status: 404 }
      );
    }

    if (parent.role !== "PARENT") {
      return NextResponse.json(
        { error: "User is not a parent account" },
        { status: 400 }
      );
    }

    // Check if link already exists
    const existingLink = await prisma.parentLink.findUnique({
      where: {
        playerId_parentId: {
          playerId,
          parentId: parent.id,
        },
      },
    });

    if (existingLink) {
      return NextResponse.json(
        { error: "Parent is already linked to this player" },
        { status: 400 }
      );
    }

    // Create parent link
    const parentLink = await prisma.parentLink.create({
      data: {
        playerId,
        parentId: parent.id,
        status: "PENDING",
      },
      include: {
        parent: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: "Parent link created successfully",
      parentLink,
    });
  } catch (error: any) {
    console.error("Error creating parent link:", error);
    
    // Handle unique constraint violation
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Parent is already linked to this player" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

