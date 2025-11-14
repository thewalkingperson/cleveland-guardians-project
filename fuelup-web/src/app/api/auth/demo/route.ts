import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const { role } = await request.json();

    if (!role || !["PLAYER", "PARENT", "NUTRITIONIST", "CHEF"].includes(role)) {
      return NextResponse.json(
        { error: "Invalid role" },
        { status: 400 }
      );
    }

    const demoEmail = `demo-${role.toLowerCase()}@fuelup.com`;
    const demoUsername = `demo${role.toLowerCase()}`;
    const demoPassword = "demo123";

    // Check if demo user exists, if not create it
    let user = await prisma.user.findUnique({
      where: { email: demoEmail },
    });

    if (!user) {
      const hashedPassword = await bcrypt.hash(demoPassword, 10);
      
      user = await prisma.user.create({
        data: {
          name: `Demo ${role}`,
          username: demoUsername,
          email: demoEmail,
          password: hashedPassword,
          role,
        },
      });

      // Create player profile if role is PLAYER
      if (role === "PLAYER") {
        await prisma.playerProfile.create({
          data: {
            userId: user.id,
            allergies: "[]",
          },
        });
      }
    }

    return NextResponse.json({
      email: demoEmail,
      password: demoPassword,
      message: "Demo account ready",
    });
  } catch (error) {
    console.error("Demo account error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

