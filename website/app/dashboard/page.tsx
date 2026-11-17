import { auth } from "@/lib/auth/auth";
import { getMutualGuilds } from "@/lib/discord/guilds";
import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation";
import { Suspense } from "react";

function DashboardRootSkeleton() {
  return (
    <>

    </>
  )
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
  )
}