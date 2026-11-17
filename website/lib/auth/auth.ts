import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import connectDB from "@/lib/db";

const mongooseInstance = await connectDB();
const client = mongooseInstance.connection.getClient();
const db = client.db();

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  socialProviders: {
    discord: {
      clientId: process.env["DISCORD_CLIENT_ID"] as string,
      clientSecret: process.env["DISCORD_CLIENT_SECRET"] as string,
      scope: ["identify", "email", "guilds"],
      mapProfileToUser: (profile) => {
        return {
          name: profile.global_name ?? profile.username,
          username: profile.username,
        };
      },
      overrideUserInfoOnSignIn: true,
    },
  },
  user: {
    additionalFields: {
      username: {
        type: "string",
        required: false,
      },
    },
  },
});