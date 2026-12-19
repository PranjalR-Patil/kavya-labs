import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

/**
 * Auth.js v5 (NextAuth) configuration prepared for Week 2 Google OAuth.
 *
 * Environment variables required for live Google sign-in:
 * - AUTH_SECRET
 * - AUTH_GOOGLE_ID
 * - AUTH_GOOGLE_SECRET
 *
 * Week 1 keeps the landing page and inquiry form completely public.
 * Full login session flows, user persistence, and role checks are Week 2/3 scope.
 */
export function isGoogleAuthConfigured() {
  return Boolean(
    process.env.AUTH_SECRET &&
      process.env.AUTH_GOOGLE_ID &&
      process.env.AUTH_GOOGLE_SECRET
  );
}

const providers = [];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    })
  );
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers,
  pages: {
    signIn: "/sign-in",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async session({ session, token }) {
      if (session.user && token?.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
  trustHost: true,
});
