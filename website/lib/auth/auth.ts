import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import connectDB from "@/lib/db";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function createAuth(db: any, client: any) {
  return betterAuth({
    database: mongodbAdapter(db, { client }),
    socialProviders: {
      discord: {
        clientId: requireEnv("DISCORD_CLIENT_ID"),
        clientSecret: requireEnv("DISCORD_CLIENT_SECRET"),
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
}

type AuthInstance = ReturnType<typeof createAuth>;
let authInstance: AuthInstance | null = null;

export async function getAuth(): Promise<AuthInstance> {
  if (authInstance) return authInstance;

  const mongooseInstance = await connectDB();
  const client = mongooseInstance.connection.getClient();
  const db = client.db();

  authInstance = createAuth(db, client);
  return authInstance;
}