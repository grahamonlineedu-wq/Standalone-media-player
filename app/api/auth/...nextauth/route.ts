import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import CredentialsProvider from "next-auth/providers/credentials"
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import { db } from "@/lib/db"

export const authOptions = {
  adapter: DrizzleAdapter(db),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_ID!,
      clientSecret: process.env.GOOGLE_SECRET!,
    }),
    CredentialsProvider({
      name: "Email",
      credentials: { email: {}, password: {} },
      async authorize(creds) {
        // Add your password check here
        return { id: "1", email: creds?.email };
      }
    })
  ],
  session: { strategy: "jwt" as const }
}

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST }
