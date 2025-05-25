
import { getDrizzleDB } from "@/db/client"
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import NextAuth from "next-auth"
import GitHub from "next-auth/providers/github"

export const getNextAuth = (db: ReturnType<typeof getDrizzleDB>) => {
  return NextAuth({
    adapter: DrizzleAdapter(db),
    providers: [
      GitHub({
        clientId: process.env.GITHUB_ID,
        clientSecret: process.env.GITHUB_SECRET,
        profile(profile) {
          return {
            ...profile,
            id: profile.id.toString(),
            image: profile.avatar_url,
          }
        },
      }),
    ],
    debug: true,
    trustHost: true,
    callbacks: {

    },
  })
}
