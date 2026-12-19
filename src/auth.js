import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { isMongoConfigured } from "@/lib/mongodb";
import { upsertGoogleUser } from "@/lib/users";
import { recordActivityEvent } from "@/lib/events";
import { isBootstrapAdminEmail, normalizeRole } from "@/lib/roles";

/**
 * Auth.js v5 (NextAuth) configuration for Google OAuth.
 *
 * Environment variables required for live Google sign-in:
 * - AUTH_SECRET
 * - AUTH_GOOGLE_ID
 * - AUTH_GOOGLE_SECRET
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
          prompt: "select_account",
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
    error: "/sign-in",
  },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google") {
        return false;
      }

      const email = user?.email || profile?.email;
      if (!email) {
        return false;
      }

      if (isMongoConfigured()) {
        try {
          const savedUser = await upsertGoogleUser({
            googleId: account.providerAccountId,
            email,
            name: user?.name || profile?.name,
            image: user?.image || profile?.picture,
          });

          if (savedUser?.blocked) {
            return `/sign-in?error=${savedUser.reason || "AccessDenied"}`;
          }

          if (savedUser) {
            user.dbId = savedUser.id;
            user.role = savedUser.role;
            user.status = savedUser.status;

            await recordActivityEvent({
              eventType: "sign_in",
              feature: "auth",
              userId: savedUser.id,
            });
          }
        } catch (error) {
          console.error("[auth] Failed to persist Google user:", {
            name: error?.name || "Error",
            code: error?.code || "UNKNOWN",
          });
          return "/sign-in?error=DatabaseError";
        }
      } else {
        user.role = isBootstrapAdminEmail(email) ? "admin" : "viewer";
      }

      return true;
    },

    async jwt({ token, user, account }) {
      if (user) {
        if (user.dbId) token.dbId = user.dbId;
        if (user.role) token.role = normalizeRole(user.role);
        if (user.name) token.name = user.name;
        if (user.email) token.email = user.email;
        if (user.image) token.picture = user.image;
      }
      if (account?.provider === "google" && account.providerAccountId) {
        token.googleId = account.providerAccountId;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.dbId || token.sub || null;
        session.user.googleId = token.googleId || null;
        session.user.role = isBootstrapAdminEmail(token.email)
          ? "admin"
          : normalizeRole(token.role);
        if (token.name) session.user.name = token.name;
        if (token.email) session.user.email = token.email;
        if (token.picture) session.user.image = token.picture;
      }
      return session;
    },
  },
  trustHost: true,
});
