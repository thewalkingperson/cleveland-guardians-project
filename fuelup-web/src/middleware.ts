import { withAuth } from "next-auth/middleware";

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      // Allow access to public routes
      const publicPaths = ["/login", "/register", "/"];
      const isPublicPath = publicPaths.some(path => 
        req.nextUrl.pathname === path || req.nextUrl.pathname.startsWith(path)
      );
      
      if (isPublicPath) {
        return true;
      }
      
      // Require authentication for protected routes
      return !!token;
    },
  },
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};

