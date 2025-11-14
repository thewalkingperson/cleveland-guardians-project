"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const roleRoutes: Record<string, string> = {
  PLAYER: "/dashboard/player",
  PARENT: "/dashboard/parent",
  NUTRITIONIST: "/dashboard/nutritionist",
  CHEF: "/dashboard/chef",
};

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  if (!session) {
    router.push("/login");
    return null;
  }

  const userRole = session.user.role;
  const dashboardPath = roleRoutes[userRole] || "/dashboard";

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <Link href="/" className="text-xl font-bold text-blue-600">
                FuelUp
              </Link>
              <div className="ml-10 flex space-x-4">
                <Link
                  href={dashboardPath}
                  className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  Dashboard
                </Link>
                {userRole === "PLAYER" && (
                  <>
                    <Link
                      href="/dashboard/player/meals"
                      className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                    >
                      My Meals
                    </Link>
                    <Link
                      href="/dashboard/player/parents"
                      className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                    >
                      Parents
                    </Link>
                  </>
                )}
                {userRole === "PARENT" && (
                  <>
                    <Link
                      href="/dashboard/parent/recipes"
                      className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                    >
                      Your Recipes
                    </Link>
                    <Link
                      href="/dashboard/parent/submit"
                      className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                    >
                      Submit Recipe
                    </Link>
                  </>
                )}
                {userRole === "NUTRITIONIST" && (
                  <Link
                    href="/dashboard/nutritionist/review"
                    className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    Review Submissions
                  </Link>
                )}
                {userRole === "CHEF" && (
                  <Link
                    href="/dashboard/chef/approved"
                    className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    Approved Meals
                  </Link>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {session.user.name} ({session.user.role})
              </span>
              <Button variant="outline" size="sm" onClick={() => signOut()}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </nav>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

