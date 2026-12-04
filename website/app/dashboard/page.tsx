import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import TrailingDots from "@/components/trailing-dots";
import { auth } from "@/lib/auth/auth";
import { getMutualGuilds } from "@/lib/discord/guilds";

function DashboardRootSkeleton() {
  return (
    <div className="min-h-[calc(100dvh-65px)] p-16 flex justify-center items-center bg(--bg-primary)">
      <p className="text-center text-2xl">
        Redirecting to dashboard
        <TrailingDots />
      </p>
    </div>
  );
}

async function DashboardRootShell(): Promise<React.ReactNode> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/login");

  const cookieStore = await cookies();
  const lastGuildId = cookieStore.get("lastGuildId")?.value;

  if (lastGuildId) {
    const mutualGuilds = await getMutualGuilds();
    const stillHasAccess = mutualGuilds.some((guild) => guild.id === lastGuildId);

    if (stillHasAccess) {
      redirect(`/dashboard/${lastGuildId}/settings`);
    }
  }

  // If no servers, redirect to /servers
  redirect("/servers");
}

export default function DashboardRootPage() {
  return (
    <Suspense fallback={<DashboardRootSkeleton />}>
      <DashboardRootShell />
    </Suspense>
  );
}