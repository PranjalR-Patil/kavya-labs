import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

/**
 * Edge middleware protecting authenticated routes (/dashboard, /workspace, /admin)
 * before page rendering begins. Unauthenticated visitors are redirected to /login.
 */
export default auth;

export const config = {
  matcher: ["/dashboard/:path*", "/workspace/:path*", "/admin/:path*"],
};
