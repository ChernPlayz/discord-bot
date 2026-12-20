import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { getAuth } from "./auth";

type Auth = Awaited<ReturnType<typeof getAuth>>;

export const authClient = createAuthClient({
  baseURL:
    process.env["NEXT_PUBLIC_BETTER_AUTH_URL"] ||
    (typeof window !== "undefined" ? window.location.origin : ""),
  plugins: [inferAdditionalFields<Auth>()],
});

export const { signIn, signUp, signOut, useSession } = authClient;