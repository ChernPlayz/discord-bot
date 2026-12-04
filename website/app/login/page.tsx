"use client";

import { useEffect } from "react";
import TrailingDots from "@/components/trailing-dots";
import { authClient } from "@/lib/auth/auth-client";

export default function Login() {
  useEffect(() => {
    void (async () => {
      await authClient.signIn.social({
        provider: "discord",
        callbackURL: "/servers", // Redirect to "/servers" after login successfully
      });
    })();
  }, []);

  return (
    <div className="min-h-[calc(100dvh-65px)] p-16 flex justify-center items-center bg(--bg-primary)">
      <p className="text-center text-2xl">
        Redirecting to Discord
        <TrailingDots />
      </p>
    </div>
  );
}