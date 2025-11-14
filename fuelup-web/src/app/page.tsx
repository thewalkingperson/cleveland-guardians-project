import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">FuelUp</h1>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="outline">Login</Button>
              </Link>
              <Link href="/register">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl md:text-7xl">
            FuelUp
          </h1>
          <p className="mt-4 text-2xl font-semibold text-blue-600">
            MLB Nutrition Platform
          </p>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600">
            Streamline food planning and ensure personalized nutrition compliance.
            Connect players, nutritionists, and chefs in one unified platform.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="px-8 py-6 text-lg">
                Get Started Free
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="px-8 py-6 text-lg">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Everything you need for team nutrition
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Powerful features designed for players, parents, nutritionists, and chefs
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-2 transition-all hover:border-blue-500 hover:shadow-lg">
            <CardHeader>
              <div className="mb-4 text-4xl">🏃</div>
              <CardTitle>Player Dashboard</CardTitle>
              <CardDescription>
                Request meals, view approved plans, and track your nutrition goals
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 transition-all hover:border-blue-500 hover:shadow-lg">
            <CardHeader>
              <div className="mb-4 text-4xl">👨‍👩‍👧</div>
              <CardTitle>Parent Access</CardTitle>
              <CardDescription>
                Submit recipes, view your player's meal plans, and track approvals
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 transition-all hover:border-blue-500 hover:shadow-lg">
            <CardHeader>
              <div className="mb-4 text-4xl">🥗</div>
              <CardTitle>Nutritionist Portal</CardTitle>
              <CardDescription>
                Review submissions, approve meals, and adjust plans based on training phases
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-2 transition-all hover:border-blue-500 hover:shadow-lg">
            <CardHeader>
              <div className="mb-4 text-4xl">👨‍🍳</div>
              <CardTitle>Chef Dashboard</CardTitle>
              <CardDescription>
                View approved meals with detailed nutrition breakdowns and cooking instructions
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Key Features */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">
                Automated Nutrition Analysis
              </h2>
              <p className="mt-4 text-lg text-gray-600">
                Our platform integrates with leading nutrition APIs to automatically calculate
                calories, macronutrients, and allergens for every meal submission. No manual
                data entry required.
              </p>
              <ul className="mt-6 space-y-3">
                <li className="flex items-start">
                  <span className="mr-3 text-green-500">✓</span>
                  <span className="text-gray-700">Real-time nutrition data from trusted sources</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-3 text-green-500">✓</span>
                  <span className="text-gray-700">Allergen detection and warnings</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-3 text-green-500">✓</span>
                  <span className="text-gray-700">Macronutrient tracking (protein, carbs, fats)</span>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">
                Streamlined Approval Workflow
              </h2>
              <p className="mt-4 text-lg text-gray-600">
                Nutritionists can efficiently review, approve, or modify meal requests with
                detailed notes. Every decision is logged for compliance and audit purposes.
              </p>
              <ul className="mt-6 space-y-3">
                <li className="flex items-start">
                  <span className="mr-3 text-green-500">✓</span>
                  <span className="text-gray-700">Centralized submission review</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-3 text-green-500">✓</span>
                  <span className="text-gray-700">Training phase-based adjustments</span>
                </li>
                <li className="flex items-start">
                  <span className="mr-3 text-green-500">✓</span>
                  <span className="text-gray-700">Complete audit trail</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Role Benefits */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">
              Built for Everyone on Your Team
            </h2>
            <p className="mt-4 text-xl text-blue-100">
              Each role has a customized dashboard designed for their specific needs
            </p>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg bg-white/10 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold">Players</h3>
              <p className="mt-2 text-blue-100">
                Request meals, view your personalized nutrition plans, and track your goals
              </p>
            </div>

            <div className="rounded-lg bg-white/10 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold">Parents</h3>
              <p className="mt-2 text-blue-100">
                Submit family recipes, stay connected with your player's nutrition journey
              </p>
            </div>

            <div className="rounded-lg bg-white/10 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold">Nutritionists</h3>
              <p className="mt-2 text-blue-100">
                Review and approve meals, adjust plans based on training phases and recovery
              </p>
            </div>

            <div className="rounded-lg bg-white/10 p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold">Chefs</h3>
              <p className="mt-2 text-blue-100">
                Access approved meals with complete nutrition data and cooking instructions
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Ready to streamline your team's nutrition?
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Join FuelUp today and take control of your team's meal planning and nutrition compliance
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="px-8 py-6 text-lg">
                Create Free Account
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" size="lg" className="px-8 py-6 text-lg">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-gray-50 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="text-gray-600">
              <p className="font-semibold text-gray-900">FuelUp</p>
              <p className="text-sm">MLB Nutrition Platform</p>
            </div>
            <div className="flex gap-6 text-sm text-gray-600">
              <Link href="/login" className="hover:text-gray-900">
                Login
              </Link>
              <Link href="/register" className="hover:text-gray-900">
                Register
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
