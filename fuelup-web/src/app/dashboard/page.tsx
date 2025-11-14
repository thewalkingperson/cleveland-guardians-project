"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { DashboardLayout } from "@/components/dashboard-layout";

const roleRoutes: Record<string, string> = {
  PLAYER: "/dashboard/player",
  PARENT: "/dashboard/parent",
  NUTRITIONIST: "/dashboard/nutritionist",
  CHEF: "/dashboard/chef",
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated" && session?.user?.role) {
      const route = roleRoutes[session.user.role];
      if (route) {
        router.push(route);
      }
    }
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <DashboardLayout>
        <div>Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div>Redirecting...</div>
    </DashboardLayout>
  );
}

