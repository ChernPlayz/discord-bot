"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import TrailingDots from "@/components/trailing-dots";
import { authClient } from "@/lib/auth/auth-client";

export default function Logout() {
  const router = useRouter();

  useEffect(() => {
    void (async () => {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            document.cookie = "lastGuildId=; path=/; max-age=0; SameSite=Lax"; // Remove lastGuildId cookie
            router.replace("/"); // Redirect to "/" after logout successfully
            router.refresh();
          },
        },
      });
    })();
  }, [router]);

  return (
    <div className="min-h-[calc(100dvh-65px)] p-16 flex justify-center items-center bg(--bg-primary)">
      <p className="text-center text-2xl">
        Logging out
        <TrailingDots />
      </p>
    </div>
  );
}